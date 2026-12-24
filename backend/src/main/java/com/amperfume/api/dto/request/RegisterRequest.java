package com.amperfume.api.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/** AuthService.requireStrongPassword checks the rest of the password rules. */
public record RegisterRequest(
        @NotBlank @Size(max = 128) @Pattern(regexp = Rules.LINE, message = Rules.LINE_MESSAGE) String fullName,
        @NotBlank @Email @Size(max = 191) String email,
        @NotBlank @Size(min = 10, max = 72) String password,
        @Size(max = 32) @Pattern(regexp = Rules.PHONE_OR_EMPTY, message = Rules.PHONE_MESSAGE) String phone
) {
    /** Keeps the password out of logs. */
    @Override public String toString() { return "RegisterRequest[]"; }
}
