package com.studymate.controller;

import com.studymate.dto.ApiMessage;
import com.studymate.dto.SubjectDtos.SubjectRequest;
import com.studymate.dto.SubjectDtos.SubjectResponse;
import com.studymate.security.UserPrincipal;
import com.studymate.service.SubjectService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/subjects")
public class SubjectController {

    private final SubjectService subjectService;

    public SubjectController(SubjectService subjectService) {
        this.subjectService = subjectService;
    }

    @GetMapping
    public ResponseEntity<List<SubjectResponse>> list(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(subjectService.getAllSubjects(principal.getId()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<SubjectResponse> getOne(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(subjectService.getSubject(principal.getId(), id));
    }

    @PostMapping
    public ResponseEntity<SubjectResponse> create(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody SubjectRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED).body(subjectService.createSubject(principal.getId(), request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<SubjectResponse> update(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @Valid @RequestBody SubjectRequest request
    ) {
        return ResponseEntity.ok(subjectService.updateSubject(principal.getId(), id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiMessage> delete(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id
    ) {
        subjectService.deleteSubject(principal.getId(), id);
        return ResponseEntity.ok(ApiMessage.of("Subject deleted successfully."));
    }
}
