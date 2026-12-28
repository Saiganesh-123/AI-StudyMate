package com.studymate.repository;

import com.studymate.entity.ChatHistory;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ChatHistoryRepository extends JpaRepository<ChatHistory, Long> {
    List<ChatHistory> findByUserIdAndSessionIdOrderByCreatedAtAsc(Long userId, String sessionId);
    List<ChatHistory> findByUserIdOrderByCreatedAtDesc(Long userId);
    void deleteByUserIdAndSessionId(Long userId, String sessionId);
}
