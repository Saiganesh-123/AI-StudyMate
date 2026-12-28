package com.studymate.repository;

import com.studymate.entity.Topic;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface TopicRepository extends JpaRepository<Topic, Long> {
    List<Topic> findBySubjectIdAndUserIdOrderByCreatedAtAsc(Long subjectId, Long userId);
    List<Topic> findByUserIdOrderByDueDateAscCreatedAtDesc(Long userId);
    Optional<Topic> findByIdAndUserId(Long id, Long userId);
    long countByUserId(Long userId);
    long countByUserIdAndCompletedTrue(Long userId);
    long countByUserIdAndCompletedFalse(Long userId);
    long countBySubjectId(Long subjectId);
    long countBySubjectIdAndCompletedTrue(Long subjectId);
    List<Topic> findByUserIdAndCompletedFalseAndDueDateNotNullAndDueDateGreaterThanEqualOrderByDueDateAsc(
            Long userId, LocalDate fromDate
    );
}
