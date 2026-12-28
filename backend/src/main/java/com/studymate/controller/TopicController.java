package com.studymate.controller;

import com.studymate.dto.ApiMessage;
import com.studymate.dto.SubjectDtos.TopicRequest;
import com.studymate.dto.SubjectDtos.TopicResponse;
import com.studymate.dto.SubjectDtos.TopicToggleRequest;
import com.studymate.security.UserPrincipal;
import com.studymate.service.TopicService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class TopicController {

    private final TopicService topicService;

    public TopicController(TopicService topicService) {
        this.topicService = topicService;
    }

    @GetMapping("/subjects/{subjectId}/topics")
    public ResponseEntity<List<TopicResponse>> listBySubject(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long subjectId
    ) {
        return ResponseEntity.ok(topicService.getTopicsBySubject(principal.getId(), subjectId));
    }

    @PostMapping("/subjects/{subjectId}/topics")
    public ResponseEntity<TopicResponse> create(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long subjectId,
            @Valid @RequestBody TopicRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(topicService.createTopic(principal.getId(), subjectId, request));
    }

    @PutMapping("/topics/{topicId}")
    public ResponseEntity<TopicResponse> update(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long topicId,
            @Valid @RequestBody TopicRequest request
    ) {
        return ResponseEntity.ok(topicService.updateTopic(principal.getId(), topicId, request));
    }

    @PatchMapping("/topics/{topicId}/complete")
    public ResponseEntity<TopicResponse> toggleComplete(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long topicId,
            @Valid @RequestBody TopicToggleRequest request
    ) {
        return ResponseEntity.ok(topicService.toggleTopicCompletion(principal.getId(), topicId, request.completed()));
    }

    @DeleteMapping("/topics/{topicId}")
    public ResponseEntity<ApiMessage> delete(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long topicId
    ) {
        topicService.deleteTopic(principal.getId(), topicId);
        return ResponseEntity.ok(ApiMessage.of("Topic deleted successfully."));
    }
}
