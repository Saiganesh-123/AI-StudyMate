package com.studymate.entity;

import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "study_plans", indexes = @Index(name = "idx_study_plans_user", columnList = "user_id"))
public class StudyPlan extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "title", nullable = false, length = 180)
    private String title;

    @Column(name = "subjects_summary", nullable = false, length = 500)
    private String subjectsSummary;

    @Column(name = "topics_summary", columnDefinition = "TEXT")
    private String topicsSummary;

    @Column(name = "exam_date", nullable = false)
    private LocalDate examDate;

    @Column(name = "daily_study_hours", nullable = false, precision = 4, scale = 1)
    private BigDecimal dailyStudyHours;

    @Enumerated(EnumType.STRING)
    @Column(name = "difficulty_level", nullable = false, length = 20)
    private DifficultyLevel difficultyLevel = DifficultyLevel.MEDIUM;

    @Column(name = "preferred_session_minutes", nullable = false)
    private Integer preferredSessionMinutes = 45;

    @Column(name = "overview", columnDefinition = "TEXT")
    private String overview;

    @Column(name = "break_strategy", length = 500)
    private String breakStrategy;

    @Column(name = "priorities_json", columnDefinition = "TEXT")
    private String prioritiesJson;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    private PlanStatus status = PlanStatus.ACTIVE;

    @OneToMany(mappedBy = "studyPlan", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("dayNumber ASC, id ASC")
    private List<StudyTask> tasks = new ArrayList<>();

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getSubjectsSummary() {
        return subjectsSummary;
    }

    public void setSubjectsSummary(String subjectsSummary) {
        this.subjectsSummary = subjectsSummary;
    }

    public String getTopicsSummary() {
        return topicsSummary;
    }

    public void setTopicsSummary(String topicsSummary) {
        this.topicsSummary = topicsSummary;
    }

    public LocalDate getExamDate() {
        return examDate;
    }

    public void setExamDate(LocalDate examDate) {
        this.examDate = examDate;
    }

    public BigDecimal getDailyStudyHours() {
        return dailyStudyHours;
    }

    public void setDailyStudyHours(BigDecimal dailyStudyHours) {
        this.dailyStudyHours = dailyStudyHours;
    }

    public DifficultyLevel getDifficultyLevel() {
        return difficultyLevel;
    }

    public void setDifficultyLevel(DifficultyLevel difficultyLevel) {
        this.difficultyLevel = difficultyLevel;
    }

    public Integer getPreferredSessionMinutes() {
        return preferredSessionMinutes;
    }

    public void setPreferredSessionMinutes(Integer preferredSessionMinutes) {
        this.preferredSessionMinutes = preferredSessionMinutes;
    }

    public String getOverview() {
        return overview;
    }

    public void setOverview(String overview) {
        this.overview = overview;
    }

    public String getBreakStrategy() {
        return breakStrategy;
    }

    public void setBreakStrategy(String breakStrategy) {
        this.breakStrategy = breakStrategy;
    }

    public String getPrioritiesJson() {
        return prioritiesJson;
    }

    public void setPrioritiesJson(String prioritiesJson) {
        this.prioritiesJson = prioritiesJson;
    }

    public PlanStatus getStatus() {
        return status;
    }

    public void setStatus(PlanStatus status) {
        this.status = status;
    }

    public List<StudyTask> getTasks() {
        return tasks;
    }
}
