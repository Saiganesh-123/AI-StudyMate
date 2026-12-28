package com.studymate.dto;

import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.Instant;

public final class UserDtos {

    private UserDtos() {}

    public record UserProfileResponse(
            Long id,
            String fullName,
            String email,
            String role,
            String avatarUrl,
            String institution,
            String major,
            String academicYear,
            String bio,
            BigDecimal dailyStudyGoalHours,
            String preferredStudyTime,
            Integer preferredSessionMinutes,
            Integer preferredBreakMinutes,
            String learningStyle,
            Boolean emailNotifications,
            Boolean studyReminders,
            Instant createdAt
    ) {}

    public record UpdateProfileRequest(
            @NotBlank(message = "Full name is required")
            @Size(min = 2, max = 120)
            String fullName,

            @Size(max = 500)
            String avatarUrl,

            @Size(max = 160)
            String institution,

            @Size(max = 120)
            String major,

            @Size(max = 50)
            String academicYear,

            @Size(max = 500)
            String bio
    ) {}

    public record UpdatePreferencesRequest(
            @NotNull
            @DecimalMin(value = "0.5", message = "Daily study goal must be at least 0.5 hours")
            @DecimalMax(value = "16.0", message = "Daily study goal cannot exceed 16 hours")
            BigDecimal dailyStudyGoalHours,

            @NotBlank
            @Size(max = 40)
            String preferredStudyTime,

            @NotNull
            @Min(15)
            @Max(180)
            Integer preferredSessionMinutes,

            @NotNull
            @Min(5)
            @Max(60)
            Integer preferredBreakMinutes,

            @NotBlank
            @Size(max = 40)
            String learningStyle,

            @NotNull
            Boolean emailNotifications,

            @NotNull
            Boolean studyReminders
    ) {}

    public record ChangePasswordRequest(
            @NotBlank(message = "Current password is required")
            String currentPassword,

            @NotBlank(message = "New password is required")
            @Size(min = 8, max = 72, message = "New password must be at least 8 characters long")
            String newPassword
    ) {}
}
