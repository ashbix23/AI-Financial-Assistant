package com.finsight.gateway.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ChatRequest(
        @NotBlank @Size(max = 4000) String query,
        String userId
) {
    public ChatRequest {
        if (userId == null || userId.isBlank()) {
            userId = "default_user";
        }
    }
}
