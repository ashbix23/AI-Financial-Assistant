package com.finsight.gateway.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.reactive.function.client.WebClient;

import java.time.Duration;
import java.util.LinkedHashMap;
import java.util.Map;

@RestController
public class HealthController {

    private final WebClient ragWebClient;

    public HealthController(WebClient ragWebClient) {
        this.ragWebClient = ragWebClient;
    }

    @GetMapping({"/health", "/api/v1/health"})
    public Map<String, Object> health() {
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("status", "healthy");
        response.put("service", "gateway");
        response.put("upstream", checkUpstream());
        return response;
    }

    private Map<String, Object> checkUpstream() {
        Map<String, Object> upstream = new LinkedHashMap<>();
        try {
            String body = ragWebClient.get()
                    .uri("/health")
                    .retrieve()
                    .bodyToMono(String.class)
                    .timeout(Duration.ofSeconds(3))
                    .block();
            upstream.put("status", "reachable");
            upstream.put("response", body);
        } catch (Exception e) {
            upstream.put("status", "unreachable");
            upstream.put("error", e.getClass().getSimpleName());
        }
        return upstream;
    }
}
