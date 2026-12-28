package com.studymate.repository;

import com.studymate.entity.Progress;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

public interface ProgressRepository extends JpaRepository<Progress, Long> {
    List<Progress> findTop10ByUserIdOrderByCreatedAtDesc(Long userId);
    List<Progress> findByUserIdAndActivityDateBetweenOrderByActivityDateAsc(Long userId, LocalDate start, LocalDate end);
    List<Progress> findByUserIdOrderByActivityDateDesc(Long userId);

    @Query("SELECT COALESCE(SUM(p.studyMinutes), 0) FROM Progress p WHERE p.user.id = :userId")
    Long sumStudyMinutesByUserId(@Param("userId") Long userId);

    @Query("SELECT COALESCE(SUM(p.studyMinutes), 0) FROM Progress p WHERE p.user.id = :userId AND p.subject.id = :subjectId")
    Long sumStudyMinutesByUserIdAndSubjectId(@Param("userId") Long userId, @Param("subjectId") Long subjectId);
}
