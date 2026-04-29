package com.finsight.gateway.controller;

import com.finsight.gateway.dto.ChatRequest;
import com.finsight.gateway.dto.ChatResponse;
import com.finsight.gateway.service.RagClient;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1")
public class ChatController {

    private final RagClient rag;

    public ChatController(RagClient rag) {
        this.rag = rag;
    }

    @PostMapping("/query")
    public ChatResponse query(@Valid @RequestBody ChatRequest request) {
        return rag.query(request.query(), request.userId());
    }
}
