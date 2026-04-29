package com.finsight.gateway.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public record StatusResponse(
        String status,
        @JsonProperty("file_id") String fileId,
        @JsonProperty("user_id") String userId,
        @JsonProperty("chunk_count") int chunkCount,
        String message
) {}
