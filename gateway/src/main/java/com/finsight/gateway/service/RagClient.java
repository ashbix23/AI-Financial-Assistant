package com.finsight.gateway.service;

import com.finsight.gateway.dto.ChatResponse;
import com.finsight.gateway.dto.StatusResponse;
import com.finsight.gateway.dto.UploadResponse;
import com.finsight.gateway.exception.UpstreamException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.MediaType;
import org.springframework.http.client.MultipartBodyBuilder;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.BodyInserters;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import java.util.Map;

@Service
public class RagClient {

    private static final Logger log = LoggerFactory.getLogger(RagClient.class);

    private final WebClient client;

    public RagClient(WebClient ragWebClient) {
        this.client = ragWebClient;
    }

    public ChatResponse query(String query, String userId) {
        return client.post()
                .uri("/api/v1/query")
                .contentType(MediaType.APPLICATION_JSON)
                .bodyValue(Map.of("query", query, "user_id", userId))
                .retrieve()
                .onStatus(HttpStatusCode::isError, this::mapError)
                .bodyToMono(ChatResponse.class)
                .block();
    }

    public UploadResponse upload(String filename, String contentType, String userId, byte[] bytes) {
        MultipartBodyBuilder builder = new MultipartBodyBuilder();
        builder.part("file", bytes)
                .filename(filename)
                .contentType(MediaType.parseMediaType(
                        contentType == null ? MediaType.APPLICATION_OCTET_STREAM_VALUE : contentType));
        builder.part("user_id", userId);

        return client.post()
                .uri("/api/v1/upload")
                .contentType(MediaType.MULTIPART_FORM_DATA)
                .body(BodyInserters.fromMultipartData(builder.build()))
                .retrieve()
                .onStatus(HttpStatusCode::isError, this::mapError)
                .bodyToMono(UploadResponse.class)
                .block();
    }

    public StatusResponse status(String fileId, String userId) {
        return client.get()
                .uri(uri -> uri.path("/api/v1/status/{id}")
                        .queryParam("user_id", userId)
                        .build(fileId))
                .retrieve()
                .onStatus(HttpStatusCode::isError, this::mapError)
                .bodyToMono(StatusResponse.class)
                .block();
    }

    private Mono<? extends Throwable> mapError(org.springframework.web.reactive.function.client.ClientResponse resp) {
        return resp.bodyToMono(String.class)
                .defaultIfEmpty("")
                .map(body -> {
                    HttpStatus status = HttpStatus.resolve(resp.statusCode().value());
                    if (status == null) status = HttpStatus.BAD_GATEWAY;
                    log.warn("Upstream RAG service returned {}: {}", status, body);
                    return new UpstreamException(status, body, "Upstream service returned " + status.value());
                });
    }
}
