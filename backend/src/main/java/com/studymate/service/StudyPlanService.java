package com.studymate.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.studymate.dto.StudyPlanDtos.*;
import com.studymate.entity.ActivityType;
import com.studymate.entity.PlanStatus;
import com.studymate.entity.StudyPlan;
import com.studymate.entity.StudyTask;
import com.studymate.entity.User;
import com.studymate.exception.ResourceNotFoundException;
import com.studymate.repository.StudyPlanRepository;
import com.studymate.repository.StudyTaskRepository;
import com.studymate.service.ai.StudyPlanAiService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.util.Collections;
import java.util.List;

@Service
public class StudyPlanService {

    private final StudyPlanRepository studyPlanRepository;
    private final StudyTaskRepository studyTaskRepository;
    private final StudyPlanAiService studyPlanAiService;
    private final UserService userService;
    private final ProgressService progressService;
    private final ObjectMapper objectMapper;

    public StudyPlanService(
            StudyPlanRepository studyPlanRepository,
            StudyTaskRepository studyTaskRepository,
            StudyPlanAiService studyPlanAiService,
            UserService userService,
            ProgressService progressService,
            ObjectMapper objectMapper
    ) {
        this.studyPlanRepository = studyPlanRepository;
        this.studyTaskRepository = studyTaskRepository;
        this.studyPlanAiService = studyPlanAiService;
        this.userService = userService;
        this.progressService = progressService;
        this.objectMapper = objectMapper;
    }

    @Transactional
    public StudyPlanResponse generateAndSave(Long userId, GenerateStudyPlanRequest request) {
        User user = userService.getEntityById(userId);
        StudyPlanAiService.GeneratedStudyPlan generated = studyPlanAiService.generatePlan(request);

        StudyPlan plan = new StudyPlan();
        plan.setUser(user);
        plan.setTitle(generated.title());
        plan.setSubjectsSummary(request.subjects().trim());
        plan.setTopicsSummary(request.topics().trim());
        plan.setExamDate(request.examDate());
        plan.setDailyStudyHours(request.dailyStudyHours());
        plan.setDifficultyLevel(request.difficultyLevel());
        plan.setPreferredSessionMinutes(request.preferredSessionMinutes());
        plan.setOverview(generated.overview());
        plan.setBreakStrategy(generated.breakStrategy());
        plan.setPrioritiesJson(writeJson(generated.priorities()));
        plan.setStatus(PlanStatus.ACTIVE);

        LocalDate today = LocalDate.now();
        for (StudyPlanAiService.GeneratedTask t : generated.tasks()) {
            StudyTask task = new StudyTask();
            task.setStudyPlan(plan);
            task.setUser(user);
            task.setDayNumber(t.dayNumber());
            task.setScheduledDate(today.plusDays(Math.max(0, t.dayNumber() - 1)));
            task.setSubjectName(t.subjectName());
            task.setTitle(t.title());
            task.setDescription(t.description());
            task.setTaskType(t.taskType());
            task.setPriority(t.priority());
            task.setDurationMinutes(t.durationMinutes());
            task.setBreakMinutes(t.breakMinutes());
            task.setCompleted(false);
            plan.getTasks().add(task);
        }

        StudyPlan saved = studyPlanRepository.save(plan);
        progressService.logActivity(
                user,
                null,
                ActivityType.PLAN_CREATED,
                "Generated AI study plan: " + saved.getTitle(),
                0,
                0,
                0,
                0,
                today
        );
        return toResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<StudyPlanResponse> getAllPlans(Long userId) {
        return studyPlanRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public StudyPlanResponse getPlan(Long userId, Long planId) {
        return toResponse(getOwnedPlan(userId, planId));
    }

    @Transactional
    public StudyTaskResponse toggleTaskCompletion(Long userId, Long taskId, boolean completed) {
        StudyTask task = studyTaskRepository.findByIdAndUserId(taskId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Study task not found."));
        boolean wasCompleted = Boolean.TRUE.equals(task.getCompleted());
        task.setCompleted(completed);
        task.setCompletedAt(completed ? Instant.now() : null);
        StudyTask saved = studyTaskRepository.save(task);

        if (completed && !wasCompleted) {
            progressService.logActivity(
                    saved.getUser(),
                    null,
                    ActivityType.TASK_COMPLETED,
                    "Completed task: " + saved.getTitle(),
                    saved.getDurationMinutes(),
                    0,
                    1,
                    0,
                    LocalDate.now()
            );
        }

        StudyPlan plan = saved.getStudyPlan();
        boolean allDone = !plan.getTasks().isEmpty() && plan.getTasks().stream().allMatch(t -> Boolean.TRUE.equals(t.getCompleted()));
        if (allDone && plan.getStatus() == PlanStatus.ACTIVE) {
            plan.setStatus(PlanStatus.COMPLETED);
            studyPlanRepository.save(plan);
        }

        return toTaskResponse(saved);
    }

    @Transactional
    public StudyPlanResponse updatePlanStatus(Long userId, Long planId, PlanStatus status) {
        StudyPlan plan = getOwnedPlan(userId, planId);
        plan.setStatus(status);
        return toResponse(studyPlanRepository.save(plan));
    }

    @Transactional
    public void deletePlan(Long userId, Long planId) {
        StudyPlan plan = getOwnedPlan(userId, planId);
        studyPlanRepository.delete(plan);
    }

    private StudyPlan getOwnedPlan(Long userId, Long planId) {
        return studyPlanRepository.findByIdAndUserId(planId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Study plan not found."));
    }

    private StudyPlanResponse toResponse(StudyPlan plan) {
        List<StudyTaskResponse> taskResponses = plan.getTasks().stream()
                .map(this::toTaskResponse)
                .toList();
        int total = taskResponses.size();
        int completed = (int) taskResponses.stream().filter(t -> Boolean.TRUE.equals(t.completed())).count();
        double progressPercent = total == 0 ? 0.0 : Math.round((completed * 1000.0) / total) / 10.0;

        return new StudyPlanResponse(
                plan.getId(),
                plan.getTitle(),
                plan.getSubjectsSummary(),
                plan.getTopicsSummary(),
                plan.getExamDate(),
                plan.getDailyStudyHours(),
                plan.getDifficultyLevel(),
                plan.getPreferredSessionMinutes(),
                plan.getOverview(),
                plan.getBreakStrategy(),
                readPriorities(plan.getPrioritiesJson()),
                plan.getStatus(),
                total,
                completed,
                progressPercent,
                taskResponses,
                plan.getCreatedAt(),
                plan.getUpdatedAt()
        );
    }

    private StudyTaskResponse toTaskResponse(StudyTask t) {
        return new StudyTaskResponse(
                t.getId(),
                t.getDayNumber(),
                t.getScheduledDate(),
                t.getSubjectName(),
                t.getTitle(),
                t.getDescription(),
                t.getTaskType(),
                t.getPriority(),
                t.getDurationMinutes(),
                t.getBreakMinutes(),
                t.getCompleted(),
                t.getCompletedAt()
        );
    }

    private String writeJson(Object value) {
        try {
            return objectMapper.writeValueAsString(value);
        } catch (Exception ex) {
            return "[]";
        }
    }

    private List<StudyPriorityItem> readPriorities(String json) {
        if (json == null || json.isBlank()) {
            return Collections.emptyList();
        }
        try {
            return objectMapper.readValue(json, new TypeReference<List<StudyPriorityItem>>() {});
        } catch (Exception ex) {
            return Collections.emptyList();
        }
    }
}
