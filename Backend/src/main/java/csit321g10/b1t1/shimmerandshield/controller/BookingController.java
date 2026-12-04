package csit321g10.b1t1.shimmerandshield.controller;

import csit321g10.b1t1.shimmerandshield.dto.BookingRequest;
import csit321g10.b1t1.shimmerandshield.dto.BookingResponse;
import csit321g10.b1t1.shimmerandshield.dto.SlotAvailabilityResponse;
import csit321g10.b1t1.shimmerandshield.entity.BookingStatus;
import csit321g10.b1t1.shimmerandshield.service.BookingService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    private final BookingService bookingService;

    public BookingController(BookingService bookingService) {
        this.bookingService = bookingService;
    }

    // POST /api/bookings  (confirmed automatically if the slot is free)
    @PostMapping
    public ResponseEntity<BookingResponse> create(@Valid @RequestBody BookingRequest request) {
        BookingResponse created = bookingService.create(request);
        return ResponseEntity.created(URI.create("/api/bookings/" + created.bookingId())).body(created);
    }

    // GET /api/bookings  
    @GetMapping
    public List<BookingResponse> getAll(@RequestParam(required = false) Long customerId,
                                        @RequestParam(required = false) BookingStatus status,
                                        @RequestParam(required = false)
                                        @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return bookingService.findAll(customerId, status, date);
    }

    // GET /api/bookings/availability?date=2026-12-05   -> every slot is OPEN, TAKEN or CLOSED
    @GetMapping("/availability")
    public SlotAvailabilityResponse availability(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return bookingService.availability(date);
    }

    // GET /api/bookings/{id}
    @GetMapping("/{id}")
    public BookingResponse getById(@PathVariable Long id) {
        return bookingService.findById(id);
    }

    // PUT /api/bookings/{id}
    @PutMapping("/{id}")
    public BookingResponse update(@PathVariable Long id, @Valid @RequestBody BookingRequest request) {
        return bookingService.update(id, request);
    }

    // PATCH /api/bookings/{id}/cancel   (frees the time slot)
    @PatchMapping("/{id}/cancel")
    public BookingResponse cancel(@PathVariable Long id) {
        return bookingService.cancel(id);
    }

    // DELETE /api/bookings/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        bookingService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
