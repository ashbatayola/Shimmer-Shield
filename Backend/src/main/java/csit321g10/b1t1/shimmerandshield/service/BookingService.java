package csit321g10.b1t1.shimmerandshield.service;

import csit321g10.b1t1.shimmerandshield.config.BookingRules;
import csit321g10.b1t1.shimmerandshield.config.TimeSlots;
import csit321g10.b1t1.shimmerandshield.dto.BookingRequest;
import csit321g10.b1t1.shimmerandshield.dto.BookingResponse;
import csit321g10.b1t1.shimmerandshield.dto.SlotAvailabilityResponse;
import csit321g10.b1t1.shimmerandshield.entity.BookingEntity;
import csit321g10.b1t1.shimmerandshield.entity.BookingStatus;
import csit321g10.b1t1.shimmerandshield.entity.Role;
import csit321g10.b1t1.shimmerandshield.entity.ServiceEntity;
import csit321g10.b1t1.shimmerandshield.entity.UserEntity;
import csit321g10.b1t1.shimmerandshield.exception.BadRequestException;
import csit321g10.b1t1.shimmerandshield.exception.ConflictException;
import csit321g10.b1t1.shimmerandshield.exception.ResourceNotFoundException;
import csit321g10.b1t1.shimmerandshield.repository.BookingRepository;
import csit321g10.b1t1.shimmerandshield.repository.ServiceRepository;
import csit321g10.b1t1.shimmerandshield.repository.UserRepository;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@Transactional
public class BookingService {

    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;
    private final ServiceRepository serviceRepository;
    private final ObjectProvider<BookingDateBlocker> dateBlockers;

    public BookingService(BookingRepository bookingRepository,
                          UserRepository userRepository,
                          ServiceRepository serviceRepository,
                          ObjectProvider<BookingDateBlocker> dateBlockers) {
        this.bookingRepository = bookingRepository;
        this.userRepository = userRepository;
        this.serviceRepository = serviceRepository;
        this.dateBlockers = dateBlockers;
    }

    // CREATE - confirmed automatically if the slot is free (first come, first served)
    public BookingResponse create(BookingRequest request) {
        BookingEntity booking = new BookingEntity();
        apply(booking, request, true);
        booking.setStatus(BookingStatus.CONFIRMED);
        return BookingResponse.from(save(booking));
    }

    // READ (all, optionally filtered by customer, status and/or date)
    @Transactional(readOnly = true)
    public List<BookingResponse> findAll(Long customerId, BookingStatus status, LocalDate date) {
        List<BookingEntity> bookings;
        if (customerId != null) {
            bookings = bookingRepository.findByCustomer_UserId(customerId);
        } else if (date != null) {
            bookings = bookingRepository.findByBookingDate(date);
        } else if (status != null) {
            bookings = bookingRepository.findByStatus(status);
        } else {
            bookings = bookingRepository.findAll();
        }
        return bookings.stream()
                .filter(b -> date == null || date.equals(b.getBookingDate()))
                .filter(b -> status == null || b.getStatus() == status)
                .map(BookingResponse::from)
                .toList();
    }

    // READ (one)
    @Transactional(readOnly = true)
    public BookingResponse findById(Long id) {
        return BookingResponse.from(getOrThrow(id));
    }

    // READ (slots of one date: OPEN / TAKEN / CLOSED) - used by the customer's booking page
    @Transactional(readOnly = true)
    public SlotAvailabilityResponse availability(LocalDate date) {
        boolean closed = isClosed(date);
        Set<String> taken = closed
                ? Set.of()
                : bookingRepository.findByBookingDateAndStatus(date, BookingStatus.CONFIRMED).stream()
                        .map(b -> b.getTimeSlot().toLowerCase())
                        .collect(Collectors.toSet());

        List<SlotAvailabilityResponse.Slot> slots = TimeSlots.ALL.stream()
                .map(slot -> new SlotAvailabilityResponse.Slot(slot,
                        closed ? SlotAvailabilityResponse.State.CLOSED
                                : taken.contains(slot.toLowerCase()) ? SlotAvailabilityResponse.State.TAKEN
                                : SlotAvailabilityResponse.State.OPEN))
                .toList();
        return new SlotAvailabilityResponse(date, closed, slots);
    }

