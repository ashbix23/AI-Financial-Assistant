package com.finsight.gateway.exception;

import org.springframework.http.HttpStatus;

public class UpstreamException extends RuntimeException {
    private final HttpStatus status;
    private final String upstreamBody;

    public UpstreamException(HttpStatus status, String upstreamBody, String message) {
        super(message);
        this.status = status;
        this.upstreamBody = upstreamBody;
    }

    public HttpStatus getStatus() {
        return status;
    }

    public String getUpstreamBody() {
        return upstreamBody;
    }
}
