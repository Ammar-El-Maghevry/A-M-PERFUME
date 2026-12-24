package com.amperfume.api.ratelimit;

import lombok.Getter;

@Getter
public class TooManyRequestsException extends RuntimeException {

    static final String MESSAGE = "Too many requests, try again later";

    private final long retryAfterSeconds;

    public TooManyRequestsException(long retryAfterSeconds) {
        super(MESSAGE);
        this.retryAfterSeconds = retryAfterSeconds;
    }
}
