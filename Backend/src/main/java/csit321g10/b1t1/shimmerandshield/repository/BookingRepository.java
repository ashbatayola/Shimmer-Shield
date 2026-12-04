package csit321g10.b1t1.shimmerandshield.repository;

import csit321g10.b1t1.shimmerandshield.entity.BookingEntity;
import csit321g10.b1t1.shimmerandshield.entity.BookingStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface BookingRepository extends JpaRepository<BookingEntity, Long> {

    List<BookingEntity> findByCustomer_UserId(Long customerId);

    List<BookingEntity> findByBookingDate(LocalDate bookingDate);

    List<BookingEntity> findByBookingDateAndStatus(LocalDate bookingDate, BookingStatus status);

    List<BookingEntity> findByStatus(BookingStatus status);

    // Is this date + time slot already held by a booking with this status?
    boolean existsByBookingDateAndTimeSlotIgnoreCaseAndStatus(
            LocalDate bookingDate, String timeSlot, BookingStatus status);

    // Same check, ignoring one booking (used when editing that booking)
    boolean existsByBookingDateAndTimeSlotIgnoreCaseAndStatusAndBookingIdNot(
            LocalDate bookingDate, String timeSlot, BookingStatus status, Long bookingId);
}
