package com.finsight.gateway.dto;

import java.time.Instant;

public record ErrorEnvelope(
        String code,
        String message,
        int status,
        Instant timestamp,
        String requestId
) {
    public static ErrorEnvelope of(String code, String message, int status, String requestId) {
        return new ErrorEnvelope(code, message, status, Instant.now(), requestId);
    }
}
