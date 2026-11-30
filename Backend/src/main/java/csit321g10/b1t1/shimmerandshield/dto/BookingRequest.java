package csit321g10.b1t1.shimmerandshield.dto;

import csit321g10.b1t1.shimmerandshield.entity.VehicleType;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;

public record BookingRequest(
        @NotNull(message = "Customer id is required") Long customerId,
        @NotNull(message = "Service id is required") Long serviceId,
        @NotNull(message = "Vehicle type is required (CAR or MOTORCYCLE)") VehicleType vehicleType,
        @NotNull(message = "Booking date is required (yyyy-MM-dd)") LocalDate bookingDate,
        @NotBlank(message = "Time slot is required") String timeSlot,
        @DecimalMin(value = "0.0", message = "Estimate total cannot be negative") BigDecimal estimateTotal
) {
}
