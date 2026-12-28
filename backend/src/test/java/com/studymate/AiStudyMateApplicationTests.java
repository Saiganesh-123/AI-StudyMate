package com.studymate;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AiStudyMateApplicationTests {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Test
    void healthAndAiStatusEndpointsArePublic() throws Exception {
        mockMvc.perform(get("/api/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("UP"));

        mockMvc.perform(get("/api/ai/status"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.configured").value(false));
    }

    @Test
    void protectedEndpointRejectsAnonymousRequests() throws Exception {
        mockMvc.perform(get("/api/dashboard/summary"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void fullStudentWorkflowAndHonestAiUnconfiguredErrors() throws Exception {
        // 1. Register
        String registerPayload = """
                {
                  "fullName": "Aarav Sharma",
                  "email": "aarav@studymate.test",
                  "password": "StrongPassword123!",
                  "institution": "State University",
                  "major": "Computer Science"
                }
                """;
        MvcResult regResult = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(registerPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.user.email").value("aarav@studymate.test"))
                .andReturn();

        JsonNode regJson = objectMapper.readTree(regResult.getResponse().getContentAsString());
        String token = regJson.get("token").asText();
        String auth = "Bearer " + token;

        // 2. Duplicate registration returns 409
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(registerPayload))
                .andExpect(status().isConflict());

        // 3. Create subject
        String subjectPayload = """
                {
                  "name": "Data Structures & Algorithms",
                  "code": "CS201",
                  "description": "Core trees, graphs, and dynamic programming",
                  "color": "#4F46E5",
                  "targetHours": 30
                }
                """;
        MvcResult subResult = mockMvc.perform(post("/api/subjects")
                        .header("Authorization", auth)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(subjectPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.name").value("Data Structures & Algorithms"))
                .andReturn();
        long subjectId = objectMapper.readTree(subResult.getResponse().getContentAsString()).get("id").asLong();

        // 4. Add topic and mark completed
        String topicPayload = """
                {
                  "title": "Binary Search Trees",
                  "notes": "Focus on insertion, deletion, and balancing",
                  "difficulty": "MEDIUM",
                  "estimatedHours": 2.5
                }
                """;
        MvcResult topicResult = mockMvc.perform(post("/api/subjects/" + subjectId + "/topics")
                        .header("Authorization", auth)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(topicPayload))
                .andExpect(status().isCreated())
                .andReturn();
        long topicId = objectMapper.readTree(topicResult.getResponse().getContentAsString()).get("id").asLong();

        mockMvc.perform(patch("/api/topics/" + topicId + "/complete")
                        .header("Authorization", auth)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"completed\": true}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.completed").value(true));

        // 5. Log study session
        String sessionPayload = String.format("""
                {
                  "subjectId": %d,
                  "studyMinutes": 90,
                  "description": "Solved tree traversal problems"
                }
                """, subjectId);
        mockMvc.perform(post("/api/analytics/sessions")
                        .header("Authorization", auth)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(sessionPayload))
                .andExpect(status().isCreated());

        // 6. Verify dashboard reflects real backend totals
        mockMvc.perform(get("/api/dashboard/summary")
                        .header("Authorization", auth))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalSubjects").value(1))
                .andExpect(jsonPath("$.completedTopics").value(1))
                .andExpect(jsonPath("$.totalStudyHours").value(4.0))
                .andExpect(jsonPath("$.currentStreakDays").value(1));

        // 7. Verify analytics overview
        mockMvc.perform(get("/api/analytics/overview?days=7")
                        .header("Authorization", auth))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalLearningHours").value(4.0))
                .andExpect(jsonPath("$.completedTopics").value(1));

        // 8. Verify AI endpoints honestly report 503 when AI_API_KEY is unset
        String chatPayload = """
                {
                  "message": "Explain quicksort partitioning",
                  "mode": "EXPLAIN",
                  "subjectContext": "DSA"
                }
                """;
        mockMvc.perform(post("/api/chat/message")
                        .header("Authorization", auth)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(chatPayload))
                .andExpect(status().isServiceUnavailable())
                .andExpect(jsonPath("$.message").value(org.hamcrest.Matchers.containsString("AI_API_KEY")));

        String quizPayload = """
                {
                  "subjectName": "DSA",
                  "topicName": "Trees",
                  "difficulty": "MEDIUM",
                  "questionCount": 5
                }
                """;
        mockMvc.perform(post("/api/quizzes/generate")
                        .header("Authorization", auth)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(quizPayload))
                .andExpect(status().isServiceUnavailable());

        // 9. Verify delete subject & delete account succeed cleanly despite progress FK rows
        mockMvc.perform(delete("/api/subjects/" + subjectId)
                        .header("Authorization", auth))
                .andExpect(status().isOk());

        mockMvc.perform(delete("/api/users/me")
                        .header("Authorization", auth))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/users/me")
                        .header("Authorization", auth))
                .andExpect(status().isUnauthorized());
    }
}
