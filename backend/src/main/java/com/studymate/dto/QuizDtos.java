package com.studymate.dto;

import com.studymate.entity.DifficultyLevel;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

public final class QuizDtos {

    private QuizDtos() {}

    public record GenerateQuizRequest(
            Long subjectId,

            @NotBlank(message = "Subject name is required")
            @Size(max = 120)
            String subjectName,

            @NotBlank(message = "Topic name is required")
            @Size(max = 180)
            String topicName,

            @NotNull(message = "Difficulty is required")
            DifficultyLevel difficulty,

            @NotNull(message = "Number of questions is required")
            @Min(value = 3, message = "Please request at least 3 questions")
            @Max(value = 15, message = "Maximum 15 questions per quiz")
            Integer questionCount
    ) {}

    public record QuestionResponse(
            Long id,
            Integer questionOrder,
            String questionText,
            List<String> options
    ) {}

    public record QuizSummaryResponse(
            Long id,
            Long subjectId,
            String subjectName,
            String topicName,
            DifficultyLevel difficulty,
            Integer questionCount,
            int attemptCount,
            BigDecimal bestPercentage,
            Instant createdAt
    ) {}

    public record QuizDetailResponse(
            Long id,
            Long subjectId,
            String subjectName,
            String topicName,
            DifficultyLevel difficulty,
            Integer questionCount,
            List<QuestionResponse> questions,
            Instant createdAt
    ) {}

    public record SubmitQuizRequest(
            @NotNull(message = "Answers are required")
            List<Integer> selectedOptionIndices,

            @Min(0)
            Integer durationSeconds
    ) {}

    public record QuestionResultResponse(
            Long questionId,
            Integer questionOrder,
            String questionText,
            List<String> options,
            Integer selectedOptionIndex,
            Integer correctOptionIndex,
            boolean correct,
            String explanation
    ) {}

    public record QuizAttemptResponse(
            Long id,
            Long quizId,
            String subjectName,
            String topicName,
            DifficultyLevel difficulty,
            int score,
            int totalQuestions,
            BigDecimal percentage,
            int durationSeconds,
            Instant completedAt,
            List<QuestionResultResponse> results
    ) {}

    public record QuizAttemptHistoryItem(
            Long id,
            Long quizId,
            String subjectName,
            String topicName,
            DifficultyLevel difficulty,
            int score,
            int totalQuestions,
            BigDecimal percentage,
            int durationSeconds,
            Instant completedAt
    ) {}
}
