package csit321g10.b1t1.shimmerandshield.dto;

import csit321g10.b1t1.shimmerandshield.entity.BookingEntity;
import csit321g10.b1t1.shimmerandshield.entity.BookingStatus;
import csit321g10.b1t1.shimmerandshield.entity.VehicleType;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public record BookingResponse(
        Long bookingId,
        Long customerId,
        String customerName,
        Long serviceId,
        String serviceName,
        VehicleType vehicleType,
        LocalDate bookingDate,
        String timeSlot,
        BigDecimal estimateTotal,
        BookingStatus status,
        LocalDateTime createdAt
) {

    public static BookingResponse from(BookingEntity b) {
        return new BookingResponse(
                b.getBookingId(),
                b.getCustomer().getUserId(),
                b.getCustomer().getFullName(),
                b.getService().getServiceId(),
                b.getService().getServiceName(),
                b.getVehicleType(),
                b.getBookingDate(),
                b.getTimeSlot(),
                b.getEstimateTotal(),
                b.getStatus(),
                b.getCreatedAt());
    }
}
