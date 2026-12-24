package com.amperfume.api.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/** AuthService.requireStrongPassword checks the rest of the password rules. */
public record ChangePasswordRequest(
        @NotBlank @Size(max = 200) String currentPassword,
        @NotBlank @Size(min = 10, max = 72) String newPassword
) {
    /** Keeps the passwords out of logs. */
    @Override public String toString() { return "ChangePasswordRequest[]"; }
}
