package com.studymate.service.ai;

import java.util.List;

public interface LlmClient {

    record ChatTurn(String role, String content) {}

    boolean isConfigured();

    String generate(String systemPrompt, String userPrompt, boolean expectJson);

    String chat(String systemPrompt, List<ChatTurn> history, String userPrompt);
}
