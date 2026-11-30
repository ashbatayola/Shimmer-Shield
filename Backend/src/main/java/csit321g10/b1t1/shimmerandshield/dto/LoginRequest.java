package csit321g10.b1t1.shimmerandshield.dto;

import csit321g10.b1t1.shimmerandshield.entity.Role;
import jakarta.validation.constraints.NotBlank;

/** role is optional: when the login page has a Customer/Staff toggle, send it and a mismatch is rejected. */
public record LoginRequest(
        @NotBlank(message = "Email is required") String email,
        @NotBlank(message = "Password is required") String password,
        Role role
) {
}
