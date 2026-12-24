package com.amperfume.api.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RefreshTokenRequest(@NotBlank @Size(max = 2048) String refreshToken) {
    /** Keeps the token out of logs. */
    @Override public String toString() { return "RefreshTokenRequest[]"; }
}
