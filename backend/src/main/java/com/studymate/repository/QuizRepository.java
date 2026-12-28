package com.studymate.repository;

import com.studymate.entity.Quiz;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface QuizRepository extends JpaRepository<Quiz, Long> {
    List<Quiz> findByUserIdOrderByCreatedAtDesc(Long userId);
    Optional<Quiz> findByIdAndUserId(Long id, Long userId);
    long countByUserId(Long userId);

    @Modifying(flushAutomatically = true)
    @Query("UPDATE Quiz q SET q.subject = null WHERE q.user.id = :userId AND q.subject.id = :subjectId")
    void clearSubjectReference(@Param("userId") Long userId, @Param("subjectId") Long subjectId);
}
