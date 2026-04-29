package com.finsight.gateway.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public record UploadResponse(
        String status,
        @JsonProperty("file_id") String fileId,
        String message
) {}
