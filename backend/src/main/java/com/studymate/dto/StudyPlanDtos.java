package com.studymate.dto;

import com.studymate.entity.DifficultyLevel;
import com.studymate.entity.PlanStatus;
import com.studymate.entity.PriorityLevel;
import com.studymate.entity.TaskType;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public final class StudyPlanDtos {

    private StudyPlanDtos() {}

    public record GenerateStudyPlanRequest(
            @Size(max = 180)
            String title,

            @NotBlank(message = "Please enter at least one subject")
            @Size(max = 500)
            String subjects,

            @NotBlank(message = "Please enter topics to cover")
            @Size(max = 3000)
            String topics,

            @NotNull(message = "Examination date is required")
            @Future(message = "Examination date must be in the future")
            LocalDate examDate,

            @NotNull(message = "Daily study hours are required")
            @DecimalMin(value = "0.5", message = "Daily study hours must be at least 0.5")
            @DecimalMax(value = "14.0", message = "Daily study hours cannot exceed 14")
            BigDecimal dailyStudyHours,

            @NotNull(message = "Difficulty level is required")
            DifficultyLevel difficultyLevel,

            @NotNull(message = "Preferred study session duration is required")
            @Min(value = 15, message = "Study session must be at least 15 minutes")
            @Max(value = 180, message = "Study session cannot exceed 180 minutes")
            Integer preferredSessionMinutes
    ) {}

    public record StudyPriorityItem(
            String subject,
            String priority,
            String reason
    ) {}

    public record StudyTaskResponse(
            Long id,
            Integer dayNumber,
            LocalDate scheduledDate,
            String subjectName,
            String title,
            String description,
            TaskType taskType,
            PriorityLevel priority,
            Integer durationMinutes,
            Integer breakMinutes,
            Boolean completed,
            Instant completedAt
    ) {}

    public record StudyPlanResponse(
            Long id,
            String title,
            String subjectsSummary,
            String topicsSummary,
            LocalDate examDate,
            BigDecimal dailyStudyHours,
            DifficultyLevel difficultyLevel,
            Integer preferredSessionMinutes,
            String overview,
            String breakStrategy,
            List<StudyPriorityItem> priorities,
            PlanStatus status,
            int totalTasks,
            int completedTasks,
            double progressPercent,
            List<StudyTaskResponse> tasks,
            Instant createdAt,
            Instant updatedAt
    ) {}

    public record UpdateTaskStatusRequest(
            @NotNull
            Boolean completed
    ) {}

    public record UpdatePlanStatusRequest(
            @NotNull
            PlanStatus status
    ) {}
}
