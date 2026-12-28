package com.studymate.repository;

import com.studymate.entity.QuizAttempt;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;

public interface QuizAttemptRepository extends JpaRepository<QuizAttempt, Long> {
    List<QuizAttempt> findByUserIdOrderByCompletedAtDesc(Long userId);
    List<QuizAttempt> findByQuizIdAndUserIdOrderByCompletedAtDesc(Long quizId, Long userId);
    long countByUserId(Long userId);

    @Query("SELECT COALESCE(AVG(qa.percentage), 0) FROM QuizAttempt qa WHERE qa.user.id = :userId")
    BigDecimal findAveragePercentageByUserId(@Param("userId") Long userId);

    @Modifying(flushAutomatically = true)
    @Query("DELETE FROM QuizAttempt qa WHERE qa.user.id = :userId")
    void deleteByUserId(@Param("userId") Long userId);
}
