package com.studymate.entity;

import jakarta.persistence.*;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "users", indexes = {
        @Index(name = "idx_users_email", columnList = "email", unique = true)
})
public class User extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "full_name", nullable = false, length = 120)
    private String fullName;

    @Column(name = "email", nullable = false, unique = true, length = 160)
    private String email;

    @Column(name = "password_hash", nullable = false, length = 255)
    private String passwordHash;

    @Column(name = "role", nullable = false, length = 30)
    private String role = "ROLE_STUDENT";

    @Column(name = "avatar_url", length = 500)
    private String avatarUrl;

    @Column(name = "institution", length = 160)
    private String institution;

    @Column(name = "major", length = 120)
    private String major;

    @Column(name = "academic_year", length = 50)
    private String academicYear;

    @Column(name = "bio", length = 500)
    private String bio;

    @Column(name = "daily_study_goal_hours", nullable = false, precision = 4, scale = 1)
    private BigDecimal dailyStudyGoalHours = BigDecimal.valueOf(3.0);

    @Column(name = "preferred_study_time", nullable = false, length = 40)
    private String preferredStudyTime = "MORNING";

    @Column(name = "preferred_session_minutes", nullable = false)
    private Integer preferredSessionMinutes = 45;

    @Column(name = "preferred_break_minutes", nullable = false)
    private Integer preferredBreakMinutes = 10;

    @Column(name = "learning_style", nullable = false, length = 40)
    private String learningStyle = "BALANCED";

    @Column(name = "email_notifications", nullable = false)
    private Boolean emailNotifications = true;

    @Column(name = "study_reminders", nullable = false)
    private Boolean studyReminders = true;

    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Subject> subjects = new ArrayList<>();

    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<StudyPlan> studyPlans = new ArrayList<>();

    @OneToMany(mappedBy = "user", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Quiz> quizzes = new ArrayList<>();

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getFullName() {
        return fullName;
    }

    public void setFullName(String fullName) {
        this.fullName = fullName;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPasswordHash() {
        return passwordHash;
    }

    public void setPasswordHash(String passwordHash) {
        this.passwordHash = passwordHash;
    }

    public String getRole() {
        return role;
    }

    public void setRole(String role) {
        this.role = role;
    }

    public String getAvatarUrl() {
        return avatarUrl;
    }

    public void setAvatarUrl(String avatarUrl) {
        this.avatarUrl = avatarUrl;
    }

    public String getInstitution() {
        return institution;
    }

    public void setInstitution(String institution) {
        this.institution = institution;
    }

    public String getMajor() {
        return major;
    }

    public void setMajor(String major) {
        this.major = major;
    }

    public String getAcademicYear() {
        return academicYear;
    }

    public void setAcademicYear(String academicYear) {
        this.academicYear = academicYear;
    }

    public String getBio() {
        return bio;
    }

    public void setBio(String bio) {
        this.bio = bio;
    }

    public BigDecimal getDailyStudyGoalHours() {
        return dailyStudyGoalHours;
    }

    public void setDailyStudyGoalHours(BigDecimal dailyStudyGoalHours) {
        this.dailyStudyGoalHours = dailyStudyGoalHours;
    }

    public String getPreferredStudyTime() {
        return preferredStudyTime;
    }

    public void setPreferredStudyTime(String preferredStudyTime) {
        this.preferredStudyTime = preferredStudyTime;
    }

    public Integer getPreferredSessionMinutes() {
        return preferredSessionMinutes;
    }

    public void setPreferredSessionMinutes(Integer preferredSessionMinutes) {
        this.preferredSessionMinutes = preferredSessionMinutes;
    }

    public Integer getPreferredBreakMinutes() {
        return preferredBreakMinutes;
    }

    public void setPreferredBreakMinutes(Integer preferredBreakMinutes) {
        this.preferredBreakMinutes = preferredBreakMinutes;
    }

    public String getLearningStyle() {
        return learningStyle;
    }

    public void setLearningStyle(String learningStyle) {
        this.learningStyle = learningStyle;
    }

    public Boolean getEmailNotifications() {
        return emailNotifications;
    }

    public void setEmailNotifications(Boolean emailNotifications) {
        this.emailNotifications = emailNotifications;
    }

    public Boolean getStudyReminders() {
        return studyReminders;
    }

    public void setStudyReminders(Boolean studyReminders) {
        this.studyReminders = studyReminders;
    }

    public List<Subject> getSubjects() {
        return subjects;
    }

    public List<StudyPlan> getStudyPlans() {
        return studyPlans;
    }

    public List<Quiz> getQuizzes() {
        return quizzes;
    }
}
