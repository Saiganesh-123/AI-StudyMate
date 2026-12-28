package com.studymate.controller;

import com.studymate.dto.ApiMessage;
import com.studymate.dto.ChatDtos.*;
import com.studymate.security.UserPrincipal;
import com.studymate.service.ChatService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/chat")
public class ChatController {

    private final ChatService chatService;

    public ChatController(ChatService chatService) {
        this.chatService = chatService;
    }

    @PostMapping("/message")
    public ResponseEntity<SendMessageResponse> sendMessage(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody SendMessageRequest request
    ) {
        return ResponseEntity.ok(chatService.sendMessage(principal.getId(), request));
    }

    @GetMapping("/sessions")
    public ResponseEntity<List<ChatSessionSummary>> listSessions(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(chatService.listSessions(principal.getId()));
    }

    @GetMapping("/sessions/{sessionId}")
    public ResponseEntity<ChatSessionDetail> getSession(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String sessionId
    ) {
        return ResponseEntity.ok(chatService.getSession(principal.getId(), sessionId));
    }

    @DeleteMapping("/sessions/{sessionId}")
    public ResponseEntity<ApiMessage> deleteSession(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String sessionId
    ) {
        chatService.deleteSession(principal.getId(), sessionId);
        return ResponseEntity.ok(ApiMessage.of("Conversation deleted successfully."));
    }
}
