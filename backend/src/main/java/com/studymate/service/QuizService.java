package com.studymate.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.studymate.dto.QuizDtos.*;
import com.studymate.entity.*;
import com.studymate.exception.BadRequestException;
import com.studymate.exception.ResourceNotFoundException;
import com.studymate.repository.QuizAttemptRepository;
import com.studymate.repository.QuizRepository;
import com.studymate.service.ai.QuizGenerationAiService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;

@Service
public class QuizService {

    private final QuizRepository quizRepository;
    private final QuizAttemptRepository quizAttemptRepository;
    private final SubjectService subjectService;
    private final UserService userService;
    private final ProgressService progressService;
    private final QuizGenerationAiService quizGenerationAiService;
    private final ObjectMapper objectMapper;

    public QuizService(
            QuizRepository quizRepository,
            QuizAttemptRepository quizAttemptRepository,
            SubjectService subjectService,
            UserService userService,
            ProgressService progressService,
            QuizGenerationAiService quizGenerationAiService,
            ObjectMapper objectMapper
    ) {
        this.quizRepository = quizRepository;
        this.quizAttemptRepository = quizAttemptRepository;
        this.subjectService = subjectService;
        this.userService = userService;
        this.progressService = progressService;
        this.quizGenerationAiService = quizGenerationAiService;
        this.objectMapper = objectMapper;
    }

