package com.studymate.service;

import com.studymate.dto.SubjectDtos.*;
import com.studymate.entity.Subject;
import com.studymate.entity.Topic;
import com.studymate.entity.User;
import com.studymate.exception.ConflictException;
import com.studymate.exception.ResourceNotFoundException;
import com.studymate.repository.ProgressRepository;
import com.studymate.repository.QuizRepository;
import com.studymate.repository.SubjectRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class SubjectService {

    private final SubjectRepository subjectRepository;
    private final ProgressRepository progressRepository;
    private final QuizRepository quizRepository;
    private final UserService userService;

    public SubjectService(
            SubjectRepository subjectRepository,
            ProgressRepository progressRepository,
            QuizRepository quizRepository,
            UserService userService
    ) {
        this.subjectRepository = subjectRepository;
        this.progressRepository = progressRepository;
        this.quizRepository = quizRepository;
        this.userService = userService;
    }

    @Transactional(readOnly = true)
    public List<SubjectResponse> getAllSubjects(Long userId) {
        return subjectRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(s -> toSubjectResponse(s, userId))
                .toList();
    }

    @Transactional(readOnly = true)
    public SubjectResponse getSubject(Long userId, Long subjectId) {
        Subject subject = getOwnedSubject(userId, subjectId);
        return toSubjectResponse(subject, userId);
    }

    @Transactional
    public SubjectResponse createSubject(Long userId, SubjectRequest request) {
        String name = request.name().trim();
        if (subjectRepository.existsByUserIdAndNameIgnoreCase(userId, name)) {
            throw new ConflictException("A subject named '" + name + "' already exists.");
        }
        User user = userService.getEntityById(userId);
        Subject subject = new Subject();
        subject.setUser(user);
        applyFields(subject, request);
        return toSubjectResponse(subjectRepository.save(subject), userId);
    }

    @Transactional
    public SubjectResponse updateSubject(Long userId, Long subjectId, SubjectRequest request) {
        Subject subject = getOwnedSubject(userId, subjectId);
        String name = request.name().trim();
        if (subjectRepository.existsByUserIdAndNameIgnoreCaseAndIdNot(userId, name, subjectId)) {
            throw new ConflictException("Another subject named '" + name + "' already exists.");
        }
        applyFields(subject, request);
        return toSubjectResponse(subjectRepository.save(subject), userId);
    }

    @Transactional
    public void deleteSubject(Long userId, Long subjectId) {
        Subject subject = getOwnedSubject(userId, subjectId);
        // Preserve historical progress logs and quizzes while cleanly clearing FK references
        progressRepository.clearSubjectReference(userId, subjectId);
        quizRepository.clearSubjectReference(userId, subjectId);
        subjectRepository.delete(subject);
    }

    public Subject getOwnedSubject(Long userId, Long subjectId) {
        return subjectRepository.findByIdAndUserId(subjectId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Subject not found."));
    }

    private void applyFields(Subject subject, SubjectRequest request) {
        subject.setName(request.name().trim());
        subject.setCode(request.code() != null && !request.code().isBlank() ? request.code().trim().toUpperCase() : null);
        subject.setDescription(request.description() != null && !request.description().isBlank() ? request.description().trim() : null);
        subject.setColor(request.color() != null && !request.color().isBlank() ? request.color().trim() : "#4F46E5");
        subject.setTargetDate(request.targetDate());
        subject.setTargetHours(request.targetHours() != null ? request.targetHours() : BigDecimal.valueOf(20.0));
    }

    public SubjectResponse toSubjectResponse(Subject subject, Long userId) {
        List<Topic> topics = subject.getTopics();
        int totalTopics = topics.size();
        int completedTopics = (int) topics.stream().filter(t -> Boolean.TRUE.equals(t.getCompleted())).count();
        double progressPercent = totalTopics == 0 ? 0.0 : Math.round((completedTopics * 1000.0) / totalTopics) / 10.0;
        long minutes = progressRepository.sumStudyMinutesByUserIdAndSubjectId(userId, subject.getId());
        double loggedHours = Math.round((minutes / 60.0) * 10.0) / 10.0;

        List<TopicResponse> topicResponses = topics.stream()
                .map(t -> toTopicResponse(t, subject))
                .toList();

        return new SubjectResponse(
                subject.getId(),
                subject.getName(),
                subject.getCode(),
                subject.getDescription(),
                subject.getColor(),
                subject.getTargetDate(),
                subject.getTargetHours(),
                totalTopics,
                completedTopics,
                progressPercent,
                loggedHours,
                topicResponses,
                subject.getCreatedAt(),
                subject.getUpdatedAt()
        );
    }

    public static TopicResponse toTopicResponse(Topic t, Subject subject) {
        return new TopicResponse(
                t.getId(),
                subject.getId(),
                subject.getName(),
                t.getTitle(),
                t.getNotes(),
                t.getDifficulty(),
                t.getEstimatedHours(),
                t.getCompleted(),
                t.getCompletedAt(),
                t.getDueDate(),
                t.getCreatedAt(),
                t.getUpdatedAt()
        );
    }
}
