package com.studymate.dto;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public final class DashboardDtos {

    private DashboardDtos() {}

    public record DashboardSummaryResponse(
            String studentName,
            long totalSubjects,
            double totalStudyHours,
            long completedTopics,
            long totalTopics,
            long pendingTasks,
            double averageQuizScore,
            int currentStreakDays,
            List<DeadlineItem> upcomingDeadlines,
            List<WeeklyPoint> weeklyProductivity,
            List<SubjectProgressItem> subjectProgress,
            List<ActivityItem> recentActivities
    ) {}

    public record DeadlineItem(
            String type,
            Long id,
            String title,
            String subjectName,
            LocalDate dueDate,
            String priority
    ) {}

    public record WeeklyPoint(
            String day,
            LocalDate date,
            double hours,
            int tasksCompleted,
            int topicsCompleted
    ) {}

    public record SubjectProgressItem(
            Long subjectId,
            String name,
            String color,
            int totalTopics,
            int completedTopics,
            double progressPercent
    ) {}

    public record ActivityItem(
            Long id,
            String activityType,
            String description,
            String subjectName,
            int studyMinutes,
            LocalDate activityDate,
            Instant createdAt
    ) {}
}
