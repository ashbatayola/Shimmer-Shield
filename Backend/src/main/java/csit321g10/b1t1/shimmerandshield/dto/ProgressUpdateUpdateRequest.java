package csit321g10.b1t1.shimmerandshield.dto;

import csit321g10.b1t1.shimmerandshield.entity.ProgressStage;
import jakarta.validation.constraints.NotNull;

public record ProgressUpdateUpdateRequest(
        @NotNull(message = "Booking id is required") Long bookingId,
        @NotNull(message = "Updated by (staff id) is required") Long updatedBy,
        @NotNull(message = "Stage is required") ProgressStage stage
) {
}
