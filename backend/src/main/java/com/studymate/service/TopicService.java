package com.studymate.service;

import com.studymate.dto.SubjectDtos.TopicRequest;
import com.studymate.dto.SubjectDtos.TopicResponse;
import com.studymate.entity.ActivityType;
import com.studymate.entity.Subject;
import com.studymate.entity.Topic;
import com.studymate.entity.User;
import com.studymate.exception.ResourceNotFoundException;
import com.studymate.repository.TopicRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

@Service
public class TopicService {

    private final TopicRepository topicRepository;
    private final SubjectService subjectService;
    private final UserService userService;
    private final ProgressService progressService;

    public TopicService(
            TopicRepository topicRepository,
            SubjectService subjectService,
            UserService userService,
            ProgressService progressService
    ) {
        this.topicRepository = topicRepository;
        this.subjectService = subjectService;
        this.userService = userService;
        this.progressService = progressService;
    }

    @Transactional(readOnly = true)
    public List<TopicResponse> getTopicsBySubject(Long userId, Long subjectId) {
        Subject subject = subjectService.getOwnedSubject(userId, subjectId);
        return topicRepository.findBySubjectIdAndUserIdOrderByCreatedAtAsc(subjectId, userId).stream()
                .map(t -> SubjectService.toTopicResponse(t, subject))
                .toList();
    }

    @Transactional
    public TopicResponse createTopic(Long userId, Long subjectId, TopicRequest request) {
        Subject subject = subjectService.getOwnedSubject(userId, subjectId);
        User user = userService.getEntityById(userId);
        Topic topic = new Topic();
        topic.setSubject(subject);
        topic.setUser(user);
        applyFields(topic, request);
        topic.setCompleted(false);
        return SubjectService.toTopicResponse(topicRepository.save(topic), subject);
    }

    @Transactional
    public TopicResponse updateTopic(Long userId, Long topicId, TopicRequest request) {
        Topic topic = getOwnedTopic(userId, topicId);
        applyFields(topic, request);
        return SubjectService.toTopicResponse(topicRepository.save(topic), topic.getSubject());
    }

    @Transactional
    public TopicResponse toggleTopicCompletion(Long userId, Long topicId, boolean completed) {
        Topic topic = getOwnedTopic(userId, topicId);
        boolean wasCompleted = Boolean.TRUE.equals(topic.getCompleted());
        topic.setCompleted(completed);
        topic.setCompletedAt(completed ? Instant.now() : null);
        Topic saved = topicRepository.save(topic);

        if (completed && !wasCompleted) {
            int mins = saved.getEstimatedHours() != null
                    ? Math.max(15, saved.getEstimatedHours().multiply(BigDecimal.valueOf(60)).intValue())
                    : 60;
            progressService.logActivity(
                    saved.getUser(),
                    saved.getSubject(),
                    ActivityType.TOPIC_COMPLETED,
                    "Completed topic: " + saved.getTitle(),
                    mins,
                    1,
                    0,
                    0,
                    LocalDate.now()
            );
        }
        return SubjectService.toTopicResponse(saved, saved.getSubject());
    }

    @Transactional
    public void deleteTopic(Long userId, Long topicId) {
        Topic topic = getOwnedTopic(userId, topicId);
        topicRepository.delete(topic);
    }

    private Topic getOwnedTopic(Long userId, Long topicId) {
        return topicRepository.findByIdAndUserId(topicId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Topic not found."));
    }

    private void applyFields(Topic topic, TopicRequest request) {
        topic.setTitle(request.title().trim());
        topic.setNotes(request.notes() != null && !request.notes().isBlank() ? request.notes().trim() : null);
        topic.setDifficulty(request.difficulty());
        topic.setEstimatedHours(request.estimatedHours() != null ? request.estimatedHours() : BigDecimal.valueOf(2.0));
        topic.setDueDate(request.dueDate());
    }
}
