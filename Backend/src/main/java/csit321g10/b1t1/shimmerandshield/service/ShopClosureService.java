package csit321g10.b1t1.shimmerandshield.service;

import csit321g10.b1t1.shimmerandshield.dto.ShopClosureRequest;
import csit321g10.b1t1.shimmerandshield.dto.ShopClosureResponse;
import csit321g10.b1t1.shimmerandshield.entity.Role;
import csit321g10.b1t1.shimmerandshield.entity.ShopClosureEntity;
import csit321g10.b1t1.shimmerandshield.entity.UserEntity;
import csit321g10.b1t1.shimmerandshield.exception.BadRequestException;
import csit321g10.b1t1.shimmerandshield.exception.ConflictException;
import csit321g10.b1t1.shimmerandshield.exception.ResourceNotFoundException;
import csit321g10.b1t1.shimmerandshield.repository.ShopClosureRepository;
import csit321g10.b1t1.shimmerandshield.repository.UserRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

/**
 * Shop Calendar feature. Closing a day only blocks NEW bookings for that date;
 * bookings that already exist are kept and handled manually by staff.
 */
@Service
@Transactional
public class ShopClosureService implements BookingDateBlocker {

    private final ShopClosureRepository closureRepository;
    private final UserRepository userRepository;

    public ShopClosureService(ShopClosureRepository closureRepository, UserRepository userRepository) {
        this.closureRepository = closureRepository;
        this.userRepository = userRepository;
    }

    // CREATE (close a day)
    public ShopClosureResponse create(ShopClosureRequest request) {
        UserEntity staff = getStaffOrThrow(request.staffId());
        if (closureRepository.existsByClosureDate(request.closureDate())) {
            throw new ConflictException("The shop is already closed on " + request.closureDate());
        }
        return ShopClosureResponse.from(save(new ShopClosureEntity(staff, request.closureDate())));
    }

    // READ (all, optionally only a date range, e.g. the month shown in the calendar)
    @Transactional(readOnly = true)
    public List<ShopClosureResponse> findAll(LocalDate from, LocalDate to) {
        List<ShopClosureEntity> closures;
        if (from != null && to != null) {
            closures = closureRepository.findByClosureDateBetweenOrderByClosureDateAsc(from, to);
        } else {
            closures = closureRepository.findAllByOrderByClosureDateAsc();
        }
        return closures.stream()
                .filter(c -> from == null || !c.getClosureDate().isBefore(from))
                .filter(c -> to == null || !c.getClosureDate().isAfter(to))
                .map(ShopClosureResponse::from)
                .toList();
    }

    // READ (one)
    @Transactional(readOnly = true)
    public ShopClosureResponse findById(Long id) {
        return ShopClosureResponse.from(getOrThrow(id));
    }

    // UPDATE
    public ShopClosureResponse update(Long id, ShopClosureRequest request) {
        ShopClosureEntity closure = getOrThrow(id);
        UserEntity staff = getStaffOrThrow(request.staffId());
        if (closureRepository.existsByClosureDateAndClosureIdNot(request.closureDate(), id)) {
            throw new ConflictException("The shop is already closed on " + request.closureDate());
        }
        closure.setStaff(staff);
        closure.setClosureDate(request.closureDate());
        return ShopClosureResponse.from(save(closure));
    }

    // DELETE (reopen the day)
    public void delete(Long id) {
        if (!closureRepository.existsById(id)) {
            throw new ResourceNotFoundException("Shop closure not found with id " + id);
        }
        closureRepository.deleteById(id);
    }

    // used by the Booking feature to stop new bookings on a closed day
    @Override
    @Transactional(readOnly = true)
    public boolean isBlocked(LocalDate date) {
        return closureRepository.existsByClosureDate(date);
    }

    private ShopClosureEntity save(ShopClosureEntity closure) {
        try {
            return closureRepository.saveAndFlush(closure);
        } catch (DataIntegrityViolationException e) {
            throw new ConflictException("The shop is already closed on " + closure.getClosureDate());
        }
    }

    private ShopClosureEntity getOrThrow(Long id) {
        return closureRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Shop closure not found with id " + id));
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
