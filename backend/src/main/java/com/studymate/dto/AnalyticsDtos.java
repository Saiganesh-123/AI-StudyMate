package com.studymate.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.util.List;

public final class AnalyticsDtos {

    private AnalyticsDtos() {}

    public record LogStudySessionRequest(
            Long subjectId,

            @NotNull(message = "Study minutes are required")
            @Min(value = 5, message = "Study session must be at least 5 minutes")
            @Max(value = 600, message = "Study session cannot exceed 600 minutes")
            Integer studyMinutes,

            LocalDate activityDate,

            @Size(max = 300)
            String description
    ) {}

    public record AnalyticsOverviewResponse(
            double totalLearningHours,
            long completedTopics,
            long totalTopics,
            long totalQuizzesTaken,
            double averageQuizScore,
            int currentStreakDays,
            int longestStreakDays,
            int consistencyPercent,
            List<DailyActivityPoint> dailyActivity,
            List<SubjectAnalyticsItem> subjectPerformance,
            List<QuizTrendPoint> quizTrend
    ) {}

    public record DailyActivityPoint(
            String label,
            LocalDate date,
            double hours,
            int tasksCompleted,
            int topicsCompleted,
            int quizzesTaken
    ) {}

    public record SubjectAnalyticsItem(
            Long subjectId,
            String name,
            String color,
            double loggedHours,
            double targetHours,
            int completedTopics,
            int totalTopics,
            double progressPercent,
            double averageQuizScore
    ) {}

    public record QuizTrendPoint(
            Long attemptId,
            String label,
            String topicName,
            String subjectName,
            double percentage,
            LocalDate date
    ) {}

    public record RecommendationResponse(
            String summary,
            List<String> strengths,
            List<String> focusAreas,
            List<String> actionSteps
    ) {}
}
