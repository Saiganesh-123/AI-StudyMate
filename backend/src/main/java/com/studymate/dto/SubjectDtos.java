package com.studymate.dto;

import com.studymate.entity.DifficultyLevel;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public final class SubjectDtos {

    private SubjectDtos() {}

    public record SubjectRequest(
            @NotBlank(message = "Subject name is required")
            @Size(min = 2, max = 120, message = "Subject name must be between 2 and 120 characters")
            String name,

            @Size(max = 40)
            String code,

            @Size(max = 500)
            String description,

            @Pattern(regexp = "^#([A-Fa-f0-9]{6})$", message = "Color must be a valid hex code (e.g. #4F46E5)")
            String color,

            LocalDate targetDate,

            @DecimalMin(value = "1.0", message = "Target hours must be at least 1")
            @DecimalMax(value = "500.0", message = "Target hours cannot exceed 500")
            BigDecimal targetHours
    ) {}

    public record TopicRequest(
            @NotBlank(message = "Topic title is required")
            @Size(min = 2, max = 180, message = "Topic title must be between 2 and 180 characters")
            String title,

            @Size(max = 5000)
            String notes,

            @NotNull(message = "Difficulty is required")
            DifficultyLevel difficulty,

            @DecimalMin(value = "0.5", message = "Estimated hours must be at least 0.5")
            @DecimalMax(value = "100.0", message = "Estimated hours cannot exceed 100")
            BigDecimal estimatedHours,

            LocalDate dueDate
    ) {}

    public record TopicToggleRequest(
            @NotNull
            Boolean completed
    ) {}

    public record TopicResponse(
            Long id,
            Long subjectId,
            String subjectName,
            String title,
            String notes,
            DifficultyLevel difficulty,
            BigDecimal estimatedHours,
            Boolean completed,
            Instant completedAt,
            LocalDate dueDate,
            Instant createdAt,
            Instant updatedAt
    ) {}

    public record SubjectResponse(
            Long id,
            String name,
            String code,
            String description,
            String color,
            LocalDate targetDate,
            BigDecimal targetHours,
            int totalTopics,
            int completedTopics,
            double progressPercent,
            double loggedHours,
            List<TopicResponse> topics,
            Instant createdAt,
            Instant updatedAt
    ) {}
}
