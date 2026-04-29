package com.finsight.gateway.exception;

import com.finsight.gateway.dto.ErrorEnvelope;
import jakarta.servlet.http.HttpServletRequest;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.multipart.MaxUploadSizeExceededException;

import java.util.UUID;

@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorEnvelope> handleValidation(MethodArgumentNotValidException ex, HttpServletRequest req) {
        String requestId = requestId(req);
        String message = ex.getBindingResult().getFieldErrors().stream()
                .findFirst()
                .map(f -> f.getField() + " " + f.getDefaultMessage())
                .orElse("Invalid request");
        log.warn("[{}] Validation failed: {}", requestId, message);
        return ResponseEntity.badRequest()
                .body(ErrorEnvelope.of("VALIDATION_FAILED", message, 400, requestId));
    }

    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<ErrorEnvelope> handleTooLarge(MaxUploadSizeExceededException ex, HttpServletRequest req) {
        String requestId = requestId(req);
        return ResponseEntity.status(HttpStatus.PAYLOAD_TOO_LARGE)
                .body(ErrorEnvelope.of("PAYLOAD_TOO_LARGE", "File exceeds the maximum allowed size", 413, requestId));
    }

    @ExceptionHandler(UpstreamException.class)
    public ResponseEntity<ErrorEnvelope> handleUpstream(UpstreamException ex, HttpServletRequest req) {
        String requestId = requestId(req);
        log.error("[{}] Upstream error {}: {}", requestId, ex.getStatus(), ex.getUpstreamBody());
        HttpStatus mapped = ex.getStatus().is5xxServerError() ? HttpStatus.BAD_GATEWAY : ex.getStatus();
        return ResponseEntity.status(mapped)
                .body(ErrorEnvelope.of("UPSTREAM_ERROR", ex.getMessage(), mapped.value(), requestId));
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorEnvelope> handleAny(Exception ex, HttpServletRequest req) {
        String requestId = requestId(req);
        log.error("[{}] Unhandled error", requestId, ex);
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(ErrorEnvelope.of("INTERNAL_ERROR", "An unexpected error occurred", 500, requestId));
    }

    private String requestId(HttpServletRequest req) {
        String header = req.getHeader("X-Request-Id");
        return (header != null && !header.isBlank()) ? header : UUID.randomUUID().toString();
    }
}
