package com.finsight.gateway.dto;

public record ChatResponse(String answer, String status) {
    public static ChatResponse ok(String answer) {
        return new ChatResponse(answer, "success");
    }
}
