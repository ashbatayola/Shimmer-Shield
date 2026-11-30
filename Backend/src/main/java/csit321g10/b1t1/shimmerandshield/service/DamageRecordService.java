package csit321g10.b1t1.shimmerandshield.service;

import csit321g10.b1t1.shimmerandshield.dto.DamageRecordCreateRequest;
import csit321g10.b1t1.shimmerandshield.dto.DamageRecordResponse;
import csit321g10.b1t1.shimmerandshield.dto.DamageRecordUpdateRequest;
import csit321g10.b1t1.shimmerandshield.entity.BookingEntity;
import csit321g10.b1t1.shimmerandshield.entity.BookingStatus;
import csit321g10.b1t1.shimmerandshield.entity.DamageRecordEntity;
import csit321g10.b1t1.shimmerandshield.exception.BadRequestException;
import csit321g10.b1t1.shimmerandshield.exception.ResourceNotFoundException;
import csit321g10.b1t1.shimmerandshield.repository.BookingRepository;
import csit321g10.b1t1.shimmerandshield.repository.DamageRecordRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@Transactional
public class DamageRecordService {

    private final DamageRecordRepository damageRecordRepository;
    private final BookingRepository bookingRepository;

    public DamageRecordService(DamageRecordRepository damageRecordRepository,
                               BookingRepository bookingRepository) {
        this.damageRecordRepository = damageRecordRepository;
        this.bookingRepository = bookingRepository;
    }

    // CREATE (only for a confirmed booking, like the prototype's inspection page)
    public DamageRecordResponse create(DamageRecordCreateRequest request) {
        DamageRecordEntity record = new DamageRecordEntity(
                getConfirmedBookingOrThrow(request.bookingId()),
                clean(request.damagePhoto()),
                request.damageLabel().trim(),
                clean(request.description()));
        return DamageRecordResponse.from(damageRecordRepository.save(record));
    }

    // READ (all, optionally filtered by booking)
    @Transactional(readOnly = true)
    public List<DamageRecordResponse> findAll(Long bookingId) {
        List<DamageRecordEntity> records = (bookingId == null)
                ? damageRecordRepository.findAll()
                : damageRecordRepository.findByBooking_BookingId(bookingId);
        return records.stream().map(DamageRecordResponse::from).toList();
    }

    // READ (one)
    @Transactional(readOnly = true)
    public DamageRecordResponse findById(Long id) {
        return DamageRecordResponse.from(getOrThrow(id));
    }

    // UPDATE
    public DamageRecordResponse update(Long id, DamageRecordUpdateRequest request) {
        DamageRecordEntity record = getOrThrow(id);
        // editing a record of the same booking is always allowed; moving it to another booking needs a confirmed one
        if (!record.getBooking().getBookingId().equals(request.bookingId())) {
            record.setBooking(getConfirmedBookingOrThrow(request.bookingId()));
        }
        record.setDamagePhoto(clean(request.damagePhoto()));
        record.setDamageLabel(request.damageLabel().trim());
        record.setDescription(clean(request.description()));
        return DamageRecordResponse.from(damageRecordRepository.save(record));
    }

    // DELETE
    public void delete(Long id) {
        if (!damageRecordRepository.existsById(id)) {
            throw new ResourceNotFoundException("Damage record not found with id " + id);
        }
        damageRecordRepository.deleteById(id);
    }

    private DamageRecordEntity getOrThrow(Long id) {
        return damageRecordRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Damage record not found with id " + id));
    }

    private BookingEntity getConfirmedBookingOrThrow(Long bookingId) {
        BookingEntity booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with id " + bookingId));
        if (booking.getStatus() == BookingStatus.CANCELLED) {
            throw new BadRequestException("Booking " + bookingId + " is cancelled");
        }
        return booking;
    }

    private String clean(String text) {
        return (text == null || text.isBlank()) ? null : text.trim();
    }
}
