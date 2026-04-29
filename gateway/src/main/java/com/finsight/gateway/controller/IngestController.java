package com.finsight.gateway.controller;

import com.finsight.gateway.config.AppProperties;
import com.finsight.gateway.dto.StatusResponse;
import com.finsight.gateway.dto.UploadResponse;
import com.finsight.gateway.service.RagClient;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import java.io.IOException;
import java.util.Set;

@RestController
@RequestMapping("/api/v1")
public class IngestController {

    private static final Set<String> ALLOWED_EXTENSIONS = Set.of(".pdf", ".txt", ".html");

    private final RagClient rag;
    private final AppProperties props;

    public IngestController(RagClient rag, AppProperties props) {
        this.rag = rag;
        this.props = props;
    }

    @PostMapping(value = "/upload")
    public ResponseEntity<UploadResponse> upload(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "user_id", defaultValue = "default_user") String userId
    ) throws IOException {
        if (file.isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "File is empty");
        }
        if (file.getSize() > props.uploadMaxBytes()) {
            throw new ResponseStatusException(HttpStatus.PAYLOAD_TOO_LARGE,
                    "File exceeds maximum size of " + (props.uploadMaxBytes() / 1024 / 1024) + " MB");
        }

        String filename = file.getOriginalFilename();
        if (filename == null || filename.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "No filename provided");
        }

        String ext = extension(filename);
        if (!ALLOWED_EXTENSIONS.contains(ext)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                    "Unsupported file type. Allowed: " + ALLOWED_EXTENSIONS);
        }

        UploadResponse body = rag.upload(filename, file.getContentType(), userId, file.getBytes());
        return ResponseEntity.ok(body);
    }

    @GetMapping("/status/{fileId}")
    public StatusResponse status(
            @PathVariable String fileId,
            @RequestParam(value = "user_id", defaultValue = "default_user") String userId
    ) {
        return rag.status(fileId, userId);
    }

    private static String extension(String filename) {
        int idx = filename.lastIndexOf('.');
        return idx < 0 ? "" : filename.substring(idx).toLowerCase();
    }
}
