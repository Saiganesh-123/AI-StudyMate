package com.studymate.service;

import com.studymate.dto.ChatDtos.*;
import com.studymate.entity.ChatHistory;
import com.studymate.entity.ChatMode;
import com.studymate.entity.ChatRole;
import com.studymate.entity.User;
import com.studymate.repository.ChatHistoryRepository;
import com.studymate.service.ai.AcademicAssistantAiService;
import com.studymate.service.ai.LlmClient.ChatTurn;
import com.studymate.service.ai.TopicSummaryAiService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

@Service
public class ChatService {

    private final ChatHistoryRepository chatHistoryRepository;
    private final UserService userService;
    private final AcademicAssistantAiService academicAssistantAiService;
    private final TopicSummaryAiService topicSummaryAiService;

    public ChatService(
            ChatHistoryRepository chatHistoryRepository,
            UserService userService,
            AcademicAssistantAiService academicAssistantAiService,
            TopicSummaryAiService topicSummaryAiService
    ) {
        this.chatHistoryRepository = chatHistoryRepository;
        this.userService = userService;
        this.academicAssistantAiService = academicAssistantAiService;
        this.topicSummaryAiService = topicSummaryAiService;
    }

    @Transactional
    public SendMessageResponse sendMessage(Long userId, SendMessageRequest request) {
        User user = userService.getEntityById(userId);
        String sessionId = (request.sessionId() != null && !request.sessionId().isBlank())
                ? request.sessionId().trim()
                : UUID.randomUUID().toString();

        List<ChatHistory> existing = chatHistoryRepository.findByUserIdAndSessionIdOrderByCreatedAtAsc(userId, sessionId);
        String sessionTitle = existing.isEmpty()
                ? buildTitle(request.message())
                : existing.get(0).getSessionTitle();

        // Keep last 12 turns for grounded follow-up context without exceeding token limits
        int fromIdx = Math.max(0, existing.size() - 12);
        List<ChatTurn> historyTurns = existing.subList(fromIdx, existing.size()).stream()
                .map(m -> new ChatTurn(m.getRole() == ChatRole.ASSISTANT ? "assistant" : "user", m.getContent()))
                .toList();

        // Call AI BEFORE persisting user message so unconfigured/failed calls don't pollute history
        String reply;
        if (request.mode() == ChatMode.SUMMARY) {
            reply = topicSummaryAiService.summarizeTopic(historyTurns, request.message(), request.subjectContext());
        } else {
            reply = academicAssistantAiService.answerQuestion(
                    historyTurns,
                    request.message(),
                    request.subjectContext(),
                    request.mode() == ChatMode.EXPLAIN
            );
        }

        ChatHistory userEntry = new ChatHistory();
        userEntry.setUser(user);
        userEntry.setSessionId(sessionId);
        userEntry.setSessionTitle(sessionTitle);
        userEntry.setRole(ChatRole.USER);
        userEntry.setMode(request.mode());
        userEntry.setContent(request.message().trim());
        ChatHistory savedUser = chatHistoryRepository.save(userEntry);

        ChatHistory assistantEntry = new ChatHistory();
        assistantEntry.setUser(user);
        assistantEntry.setSessionId(sessionId);
        assistantEntry.setSessionTitle(sessionTitle);
        assistantEntry.setRole(ChatRole.ASSISTANT);
        assistantEntry.setMode(request.mode());
        assistantEntry.setContent(reply);
        ChatHistory savedAssistant = chatHistoryRepository.save(assistantEntry);

        return new SendMessageResponse(
                sessionId,
                sessionTitle,
                toMessageResponse(savedUser),
                toMessageResponse(savedAssistant)
        );
    }

    @Transactional(readOnly = true)
    public List<ChatSessionSummary> listSessions(Long userId) {
        List<ChatHistory> all = chatHistoryRepository.findByUserIdOrderByCreatedAtDesc(userId);
        Map<String, List<ChatHistory>> grouped = new LinkedHashMap<>();
        for (ChatHistory msg : all) {
            grouped.computeIfAbsent(msg.getSessionId(), k -> new ArrayList<>()).add(msg);
        }
        return grouped.entrySet().stream()
                .map(entry -> {
                    List<ChatHistory> msgs = entry.getValue();
                    ChatHistory latest = msgs.get(0);
                    String title = latest.getSessionTitle() != null && !latest.getSessionTitle().isBlank()
                            ? latest.getSessionTitle()
                            : "Study Session";
                    return new ChatSessionSummary(entry.getKey(), title, msgs.size(), latest.getCreatedAt());
                })
                .toList();
    }

    @Transactional(readOnly = true)
    public ChatSessionDetail getSession(Long userId, String sessionId) {
        List<ChatHistory> msgs = chatHistoryRepository.findByUserIdAndSessionIdOrderByCreatedAtAsc(userId, sessionId);
        String title = msgs.isEmpty() ? "New Session" : msgs.get(0).getSessionTitle();
        List<ChatMessageResponse> responses = msgs.stream().map(this::toMessageResponse).toList();
        return new ChatSessionDetail(sessionId, title, responses);
    }

    @Transactional
    public void deleteSession(Long userId, String sessionId) {
        chatHistoryRepository.deleteByUserIdAndSessionId(userId, sessionId);
    }

    private ChatMessageResponse toMessageResponse(ChatHistory m) {
        return new ChatMessageResponse(
                m.getId(),
                m.getSessionId(),
                m.getRole(),
                m.getMode(),
                m.getContent(),
                m.getCreatedAt()
        );
    }

    private String buildTitle(String message) {
        String clean = message.trim().replaceAll("\\s+", " ");
        return clean.length() > 54 ? clean.substring(0, 51) + "..." : clean;
    }
}
