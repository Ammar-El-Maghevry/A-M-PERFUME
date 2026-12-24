package com.amperfume.api.dto.request;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record LoginRequest(
        @NotBlank @Email @Size(max = 191) String email,
        @NotBlank @Size(max = 200) String password
) {
    /** Keeps the password out of logs. */
    @Override public String toString() { return "LoginRequest[]"; }
}
