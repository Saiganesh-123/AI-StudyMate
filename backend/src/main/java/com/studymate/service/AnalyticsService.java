package com.studymate.service;

import com.studymate.dto.AnalyticsDtos.*;
import com.studymate.entity.ActivityType;
import com.studymate.entity.Progress;
import com.studymate.entity.QuizAttempt;
import com.studymate.entity.Subject;
import com.studymate.entity.User;
import com.studymate.repository.ProgressRepository;
import com.studymate.repository.QuizAttemptRepository;
import com.studymate.repository.SubjectRepository;
import com.studymate.repository.TopicRepository;
import com.studymate.service.ai.PerformanceRecommendationAiService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class AnalyticsService {

    private final ProgressRepository progressRepository;
    private final SubjectRepository subjectRepository;
    private final TopicRepository topicRepository;
    private final QuizAttemptRepository quizAttemptRepository;
    private final ProgressService progressService;
    private final SubjectService subjectService;
    private final UserService userService;
    private final PerformanceRecommendationAiService recommendationAiService;

    public AnalyticsService(
            ProgressRepository progressRepository,
            SubjectRepository subjectRepository,
            TopicRepository topicRepository,
            QuizAttemptRepository quizAttemptRepository,
            ProgressService progressService,
            SubjectService subjectService,
            UserService userService,
            PerformanceRecommendationAiService recommendationAiService
    ) {
        this.progressRepository = progressRepository;
        this.subjectRepository = subjectRepository;
        this.topicRepository = topicRepository;
        this.quizAttemptRepository = quizAttemptRepository;
        this.progressService = progressService;
        this.subjectService = subjectService;
        this.userService = userService;
        this.recommendationAiService = recommendationAiService;
    }

    @Transactional
    public void logStudySession(Long userId, LogStudySessionRequest request) {
        User user = userService.getEntityById(userId);
        Subject subject = request.subjectId() != null
                ? subjectService.getOwnedSubject(userId, request.subjectId())
                : null;
        String desc = (request.description() != null && !request.description().isBlank())
                ? request.description().trim()
                : (subject != null ? "Focused study session: " + subject.getName() : "Focused study session");

        progressService.logActivity(
                user,
                subject,
                ActivityType.STUDY,
                desc,
                request.studyMinutes(),
                0,
                0,
                0,
                request.activityDate() != null ? request.activityDate() : LocalDate.now()
        );
    }

    @Transactional(readOnly = true)
    public AnalyticsOverviewResponse getOverview(Long userId, int days) {
        int windowDays = Math.max(7, Math.min(90, days));
        Long totalMinutes = progressRepository.sumStudyMinutesByUserId(userId);
        double totalLearningHours = round1((totalMinutes != null ? totalMinutes : 0L) / 60.0);

        long totalTopics = topicRepository.countByUserId(userId);
        long completedTopics = topicRepository.countByUserIdAndCompletedTrue(userId);
        long totalQuizzesTaken = quizAttemptRepository.countByUserId(userId);

        BigDecimal avgQuiz = quizAttemptRepository.findAveragePercentageByUserId(userId);
        double averageQuizScore = avgQuiz != null ? round1(avgQuiz.doubleValue()) : 0.0;

        int currentStreak = progressService.calculateCurrentStreak(userId);
        int longestStreak = progressService.calculateLongestStreak(userId);

        LocalDate today = LocalDate.now();
        LocalDate start = today.minusDays(windowDays - 1);
        List<Progress> logs = progressRepository.findByUserIdAndActivityDateBetweenOrderByActivityDateAsc(userId, start, today);

        Map<LocalDate, int[]> dailyBuckets = new LinkedHashMap<>();
        for (int i = 0; i < windowDays; i++) {
            dailyBuckets.put(start.plusDays(i), new int[]{0, 0, 0, 0});
        }
        Set<LocalDate> activeDaysInWindow = new HashSet<>();
        for (Progress p : logs) {
            int[] b = dailyBuckets.get(p.getActivityDate());
            if (b != null) {
                b[0] += p.getStudyMinutes();
                b[1] += p.getTasksCompleted();
                b[2] += p.getTopicsCompleted();
                b[3] += p.getQuizzesTaken();
                if (p.getStudyMinutes() > 0 || p.getTasksCompleted() > 0 || p.getTopicsCompleted() > 0 || p.getQuizzesTaken() > 0) {
                    activeDaysInWindow.add(p.getActivityDate());
                }
            }
        }

        int consistencyPercent = (int) Math.round((activeDaysInWindow.size() * 100.0) / windowDays);
        DateTimeFormatter fmt = DateTimeFormatter.ofPattern(windowDays <= 14 ? "EEE d" : "MMM d", Locale.ENGLISH);

        List<DailyActivityPoint> dailyActivity = dailyBuckets.entrySet().stream()
                .map(e -> new DailyActivityPoint(
                        e.getKey().format(fmt),
                        e.getKey(),
                        round1(e.getValue()[0] / 60.0),
                        e.getValue()[1],
                        e.getValue()[2],
                        e.getValue()[3]
                ))
                .toList();

        List<QuizAttempt> attempts = quizAttemptRepository.findByUserIdOrderByCompletedAtDesc(userId);
        Map<String, List<Double>> quizScoresBySubject = new HashMap<>();
        for (QuizAttempt a : attempts) {
            String key = a.getQuiz().getSubject() != null
                    ? "ID:" + a.getQuiz().getSubject().getId()
                    : "NAME:" + a.getQuiz().getSubjectName().toLowerCase();
            quizScoresBySubject.computeIfAbsent(key, k -> new ArrayList<>()).add(a.getPercentage().doubleValue());
        }

        List<SubjectAnalyticsItem> subjectPerformance = subjectRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(s -> {
                    int total = s.getTopics().size();
                    int done = (int) s.getTopics().stream().filter(t -> Boolean.TRUE.equals(t.getCompleted())).count();
                    double pct = total == 0 ? 0.0 : round1((done * 100.0) / total);
                    Long mins = progressRepository.sumStudyMinutesByUserIdAndSubjectId(userId, s.getId());
                    double loggedHours = round1((mins != null ? mins : 0L) / 60.0);
                    double targetHours = s.getTargetHours() != null ? s.getTargetHours().doubleValue() : 20.0;

                    List<Double> scores = quizScoresBySubject.getOrDefault("ID:" + s.getId(),
                            quizScoresBySubject.getOrDefault("NAME:" + s.getName().toLowerCase(), Collections.emptyList()));
                    double avgScore = scores.isEmpty() ? 0.0
                            : round1(scores.stream().mapToDouble(Double::doubleValue).average().orElse(0.0));

                    return new SubjectAnalyticsItem(
                            s.getId(), s.getName(), s.getColor(), loggedHours, targetHours, done, total, pct, avgScore
                    );
                })
                .toList();

        List<QuizAttempt> recentAttempts = new ArrayList<>(attempts);
        Collections.reverse(recentAttempts);
        if (recentAttempts.size() > 12) {
            recentAttempts = recentAttempts.subList(recentAttempts.size() - 12, recentAttempts.size());
        }
        List<QuizTrendPoint> quizTrend = new ArrayList<>();
        int idx = 1;
        for (QuizAttempt a : recentAttempts) {
            quizTrend.add(new QuizTrendPoint(
                    a.getId(),
                    "Q" + idx++,
                    a.getQuiz().getTopicName(),
                    a.getQuiz().getSubjectName(),
                    round1(a.getPercentage().doubleValue()),
                    a.getCompletedAt().atZone(ZoneOffset.UTC).toLocalDate()
            ));
        }

        return new AnalyticsOverviewResponse(
                totalLearningHours,
                completedTopics,
                totalTopics,
                totalQuizzesTaken,
                averageQuizScore,
                currentStreak,
                longestStreak,
                consistencyPercent,
                dailyActivity,
                subjectPerformance,
                quizTrend
        );
    }

    @Transactional(readOnly = true)
    public RecommendationResponse getAiRecommendations(Long userId) {
        AnalyticsOverviewResponse overview = getOverview(userId, 30);
        return recommendationAiService.generateRecommendations(overview);
    }

    private double round1(double value) {
        return Math.round(value * 10.0) / 10.0;
    }
}
