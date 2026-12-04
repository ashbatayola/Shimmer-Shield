package csit321g10.b1t1.shimmerandshield.service;

import csit321g10.b1t1.shimmerandshield.dto.ProgressUpdateCreateRequest;
import csit321g10.b1t1.shimmerandshield.dto.ProgressUpdateResponse;
import csit321g10.b1t1.shimmerandshield.dto.ProgressUpdateUpdateRequest;
import csit321g10.b1t1.shimmerandshield.entity.BookingEntity;
import csit321g10.b1t1.shimmerandshield.entity.BookingStatus;
import csit321g10.b1t1.shimmerandshield.entity.ProgressStage;
import csit321g10.b1t1.shimmerandshield.entity.ProgressUpdateEntity;
import csit321g10.b1t1.shimmerandshield.entity.Role;
import csit321g10.b1t1.shimmerandshield.entity.UserEntity;
import csit321g10.b1t1.shimmerandshield.exception.BadRequestException;
import csit321g10.b1t1.shimmerandshield.exception.ResourceNotFoundException;
import csit321g10.b1t1.shimmerandshield.repository.BookingRepository;
import csit321g10.b1t1.shimmerandshield.repository.ProgressUpdateRepository;
import csit321g10.b1t1.shimmerandshield.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;

/**
 * Progress Tracker. A vehicle moves through the stages in order (as on the prototype's Job Board):
 * the first update is RECEIVED, every next update must be the following stage, nothing comes after
 * READY_FOR_PICKUP, and only confirmed (not cancelled) bookings can be tracked.
 */
@Service
@Transactional
public class ProgressUpdateService {

    private static final ProgressStage[] STAGES = ProgressStage.values();

    private final ProgressUpdateRepository progressUpdateRepository;
    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;

    public ProgressUpdateService(ProgressUpdateRepository progressUpdateRepository,
                                 BookingRepository bookingRepository,
                                 UserRepository userRepository) {
        this.progressUpdateRepository = progressUpdateRepository;
        this.bookingRepository = bookingRepository;
        this.userRepository = userRepository;
    }

    // CREATE (move the vehicle to the next stage)
    public ProgressUpdateResponse create(ProgressUpdateCreateRequest request) {
        BookingEntity booking = getBookingOrThrow(request.bookingId());
        if (booking.getStatus() == BookingStatus.CANCELLED) {
            throw new BadRequestException("Booking " + booking.getBookingId() + " is cancelled and can't be tracked");
        }
        UserEntity staff = getStaffOrThrow(request.updatedBy());

        List<ProgressUpdateEntity> history = sortedHistory(booking.getBookingId());
        ProgressStage current = history.isEmpty() ? null : history.get(history.size() - 1).getStage();
        assertNextStage(request.stage(), current);

        ProgressUpdateEntity update = new ProgressUpdateEntity(booking, staff, request.stage());
        return ProgressUpdateResponse.from(progressUpdateRepository.save(update));
    }

    // READ (all, optionally filtered by booking, oldest first)
    @Transactional(readOnly = true)
    public List<ProgressUpdateResponse> findAll(Long bookingId) {
        List<ProgressUpdateEntity> updates = (bookingId == null)
                ? progressUpdateRepository.findAll()
                : progressUpdateRepository.findByBooking_BookingIdOrderByUpdatedAtAsc(bookingId);
        return updates.stream().map(ProgressUpdateResponse::from).toList();
    }

    // READ (one)
    @Transactional(readOnly = true)
    public ProgressUpdateResponse findById(Long id) {
        return ProgressUpdateResponse.from(getOrThrow(id));
    }

    // UPDATE - only the latest update of a booking can be corrected, so the stage order never breaks
    public ProgressUpdateResponse update(Long id, ProgressUpdateUpdateRequest request) {
        ProgressUpdateEntity update = getOrThrow(id);
        Long bookingId = update.getBooking().getBookingId();
        if (!bookingId.equals(request.bookingId())) {
            throw new BadRequestException("A progress update can't be moved to another booking");
        }

        List<ProgressUpdateEntity> history = sortedHistory(bookingId);
        ProgressUpdateEntity latest = history.get(history.size() - 1);
        if (!latest.getUpdateId().equals(id)) {
            throw new BadRequestException("Only the latest progress update of a booking can be edited");
        }
        ProgressStage before = history.size() >= 2 ? history.get(history.size() - 2).getStage() : null;
        assertNextStage(request.stage(), before);

        update.setUpdatedBy(getStaffOrThrow(request.updatedBy()));
        update.setStage(request.stage());
        return ProgressUpdateResponse.from(progressUpdateRepository.saveAndFlush(update));
    }

    // DELETE - only the latest update of a booking can be removed (undo the last step)
    public void delete(Long id) {
        ProgressUpdateEntity update = getOrThrow(id);
        List<ProgressUpdateEntity> history = sortedHistory(update.getBooking().getBookingId());
        if (!history.get(history.size() - 1).getUpdateId().equals(id)) {
            throw new BadRequestException("Only the latest progress update of a booking can be deleted");
        }
        progressUpdateRepository.delete(update);
    }

    // ---------- helpers ----------

    // stages of one booking, from the first stage to the latest
    private List<ProgressUpdateEntity> sortedHistory(Long bookingId) {
        return progressUpdateRepository.findByBooking_BookingIdOrderByUpdatedAtAsc(bookingId).stream()
                .sorted(Comparator.comparing(ProgressUpdateEntity::getStage))
                .toList();
    }

    private void assertNextStage(ProgressStage wanted, ProgressStage current) {
        if (current == null) {
            if (wanted != STAGES[0]) {
                throw new BadRequestException("The first progress update must be " + STAGES[0]);
            }
            return;
        }
        if (current == STAGES[STAGES.length - 1]) {
            throw new BadRequestException("The vehicle is already " + current + "; there is no next stage");
        }
        ProgressStage expected = STAGES[current.ordinal() + 1];
        if (wanted != expected) {
            throw new BadRequestException("The vehicle is at " + current + ", so the next stage must be " + expected);
        }
    }

    private ProgressUpdateEntity getOrThrow(Long id) {
        return progressUpdateRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Progress update not found with id " + id));
    }

    private BookingEntity getBookingOrThrow(Long bookingId) {
        return bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with id " + bookingId));
    }

    private UserEntity getStaffOrThrow(Long staffId) {
        UserEntity user = userRepository.findById(staffId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id " + staffId));
        if (user.getRole() != Role.STAFF) {
            throw new BadRequestException("User " + staffId + " is not a staff member");
        }
        return user;
    }
}
