package com.studymate.service.ai;

import com.studymate.service.ai.LlmClient.ChatTurn;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class AcademicAssistantAiService {

    private final LlmClient llmClient;

    public AcademicAssistantAiService(LlmClient llmClient) {
        this.llmClient = llmClient;
    }

    public String answerQuestion(List<ChatTurn> history, String question, String subjectContext, boolean explainMode) {
        StringBuilder system = new StringBuilder("""
                You are AI StudyMate, a patient, rigorous, encouraging university tutor.
                Explain concepts clearly using structured headings, bullet points, step-by-step reasoning,
                and simple concrete examples. Avoid unnecessary filler. Support follow-up questions by
                building directly on prior conversation context.
                """);
        if (explainMode) {
            system.append("""
                    The student specifically wants a deep, intuitive explanation of a difficult concept.
                    Include: (1) Simple analogy, (2) Clear technical definition, (3) Step-by-step walkthrough
                    with an example, (4) Common pitfalls to avoid, and (5) A quick self-check question.
                    """);
        }
        if (subjectContext != null && !subjectContext.isBlank()) {
            system.append("Current academic subject context: ").append(subjectContext.trim()).append(".\n");
        }
        return llmClient.chat(system.toString(), history, question.trim());
    }
}
