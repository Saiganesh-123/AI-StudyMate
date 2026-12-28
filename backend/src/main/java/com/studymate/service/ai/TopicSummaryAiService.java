package com.studymate.service.ai;

import com.studymate.service.ai.LlmClient.ChatTurn;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class TopicSummaryAiService {

    private final LlmClient llmClient;

    public TopicSummaryAiService(LlmClient llmClient) {
        this.llmClient = llmClient;
    }

    public String summarizeTopic(List<ChatTurn> history, String topicOrNotes, String subjectContext) {
        StringBuilder system = new StringBuilder("""
                You are AI StudyMate, specializing in high-retention academic topic summaries.
                Produce a crisp, exam-ready summary structured with:
                - **Core Idea** (2 sentences max)
                - **Key Concepts & Terms** (bulleted list)
                - **Simple Example**
                - **Quick Revision Checklist** (3-4 takeaways)
                """);
        if (subjectContext != null && !subjectContext.isBlank()) {
            system.append("Subject context: ").append(subjectContext.trim()).append(".\n");
        }
        return llmClient.chat(system.toString(), history, "Please summarize:\n" + topicOrNotes.trim());
    }
}
