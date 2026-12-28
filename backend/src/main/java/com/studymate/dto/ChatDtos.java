package com.studymate.dto;

import com.studymate.entity.ChatMode;
import com.studymate.entity.ChatRole;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.List;

public final class ChatDtos {

    private ChatDtos() {}

    public record SendMessageRequest(
            @Size(max = 80)
            String sessionId,

            @NotBlank(message = "Message cannot be empty")
            @Size(max = 4000, message = "Message cannot exceed 4000 characters")
            String message,

            @NotNull
            ChatMode mode,

            @Size(max = 120)
            String subjectContext
    ) {}

    public record ChatMessageResponse(
            Long id,
            String sessionId,
            ChatRole role,
            ChatMode mode,
            String content,
            Instant createdAt
    ) {}

    public record SendMessageResponse(
            String sessionId,
            String sessionTitle,
            ChatMessageResponse userMessage,
            ChatMessageResponse assistantMessage
    ) {}

    public record ChatSessionSummary(
            String sessionId,
            String title,
            int messageCount,
            Instant lastMessageAt
    ) {}

    public record ChatSessionDetail(
            String sessionId,
            String title,
            List<ChatMessageResponse> messages
    ) {}
}