    // UPDATE
    public BookingResponse update(Long id, BookingRequest request) {
        BookingEntity booking = getOrThrow(id);
        if (booking.getStatus() == BookingStatus.CANCELLED) {
            throw new BadRequestException("A cancelled booking can't be edited");
        }
        apply(booking, request, false);
        return BookingResponse.from(save(booking));
    }

    // CANCEL - frees the time slot for other customers
    public BookingResponse cancel(Long id) {
        BookingEntity booking = getOrThrow(id);
        if (booking.getStatus() == BookingStatus.CANCELLED) {
            throw new BadRequestException("Booking " + id + " is already cancelled");
        }
        booking.setStatus(BookingStatus.CANCELLED);
        return BookingResponse.from(bookingRepository.save(booking));
    }

    // DELETE
    public void delete(Long id) {
        if (!bookingRepository.existsById(id)) {
            throw new ResourceNotFoundException("Booking not found with id " + id);
        }
        bookingRepository.deleteById(id);
        bookingRepository.flush(); // a booking with damage records / progress updates returns 409
    }

    // ---------- helpers ----------

    private void apply(BookingEntity booking, BookingRequest request, boolean isNew) {
        UserEntity customer = getCustomerOrThrow(request.customerId());
        ServiceEntity service = serviceRepository.findById(request.serviceId())
                .orElseThrow(() -> new ResourceNotFoundException("Service not found with id " + request.serviceId()));
        String timeSlot = TimeSlots.canonical(request.timeSlot())
                .orElseThrow(() -> new BadRequestException("Invalid time slot. Valid slots: " + TimeSlots.ALL));
        LocalDate date = request.bookingDate();

        // date rules only matter for a new booking or when the booking moves to another date,
        // so editing e.g. the vehicle type of an existing booking still works if the shop closes that day later
        boolean dateChanged = isNew || !date.equals(booking.getBookingDate());
        if (dateChanged) {
            if (date.isBefore(LocalDate.now())) {
                throw new BadRequestException("Booking date cannot be in the past");
            }
            LocalDate lastBookable = LocalDate.now().plusDays(BookingRules.BOOKING_WINDOW_DAYS - 1);
            if (date.isAfter(lastBookable)) {
                throw new BadRequestException("Bookings can only be made up to " + lastBookable
                        + " (the next " + BookingRules.BOOKING_WINDOW_DAYS + " days)");
            }
            if (isClosed(date)) {
                throw new ConflictException("The shop is closed on " + date);
            }
        }

        // first come, first served: a date + time slot can belong to only one active booking
        assertSlotAvailable(date, timeSlot, booking.getBookingId());

        booking.setCustomer(customer);
        booking.setService(service);
        booking.setVehicleType(request.vehicleType());
        booking.setBookingDate(date);
        booking.setTimeSlot(timeSlot);
        booking.setEstimateTotal(request.estimateTotal() != null ? request.estimateTotal() : service.getPrice());
    }

    private void assertSlotAvailable(LocalDate date, String timeSlot, Long excludeBookingId) {
        boolean taken = (excludeBookingId == null)
                ? bookingRepository.existsByBookingDateAndTimeSlotIgnoreCaseAndStatus(
                        date, timeSlot, BookingStatus.CONFIRMED)
                : bookingRepository.existsByBookingDateAndTimeSlotIgnoreCaseAndStatusAndBookingIdNot(
                        date, timeSlot, BookingStatus.CONFIRMED, excludeBookingId);
        if (taken) {
            throw new ConflictException("Sorry, the " + timeSlot + " slot on " + date + " is already taken");
        }
    }

    // if two customers pick the same slot at the same moment, the database index lets only the first through
    private BookingEntity save(BookingEntity booking) {
        try {
            return bookingRepository.saveAndFlush(booking);
        } catch (DataIntegrityViolationException e) {
            throw new ConflictException("Sorry, that slot was just taken. Please pick another one");
        }
    }

    private boolean isClosed(LocalDate date) {
        return dateBlockers.stream().anyMatch(blocker -> blocker.isBlocked(date));
    }

    private BookingEntity getOrThrow(Long id) {
        return bookingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with id " + id));
    }

    private UserEntity getCustomerOrThrow(Long customerId) {
        UserEntity user = userRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id " + customerId));
        if (user.getRole() != Role.CUSTOMER) {
            throw new BadRequestException("User " + customerId + " is not a customer");
        }
        return user;
    }
}
