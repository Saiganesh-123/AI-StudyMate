package com.studymate.controller;

import com.studymate.dto.AnalyticsDtos.AnalyticsOverviewResponse;
import com.studymate.dto.AnalyticsDtos.LogStudySessionRequest;
import com.studymate.dto.AnalyticsDtos.RecommendationResponse;
import com.studymate.dto.ApiMessage;
import com.studymate.security.UserPrincipal;
import com.studymate.service.AnalyticsService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/analytics")
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    public AnalyticsController(AnalyticsService analyticsService) {
        this.analyticsService = analyticsService;
    }

    @GetMapping("/overview")
    public ResponseEntity<AnalyticsOverviewResponse> overview(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(defaultValue = "14") int days
    ) {
        return ResponseEntity.ok(analyticsService.getOverview(principal.getId(), days));
    }

    @PostMapping("/sessions")
    public ResponseEntity<ApiMessage> logSession(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody LogStudySessionRequest request
    ) {
        analyticsService.logStudySession(principal.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiMessage.of("Study session logged successfully."));
    }

    @PostMapping("/recommendations")
    public ResponseEntity<RecommendationResponse> recommendations(@AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(analyticsService.getAiRecommendations(principal.getId()));
    }
}
