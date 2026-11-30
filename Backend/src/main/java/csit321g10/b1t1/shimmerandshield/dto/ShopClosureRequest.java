package csit321g10.b1t1.shimmerandshield.dto;

import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;

/** Used for both create (POST) and update (PUT). */
public record ShopClosureRequest(
        @NotNull(message = "Staff id is required") Long staffId,
        @NotNull(message = "Closure date is required (yyyy-MM-dd)") LocalDate closureDate
) {
}
