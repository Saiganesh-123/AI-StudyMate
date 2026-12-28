package com.studymate.service.ai;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.studymate.dto.AnalyticsDtos.AnalyticsOverviewResponse;
import com.studymate.dto.AnalyticsDtos.RecommendationResponse;
import com.studymate.exception.AiServiceException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class PerformanceRecommendationAiService {

    private final LlmClient llmClient;
    private final ObjectMapper objectMapper;

    public PerformanceRecommendationAiService(LlmClient llmClient, ObjectMapper objectMapper) {
        this.llmClient = llmClient;
        this.objectMapper = objectMapper;
    }

    public RecommendationResponse generateRecommendations(AnalyticsOverviewResponse analytics) {
        String systemPrompt = """
                You are an academic performance advisor analyzing real student learning metrics.
                Give concise, honest, actionable, motivating recommendations grounded strictly in the provided data.
                Respond strictly with valid JSON matching this schema:
                {
                  "summary": "2-sentence overview of current momentum",
                  "strengths": ["strength 1", "strength 2"],
                  "focusAreas": ["focus area 1", "focus area 2"],
                  "actionSteps": ["concrete action 1", "concrete action 2", "concrete action 3"]
                }
                """;

        StringBuilder subjectLines = new StringBuilder();
        analytics.subjectPerformance().forEach(s -> subjectLines.append(String.format(
                "- %s: %.1f / %.1f hrs, %d/%d topics (%.0f%%), avg quiz %.0f%%\n",
                s.name(), s.loggedHours(), s.targetHours(), s.completedTopics(), s.totalTopics(),
                s.progressPercent(), s.averageQuizScore()
        )));

        String userPrompt = String.format("""
                Student Learning Snapshot:
                - Total learning hours: %.1f
                - Topics completed: %d / %d
                - Quizzes taken: %d (average score: %.1f%%)
                - Current streak: %d days (longest: %d days)
                - Weekly consistency: %d%%
                Subjects:
                %s
                """,
                analytics.totalLearningHours(),
                analytics.completedTopics(),
                analytics.totalTopics(),
                analytics.totalQuizzesTaken(),
                analytics.averageQuizScore(),
                analytics.currentStreakDays(),
                analytics.longestStreakDays(),
                analytics.consistencyPercent(),
                subjectLines.isEmpty() ? "No subjects added yet." : subjectLines.toString()
        );

        String raw = llmClient.generate(systemPrompt, userPrompt, true);
        String json = JsonExtractor.extractJsonObject(raw);
        try {
            JsonNode root = objectMapper.readTree(json);
            return new RecommendationResponse(
                    root.path("summary").asText("Keep building consistent study habits."),
                    readStringList(root.path("strengths")),
                    readStringList(root.path("focusAreas")),
                    readStringList(root.path("actionSteps"))
            );
        } catch (Exception ex) {
            throw new AiServiceException("Could not parse AI performance recommendations.", HttpStatus.BAD_GATEWAY, ex);
        }
    }

    private List<String> readStringList(JsonNode node) {
        List<String> list = new ArrayList<>();
        if (node.isArray()) {
            for (JsonNode item : node) {
                String text = item.asText("").trim();
                if (!text.isEmpty()) {
                    list.add(text);
                }
            }
        }
        return list;
    }
}
