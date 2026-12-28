package com.studymate.entity;

import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "subjects",
        uniqueConstraints = @UniqueConstraint(name = "uk_subjects_user_name", columnNames = {"user_id", "name"}),
        indexes = @Index(name = "idx_subjects_user", columnList = "user_id"))
public class Subject extends BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "name", nullable = false, length = 120)
    private String name;

    @Column(name = "code", length = 40)
    private String code;

    @Column(name = "description", length = 500)
    private String description;

    @Column(name = "color", nullable = false, length = 20)
    private String color = "#4F46E5";

    @Column(name = "target_date")
    private LocalDate targetDate;

    @Column(name = "target_hours", nullable = false, precision = 5, scale = 1)
    private BigDecimal targetHours = BigDecimal.valueOf(20.0);

    @OneToMany(mappedBy = "subject", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("createdAt ASC")
    private List<Topic> topics = new ArrayList<>();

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

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getCode() {
        return code;
    }

    public void setCode(String code) {
        this.code = code;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getColor() {
        return color;
    }

    public void setColor(String color) {
        this.color = color;
    }

    public LocalDate getTargetDate() {
        return targetDate;
    }

    public void setTargetDate(LocalDate targetDate) {
        this.targetDate = targetDate;
    }

    public BigDecimal getTargetHours() {
        return targetHours;
    }

    public void setTargetHours(BigDecimal targetHours) {
        this.targetHours = targetHours;
    }

    public List<Topic> getTopics() {
        return topics;
    }
}
