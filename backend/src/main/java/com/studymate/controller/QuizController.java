package com.studymate.controller;

import com.studymate.dto.ApiMessage;
import com.studymate.dto.QuizDtos.*;
import com.studymate.security.UserPrincipal;
import com.studymate.service.QuizService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/quizzes")
public class QuizController {

    private final QuizService quizService;

    public QuizController(QuizService quizService) {
        this.quizService = quizService;
    }

    @PostMapping("/generate")
    public ResponseEntity<QuizDetailResponse> generate(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody GenerateQuizRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(quizService.generateQuiz(principal.getId(), request));
    }

    @GetMapping
    public ResponseEntity<List<QuizSummaryResponse>> list(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(quizService.listQuizzes(principal.getId()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<QuizDetailResponse> getOne(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id
    ) {
        return ResponseEntity.ok(quizService.getQuiz(principal.getId(), id));
    }

    @PostMapping("/{id}/submit")
    public ResponseEntity<QuizAttemptResponse> submit(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @Valid @RequestBody SubmitQuizRequest request
    ) {
        return ResponseEntity.ok(quizService.submitQuiz(principal.getId(), id, request));
    }

    @GetMapping("/attempts")
    public ResponseEntity<List<QuizAttemptHistoryItem>> history(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(quizService.getAttemptHistory(principal.getId()));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiMessage> delete(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id
    ) {
        quizService.deleteQuiz(principal.getId(), id);
        return ResponseEntity.ok(ApiMessage.of("Quiz deleted successfully."));
    }
}
