package com.studymate.service.ai;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.studymate.dto.StudyPlanDtos.GenerateStudyPlanRequest;
import com.studymate.dto.StudyPlanDtos.StudyPriorityItem;
import com.studymate.entity.PriorityLevel;
import com.studymate.entity.TaskType;
import com.studymate.exception.AiServiceException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;

@Service
public class StudyPlanAiService {

    public record GeneratedTask(
            int dayNumber,
            String subjectName,
            String title,
            String description,
            TaskType taskType,
            PriorityLevel priority,
            int durationMinutes,
            int breakMinutes
    ) {}

    public record GeneratedStudyPlan(
            String title,
            String overview,
            String breakStrategy,
            List<StudyPriorityItem> priorities,
            List<GeneratedTask> tasks
    ) {}

    private final LlmClient llmClient;
    private final ObjectMapper objectMapper;

    public StudyPlanAiService(LlmClient llmClient, ObjectMapper objectMapper) {
        this.llmClient = llmClient;
        this.objectMapper = objectMapper;
    }

    public GeneratedStudyPlan generatePlan(GenerateStudyPlanRequest request) {
        LocalDate today = LocalDate.now();
        long daysUntilExam = Math.max(1, ChronoUnit.DAYS.between(today, request.examDate()));
        int plannedDays = (int) Math.min(daysUntilExam, 14);

        String systemPrompt = """
                You are an expert academic study strategist and cognitive science coach.
                Create a realistic, high-impact, structured study schedule tailored to the student's exam date,
                daily study capacity, topic complexity, and preferred session duration.
                Include dedicated revision sessions, active recall practice, and sensible break intervals.
                You MUST respond strictly with valid JSON matching this exact schema (no markdown, no extra text):
                {
                  "title": "Concise plan title",
                  "overview": "2-3 sentence strategic overview",
                  "breakStrategy": "Recommended break cadence (e.g. Pomodoro or 50/10 rule)",
                  "priorities": [
                    { "subject": "Subject Name", "priority": "HIGH|MEDIUM|LOW", "reason": "Brief justification" }
                  ],
                  "tasks": [
                    {
                      "dayNumber": 1,
                      "subjectName": "Subject Name",
                      "title": "Specific actionable task",
                      "description": "What to do and outcome",
                      "taskType": "STUDY|REVISION|PRACTICE|BREAK",
                      "priority": "HIGH|MEDIUM|LOW",
                      "durationMinutes": 45,
                      "breakMinutes": 10
                    }
                  ]
                }
                """;

        String userPrompt = String.format("""
                Generate a personalized study plan with these constraints:
                - Today's date: %s
                - Exam date: %s (%d days remaining; generate tasks for the first %d days, covering dayNumber 1..%d)
                - Plan title preference: %s
                - Subjects: %s
                - Topics to cover: %s
                - Daily study hours available: %s hours
                - Overall difficulty level: %s
                - Preferred focus session duration: %d minutes
                Ensure each day includes 2 to 4 concrete tasks whose total duration aligns roughly with %.1f hours,
                and weave in REVISION and PRACTICE tasks alongside STUDY tasks.
                """,
                today,
                request.examDate(),
                daysUntilExam,
                plannedDays,
                plannedDays,
                request.title() == null || request.title().isBlank() ? "Auto-generate a clear title" : request.title().trim(),
                request.subjects().trim(),
                request.topics().trim(),
                request.dailyStudyHours(),
                request.difficultyLevel(),
                request.preferredSessionMinutes(),
                request.dailyStudyHours().doubleValue()
        );

        String raw = llmClient.generate(systemPrompt, userPrompt, true);
        String json = JsonExtractor.extractJsonObject(raw);
        return parseAndValidate(json, plannedDays, request);
    }

    private GeneratedStudyPlan parseAndValidate(String json, int plannedDays, GenerateStudyPlanRequest request) {
        try {
            JsonNode root = objectMapper.readTree(json);
            String title = nonBlank(root.path("title").asText(""),
                    request.title() != null && !request.title().isBlank()
                            ? request.title().trim()
                            : "Study Plan: " + request.subjects().trim());
            String overview = nonBlank(root.path("overview").asText(""),
                    "Structured exam preparation schedule with balanced study, revision, and practice blocks.");
            String breakStrategy = nonBlank(root.path("breakStrategy").asText(""),
                    request.preferredSessionMinutes() + " min focus blocks followed by 10 min restorative breaks.");

            List<StudyPriorityItem> priorities = new ArrayList<>();
            JsonNode prioritiesNode = root.path("priorities");
            if (prioritiesNode.isArray()) {
                for (JsonNode p : prioritiesNode) {
                    String subject = p.path("subject").asText("").trim();
                    if (!subject.isEmpty()) {
                        priorities.add(new StudyPriorityItem(
                                subject,
                                parsePriority(p.path("priority").asText("MEDIUM")).name(),
                                nonBlank(p.path("reason").asText(""), "Prioritized based on syllabus scope.")
                        ));
                    }
                }
            }

            List<GeneratedTask> tasks = new ArrayList<>();
            JsonNode tasksNode = root.path("tasks");
            if (!tasksNode.isArray() || tasksNode.isEmpty()) {
                throw new AiServiceException("AI returned a study plan without any tasks. Please try again.", HttpStatus.BAD_GATEWAY);
            }

            for (JsonNode t : tasksNode) {
                String taskTitle = t.path("title").asText("").trim();
                if (taskTitle.isEmpty()) {
                    continue;
                }
                int dayNum = Math.max(1, Math.min(plannedDays, t.path("dayNumber").asInt(1)));
                int duration = Math.max(10, Math.min(240, t.path("durationMinutes").asInt(request.preferredSessionMinutes())));
                int breakMin = Math.max(0, Math.min(60, t.path("breakMinutes").asInt(10)));
                String subjectName = nonBlank(t.path("subjectName").asText(""), request.subjects().split(",")[0].trim());
                String description = nonBlank(t.path("description").asText(""), "Complete focused study session and summarize key takeaways.");
                TaskType type = parseTaskType(t.path("taskType").asText("STUDY"));
                PriorityLevel priority = parsePriority(t.path("priority").asText("MEDIUM"));

                tasks.add(new GeneratedTask(dayNum, subjectName, taskTitle, description, type, priority, duration, breakMin));
            }

            if (tasks.isEmpty()) {
                throw new AiServiceException("AI response did not contain valid study tasks. Please try again.", HttpStatus.BAD_GATEWAY);
            }

            return new GeneratedStudyPlan(title, overview, breakStrategy, priorities, tasks);
        } catch (AiServiceException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new AiServiceException("Could not validate the AI-generated study plan. Please try again.", HttpStatus.BAD_GATEWAY, ex);
        }
    }

    private TaskType parseTaskType(String value) {
        try {
            return TaskType.valueOf(value.trim().toUpperCase());
        } catch (Exception ex) {
            return TaskType.STUDY;
        }
    }

    private PriorityLevel parsePriority(String value) {
        try {
            return PriorityLevel.valueOf(value.trim().toUpperCase());
        } catch (Exception ex) {
            return PriorityLevel.MEDIUM;
        }
    }

    private String nonBlank(String candidate, String fallback) {
        return (candidate != null && !candidate.isBlank()) ? candidate.trim() : fallback;
    }
}