    @Transactional
    public QuizDetailResponse generateQuiz(Long userId, GenerateQuizRequest request) {
        User user = userService.getEntityById(userId);
        Subject subject = request.subjectId() != null
                ? subjectService.getOwnedSubject(userId, request.subjectId())
                : null;

        List<QuizGenerationAiService.GeneratedQuestion> generated = quizGenerationAiService.generateQuiz(request);

        Quiz quiz = new Quiz();
        quiz.setUser(user);
        quiz.setSubject(subject);
        quiz.setSubjectName(subject != null ? subject.getName() : request.subjectName().trim());
        quiz.setTopicName(request.topicName().trim());
        quiz.setDifficulty(request.difficulty());
        quiz.setQuestionCount(generated.size());

        int order = 1;
        for (QuizGenerationAiService.GeneratedQuestion gq : generated) {
            Question question = new Question();
            question.setQuiz(quiz);
            question.setQuestionOrder(order++);
            question.setQuestionText(gq.questionText());
            question.setOptionsJson(writeJson(gq.options()));
            question.setCorrectOptionIndex(gq.correctOptionIndex());
            question.setExplanation(gq.explanation());
            quiz.getQuestions().add(question);
        }

        Quiz saved = quizRepository.save(quiz);
        return toDetailResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<QuizSummaryResponse> listQuizzes(Long userId) {
        return quizRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(q -> {
                    List<QuizAttempt> attempts = q.getAttempts();
                    BigDecimal best = attempts.stream()
                            .map(QuizAttempt::getPercentage)
                            .max(Comparator.naturalOrder())
                            .orElse(null);
                    return new QuizSummaryResponse(
                            q.getId(),
                            q.getSubject() != null ? q.getSubject().getId() : null,
                            q.getSubjectName(),
                            q.getTopicName(),
                            q.getDifficulty(),
                            q.getQuestionCount(),
                            attempts.size(),
                            best,
                            q.getCreatedAt()
                    );
                })
                .toList();
    }

    @Transactional(readOnly = true)
    public QuizDetailResponse getQuiz(Long userId, Long quizId) {
        return toDetailResponse(getOwnedQuiz(userId, quizId));
    }

    @Transactional
    public QuizAttemptResponse submitQuiz(Long userId, Long quizId, SubmitQuizRequest request) {
        Quiz quiz = getOwnedQuiz(userId, quizId);
        List<Question> questions = quiz.getQuestions();
        if (request.selectedOptionIndices().size() != questions.size()) {
            throw new BadRequestException("Please answer all " + questions.size() + " questions before submitting.");
        }

        int score = 0;
        List<QuestionResultResponse> results = new ArrayList<>();
        for (int i = 0; i < questions.size(); i++) {
            Question q = questions.get(i);
            Integer selected = request.selectedOptionIndices().get(i);
            boolean isCorrect = selected != null && selected.equals(q.getCorrectOptionIndex());
            if (isCorrect) {
                score++;
            }
            results.add(new QuestionResultResponse(
                    q.getId(),
                    q.getQuestionOrder(),
                    q.getQuestionText(),
                    readOptions(q.getOptionsJson()),
                    selected,
                    q.getCorrectOptionIndex(),
                    isCorrect,
                    q.getExplanation()
            ));
        }

        int total = questions.size();
        BigDecimal percentage = total == 0
                ? BigDecimal.ZERO
                : BigDecimal.valueOf(score * 100.0 / total).setScale(2, RoundingMode.HALF_UP);

        QuizAttempt attempt = new QuizAttempt();
        attempt.setQuiz(quiz);
        attempt.setUser(quiz.getUser());
        attempt.setScore(score);
        attempt.setTotalQuestions(total);
        attempt.setPercentage(percentage);
        attempt.setAnswersJson(writeJson(request.selectedOptionIndices()));
        attempt.setDurationSeconds(request.durationSeconds() != null ? request.durationSeconds() : 0);
        attempt.setCompletedAt(Instant.now());
        QuizAttempt saved = quizAttemptRepository.save(attempt);

        int studyMinutes = Math.max(5, Math.round((saved.getDurationSeconds() > 0 ? saved.getDurationSeconds() : total * 60) / 60.0f));
        progressService.logActivity(
                quiz.getUser(),
                quiz.getSubject(),
                ActivityType.QUIZ_COMPLETED,
                String.format("Completed quiz '%s' (%d/%d - %.0f%%)", quiz.getTopicName(), score, total, percentage.doubleValue()),
                studyMinutes,
                0,
                0,
                1,
                LocalDate.now()
        );

        return new QuizAttemptResponse(
                saved.getId(),
                quiz.getId(),
                quiz.getSubjectName(),
                quiz.getTopicName(),
                quiz.getDifficulty(),
                score,
                total,
                percentage,
                saved.getDurationSeconds(),
                saved.getCompletedAt(),
                results
        );
    }

    @Transactional(readOnly = true)
    public List<QuizAttemptHistoryItem> getAttemptHistory(Long userId) {
        return quizAttemptRepository.findByUserIdOrderByCompletedAtDesc(userId).stream()
                .map(a -> new QuizAttemptHistoryItem(
                        a.getId(),
                        a.getQuiz().getId(),
                        a.getQuiz().getSubjectName(),
                        a.getQuiz().getTopicName(),
                        a.getQuiz().getDifficulty(),
                        a.getScore(),
                        a.getTotalQuestions(),
                        a.getPercentage(),
                        a.getDurationSeconds(),
                        a.getCompletedAt()
                ))
                .toList();
    }

    @Transactional
    public void deleteQuiz(Long userId, Long quizId) {
        quizRepository.delete(getOwnedQuiz(userId, quizId));
    }

    private Quiz getOwnedQuiz(Long userId, Long quizId) {
        return quizRepository.findByIdAndUserId(quizId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Quiz not found."));
    }

    private QuizDetailResponse toDetailResponse(Quiz quiz) {
        List<QuestionResponse> questions = quiz.getQuestions().stream()
                .map(q -> new QuestionResponse(
                        q.getId(),
                        q.getQuestionOrder(),
                        q.getQuestionText(),
                        readOptions(q.getOptionsJson())
                ))
                .toList();
        return new QuizDetailResponse(
                quiz.getId(),
                quiz.getSubject() != null ? quiz.getSubject().getId() : null,
                quiz.getSubjectName(),
                quiz.getTopicName(),
                quiz.getDifficulty(),
                quiz.getQuestionCount(),
                questions,
                quiz.getCreatedAt()
        );
    }

    private String writeJson(Object value) {
        try {
            return objectMapper.writeValueAsString(value);
        } catch (Exception ex) {
            return "[]";
        }
    }

    private List<String> readOptions(String json) {
        if (json == null || json.isBlank()) {
            return Collections.emptyList();
        }
        try {
            return objectMapper.readValue(json, new TypeReference<List<String>>() {});
        } catch (Exception ex) {
            return Collections.emptyList();
        }
    }
}
