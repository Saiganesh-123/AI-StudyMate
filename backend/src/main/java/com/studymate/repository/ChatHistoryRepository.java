package com.studymate.repository;

import com.studymate.entity.ChatHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ChatHistoryRepository extends JpaRepository<ChatHistory, Long> {
    List<ChatHistory> findByUserIdAndSessionIdOrderByCreatedAtAsc(Long userId, String sessionId);
    List<ChatHistory> findByUserIdOrderByCreatedAtDesc(Long userId);
    void deleteByUserIdAndSessionId(Long userId, String sessionId);

    @Modifying(flushAutomatically = true)
    @Query("DELETE FROM ChatHistory c WHERE c.user.id = :userId")
    void deleteByUserId(@Param("userId") Long userId);
}
