package com.studymate.service.ai;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.studymate.dto.QuizDtos.GenerateQuizRequest;
import com.studymate.exception.AiServiceException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class QuizGenerationAiService {

    public record GeneratedQuestion(
            String questionText,
            List<String> options,
            int correctOptionIndex,
            String explanation
    ) {}

    private final LlmClient llmClient;
    private final ObjectMapper objectMapper;

    public QuizGenerationAiService(LlmClient llmClient, ObjectMapper objectMapper) {
        this.llmClient = llmClient;
        this.objectMapper = objectMapper;
    }

    public List<GeneratedQuestion> generateQuiz(GenerateQuizRequest request) {
        String systemPrompt = """
                You are an expert university examiner creating accurate multiple-choice assessment questions.
                Each question must have EXACTLY 4 distinct, plausible options, a single unambiguously correct answer,
                and a concise, educational explanation describing why the correct answer is right.
                Respond strictly with valid JSON matching this schema (no markdown, no extra commentary):
                {
                  "questions": [
                    {
                      "question": "Question text?",
                      "options": ["Option A", "Option B", "Option C", "Option D"],
                      "correctOptionIndex": 0,
                      "explanation": "Why Option A is correct."
                    }
                  ]
                }
                """;

        String userPrompt = String.format("""
                Generate exactly %d multiple-choice questions for:
                - Subject: %s
                - Topic: %s
                - Difficulty: %s
                Ensure questions test conceptual understanding and practical application appropriate for the difficulty level.
                correctOptionIndex must be an integer from 0 to 3.
                """,
                request.questionCount(),
                request.subjectName().trim(),
                request.topicName().trim(),
                request.difficulty()
        );

        String raw = llmClient.generate(systemPrompt, userPrompt, true);
        String json = JsonExtractor.extractJsonObject(raw);
        return parseAndValidate(json, request.questionCount());
    }

    private List<GeneratedQuestion> parseAndValidate(String json, int expectedCount) {
        try {
            JsonNode root = objectMapper.readTree(json);
            JsonNode questionsNode = root.path("questions");
            if (!questionsNode.isArray() || questionsNode.isEmpty()) {
                throw new AiServiceException("AI returned an invalid quiz structure (missing questions).", HttpStatus.BAD_GATEWAY);
            }

            List<GeneratedQuestion> results = new ArrayList<>();
            for (JsonNode qNode : questionsNode) {
                String questionText = qNode.path("question").asText("").trim();
                JsonNode optionsNode = qNode.path("options");
                int correctIdx = qNode.path("correctOptionIndex").asInt(-1);
                String explanation = qNode.path("explanation").asText("").trim();

                if (questionText.isEmpty() || !optionsNode.isArray() || optionsNode.size() != 4) {
                    continue;
                }
                List<String> options = new ArrayList<>(4);
                boolean allValid = true;
                for (JsonNode opt : optionsNode) {
                    String val = opt.asText("").trim();
                    if (val.isEmpty()) {
                        allValid = false;
                        break;
                    }
                    options.add(val);
                }
                if (!allValid || correctIdx < 0 || correctIdx > 3) {
                    continue;
                }
                if (explanation.isEmpty()) {
                    explanation = "Review the core concept for this topic to reinforce understanding.";
                }
                results.add(new GeneratedQuestion(questionText, options, correctIdx, explanation));
            }

            if (results.isEmpty()) {
                throw new AiServiceException("AI response did not contain valid multiple-choice questions. Please try again.", HttpStatus.BAD_GATEWAY);
            }
            if (results.size() > expectedCount) {
                return results.subList(0, expectedCount);
            }
            return results;
        } catch (AiServiceException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new AiServiceException("Could not parse the AI-generated quiz. Please try again.", HttpStatus.BAD_GATEWAY, ex);
        }
    }
}
