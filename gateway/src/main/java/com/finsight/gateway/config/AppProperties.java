package com.finsight.gateway.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "finsight")
public record AppProperties(
        String ragServiceUrl,
        long uploadMaxBytes,
        String corsAllowedOrigins
) {
    public AppProperties {
        if (ragServiceUrl == null || ragServiceUrl.isBlank()) {
            ragServiceUrl = "http://localhost:8000";
        }
        if (uploadMaxBytes <= 0) {
            uploadMaxBytes = 50L * 1024 * 1024;
        }
        if (corsAllowedOrigins == null || corsAllowedOrigins.isBlank()) {
            corsAllowedOrigins = "http://localhost:5173";
        }
    }
}
