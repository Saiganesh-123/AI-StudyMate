package com.studymate.controller;

import com.studymate.config.AiProperties;
import com.studymate.dto.AiDtos.AiStatusResponse;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/ai")
public class AiStatusController {

    private final AiProperties aiProperties;

    public AiStatusController(AiProperties aiProperties) {
        this.aiProperties = aiProperties;
    }

    @GetMapping("/status")
    public AiStatusResponse status() {
        boolean configured = aiProperties.isConfigured();
        String provider = aiProperties.getProvider();
        String model = aiProperties.resolvedModel();
        String message = configured
                ? "AI service is configured and ready."
                : "AI_API_KEY is not configured on the backend. Set AI_API_KEY (or GEMINI_API_KEY / OPENAI_API_KEY) to enable live AI generation.";
        return new AiStatusResponse(configured, provider, model, message);
    }
}
