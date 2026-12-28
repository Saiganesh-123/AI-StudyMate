package com.studymate.service.ai;

import com.studymate.exception.AiServiceException;
import org.springframework.http.HttpStatus;

public final class JsonExtractor {

    private JsonExtractor() {}

    public static String extractJsonObject(String raw) {
        if (raw == null || raw.isBlank()) {
            throw new AiServiceException("AI returned an empty response when JSON was expected.", HttpStatus.BAD_GATEWAY);
        }
        String trimmed = raw.trim();
        if (trimmed.startsWith("```")) {
            int firstNewline = trimmed.indexOf('\n');
            if (firstNewline >= 0) {
                trimmed = trimmed.substring(firstNewline + 1);
            }
            int lastFence = trimmed.lastIndexOf("```");
            if (lastFence >= 0) {
                trimmed = trimmed.substring(0, lastFence);
            }
            trimmed = trimmed.trim();
        }
        int start = trimmed.indexOf('{');
        int end = trimmed.lastIndexOf('}');
        if (start < 0 || end <= start) {
            throw new AiServiceException("AI returned an invalid JSON format. Please try generating again.", HttpStatus.BAD_GATEWAY);
        }
        return trimmed.substring(start, end + 1);
    }
}
