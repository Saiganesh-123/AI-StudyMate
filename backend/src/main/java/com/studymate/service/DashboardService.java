package com.studymate.service;

import com.studymate.dto.DashboardDtos.*;
import com.studymate.entity.Progress;
import com.studymate.entity.StudyTask;
import com.studymate.entity.Subject;
import com.studymate.entity.Topic;
import com.studymate.entity.User;
import com.studymate.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.format.TextStyle;
import java.util.*;

@Service
public class DashboardService {

    private final UserService userService;
    private final SubjectRepository subjectRepository;
    private final TopicRepository topicRepository;
    private final StudyTaskRepository studyTaskRepository;
    private final QuizAttemptRepository quizAttemptRepository;
    private final ProgressRepository progressRepository;
    private final ProgressService progressService;

    public DashboardService(
            UserService userService,
            SubjectRepository subjectRepository,
            TopicRepository topicRepository,
            StudyTaskRepository studyTaskRepository,
            QuizAttemptRepository quizAttemptRepository,
            ProgressRepository progressRepository,
            ProgressService progressService
    ) {
        this.userService = userService;
        this.subjectRepository = subjectRepository;
        this.topicRepository = topicRepository;
        this.studyTaskRepository = studyTaskRepository;
        this.quizAttemptRepository = quizAttemptRepository;
        this.progressRepository = progressRepository;
        this.progressService = progressService;
    }

    @Transactional(readOnly = true)
    public DashboardSummaryResponse getSummary(Long userId) {
        User user = userService.getEntityById(userId);
        long totalSubjects = subjectRepository.countByUserId(userId);
        long totalTopics = topicRepository.countByUserId(userId);
        long completedTopics = topicRepository.countByUserIdAndCompletedTrue(userId);
        long pendingTopics = topicRepository.countByUserIdAndCompletedFalse(userId);
        long pendingStudyTasks = studyTaskRepository.countByUserIdAndCompletedFalse(userId);
        long pendingTasks = pendingTopics + pendingStudyTasks;

        Long totalMinutes = progressRepository.sumStudyMinutesByUserId(userId);
        double totalStudyHours = round1((totalMinutes != null ? totalMinutes : 0L) / 60.0);

        BigDecimal avgQuiz = quizAttemptRepository.findAveragePercentageByUserId(userId);
        double averageQuizScore = avgQuiz != null ? round1(avgQuiz.doubleValue()) : 0.0;

        int streakDays = progressService.calculateCurrentStreak(userId);

        LocalDate today = LocalDate.now();
        List<DeadlineItem> deadlines = new ArrayList<>();

        List<Topic> dueTopics = topicRepository
                .findByUserIdAndCompletedFalseAndDueDateNotNullAndDueDateGreaterThanEqualOrderByDueDateAsc(userId, today);
        for (Topic t : dueTopics) {
            deadlines.add(new DeadlineItem(
                    "TOPIC",
                    t.getId(),
                    t.getTitle(),
                    t.getSubject().getName(),
                    t.getDueDate(),
                    t.getDifficulty().name()
            ));
        }

        List<StudyTask> dueTasks = studyTaskRepository
                .findByUserIdAndCompletedFalseAndScheduledDateGreaterThanEqualOrderByScheduledDateAsc(userId, today);
        for (StudyTask st : dueTasks) {
            deadlines.add(new DeadlineItem(
                    "TASK",
                    st.getId(),
                    st.getTitle(),
                    st.getSubjectName(),
                    st.getScheduledDate(),
                    st.getPriority().name()
            ));
        }

        deadlines.sort(Comparator.comparing(DeadlineItem::dueDate));
        if (deadlines.size() > 6) {
            deadlines = deadlines.subList(0, 6);
        }

        LocalDate weekStart = today.minusDays(6);
        List<Progress> weekProgress = progressRepository
                .findByUserIdAndActivityDateBetweenOrderByActivityDateAsc(userId, weekStart, today);
        Map<LocalDate, int[]> dailyMap = new LinkedHashMap<>();
        for (int i = 0; i < 7; i++) {
            dailyMap.put(weekStart.plusDays(i), new int[]{0, 0, 0});
        }
        for (Progress p : weekProgress) {
            int[] bucket = dailyMap.get(p.getActivityDate());
            if (bucket != null) {
                bucket[0] += p.getStudyMinutes();
                bucket[1] += p.getTasksCompleted();
                bucket[2] += p.getTopicsCompleted();
            }
        }
        List<WeeklyPoint> weeklyProductivity = dailyMap.entrySet().stream()
                .map(entry -> new WeeklyPoint(
                        entry.getKey().getDayOfWeek().getDisplayName(TextStyle.SHORT, Locale.ENGLISH),
                        entry.getKey(),
                        round1(entry.getValue()[0] / 60.0),
                        entry.getValue()[1],
                        entry.getValue()[2]
                ))
                .toList();

        List<Subject> subjects = subjectRepository.findByUserIdOrderByCreatedAtDesc(userId);
        List<SubjectProgressItem> subjectProgress = subjects.stream()
                .map(s -> {
                    int total = s.getTopics().size();
                    int completed = (int) s.getTopics().stream().filter(t -> Boolean.TRUE.equals(t.getCompleted())).count();
                    double pct = total == 0 ? 0.0 : round1((completed * 100.0) / total);
                    return new SubjectProgressItem(s.getId(), s.getName(), s.getColor(), total, completed, pct);
                })
                .toList();

        List<ActivityItem> recentActivities = progressRepository.findTop10ByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(p -> new ActivityItem(
                        p.getId(),
                        p.getActivityType().name(),
                        p.getDescription(),
                        p.getSubject() != null ? p.getSubject().getName() : null,
                        p.getStudyMinutes(),
                        p.getActivityDate(),
                        p.getCreatedAt()
                ))
                .toList();

        return new DashboardSummaryResponse(
                user.getFullName(),
                totalSubjects,
                totalStudyHours,
                completedTopics,
                totalTopics,
                pendingTasks,
                averageQuizScore,
                streakDays,
                deadlines,
                weeklyProductivity,
                subjectProgress,
                recentActivities
        );
    }

    private double round1(double value) {
        return Math.round(value * 10.0) / 10.0;
    }
}
