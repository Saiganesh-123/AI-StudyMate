package com.studymate.controller;

import com.studymate.dto.ApiMessage;
import com.studymate.dto.StudyPlanDtos.*;
import com.studymate.security.UserPrincipal;
import com.studymate.service.StudyPlanService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/study-plans")
public class StudyPlanController {

    private final StudyPlanService studyPlanService;

    public StudyPlanController(StudyPlanService studyPlanService) {
        this.studyPlanService = studyPlanService;
    }

    @GetMapping
    public ResponseEntity<List<StudyPlanResponse>> list(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(studyPlanService.getAllPlans(principal.getId()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<StudyPlanResponse> getOne(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(studyPlanService.getPlan(principal.getId(), id));
    }

    @PostMapping("/generate")
    public ResponseEntity<StudyPlanResponse> generate(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody GenerateStudyPlanRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(studyPlanService.generateAndSave(principal.getId(), request));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<StudyPlanResponse> updateStatus(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @Valid @RequestBody UpdatePlanStatusRequest request
    ) {
        return ResponseEntity.ok(studyPlanService.updatePlanStatus(principal.getId(), id, request.status()));
    }

    @PatchMapping("/tasks/{taskId}")
    public ResponseEntity<StudyTaskResponse> toggleTask(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long taskId,
            @Valid @RequestBody UpdateTaskStatusRequest request
    ) {
        return ResponseEntity.ok(studyPlanService.toggleTaskCompletion(principal.getId(), taskId, request.completed()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiMessage> delete(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id
    ) {
        studyPlanService.deletePlan(principal.getId(), id);
        return ResponseEntity.ok(ApiMessage.of("Study plan deleted successfully."));
    }
}
