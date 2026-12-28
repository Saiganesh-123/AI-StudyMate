package com.studymate.repository;

import com.studymate.entity.StudyTask;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface StudyTaskRepository extends JpaRepository<StudyTask, Long> {
    List<StudyTask> findByStudyPlanIdAndUserIdOrderByDayNumberAscIdAsc(Long studyPlanId, Long userId);
    Optional<StudyTask> findByIdAndUserId(Long id, Long userId);
    long countByUserIdAndCompletedFalse(Long userId);
    long countByUserIdAndCompletedTrue(Long userId);
    List<StudyTask> findByUserIdAndCompletedFalseAndScheduledDateGreaterThanEqualOrderByScheduledDateAsc(
            Long userId, LocalDate fromDate
    );
}
