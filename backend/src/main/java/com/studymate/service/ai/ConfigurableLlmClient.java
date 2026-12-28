package com.studymate.service.ai;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.studymate.config.AiProperties;
import com.studymate.exception.AiNotConfiguredException;
import com.studymate.exception.AiServiceException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestClient;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class ConfigurableLlmClient implements LlmClient {

    private static final Logger log = LoggerFactory.getLogger(ConfigurableLlmClient.class);

    private final AiProperties properties;
    private final RestClient restClient;
    private final ObjectMapper objectMapper;

    public ConfigurableLlmClient(AiProperties properties, RestClient aiRestClient, ObjectMapper objectMapper) {
        this.properties = properties;
        this.restClient = aiRestClient;
        this.objectMapper = objectMapper;
    }

    @Override
    public boolean isConfigured() {
        return properties.isConfigured();
    }

    @Override
    public String generate(String systemPrompt, String userPrompt, boolean expectJson) {
        ensureConfigured();
        if ("openai".equalsIgnoreCase(properties.getProvider())) {
            List<Map<String, String>> messages = new ArrayList<>();
            messages.add(Map.of("role", "system", "content", systemPrompt));
            messages.add(Map.of("role", "user", "content", userPrompt));
            return callOpenAi(messages, expectJson);
        }
        List<Map<String, Object>> contents = List.of(
                Map.of("role", "user", "parts", List.of(Map.of("text", userPrompt)))
        );
        return callGemini(systemPrompt, contents, expectJson);
    }

    @Override
    public String chat(String systemPrompt, List<ChatTurn> history, String userPrompt) {
        ensureConfigured();
        if ("openai".equalsIgnoreCase(properties.getProvider())) {
            List<Map<String, String>> messages = new ArrayList<>();
            messages.add(Map.of("role", "system", "content", systemPrompt));
            for (ChatTurn turn : history) {
                String role = "assistant".equalsIgnoreCase(turn.role()) ? "assistant" : "user";
                messages.add(Map.of("role", role, "content", turn.content()));
            }
            messages.add(Map.of("role", "user", "content", userPrompt));
            return callOpenAi(messages, false);
        }
        List<Map<String, Object>> contents = new ArrayList<>();
        for (ChatTurn turn : history) {
            String role = "assistant".equalsIgnoreCase(turn.role()) ? "model" : "user";
            contents.add(Map.of("role", role, "parts", List.of(Map.of("text", turn.content()))));
        }
        contents.add(Map.of("role", "user", "parts", List.of(Map.of("text", userPrompt))));
        return callGemini(systemPrompt, contents, false);
    }

    private void ensureConfigured() {
        if (!properties.isConfigured()) {
            throw new AiNotConfiguredException(
                    "AI service is not configured. Set the AI_API_KEY (or GEMINI_API_KEY / OPENAI_API_KEY) environment variable on the backend server and restart."
            );
        }
    }

    private String callGemini(String systemPrompt, List<Map<String, Object>> contents, boolean expectJson) {
        Map<String, Object> generationConfig = new LinkedHashMap<>();
        generationConfig.put("temperature", properties.getTemperature());
        generationConfig.put("maxOutputTokens", properties.getMaxTokens());
        if (expectJson) {
            generationConfig.put("responseMimeType", "application/json");
        }

        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("system_instruction", Map.of("parts", List.of(Map.of("text", systemPrompt))));
        payload.put("contents", contents);
        payload.put("generationConfig", generationConfig);

        String url = properties.resolvedApiUrl() + "?key=" + properties.getApiKey().trim();

        String rawResponse = executePost(url, payload, null);
        try {
            JsonNode root = objectMapper.readTree(rawResponse);
            JsonNode textNode = root.path("candidates").path(0).path("content").path("parts").path(0).path("text");
            if (textNode.isMissingNode() || textNode.asText().isBlank()) {
                throw new AiServiceException("The AI provider returned an empty response. Please try again.", HttpStatus.BAD_GATEWAY);
            }
            return textNode.asText().trim();
        } catch (AiServiceException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new AiServiceException("Failed to parse the response from the AI provider.", HttpStatus.BAD_GATEWAY, ex);
        }
    }

    private String callOpenAi(List<Map<String, String>> messages, boolean expectJson) {
        Map<String, Object> payload = new LinkedHashMap<>();
        payload.put("model", properties.resolvedModel());
        payload.put("messages", messages);
        payload.put("temperature", properties.getTemperature());
        payload.put("max_tokens", properties.getMaxTokens());
        if (expectJson) {
            payload.put("response_format", Map.of("type", "json_object"));
        }

        String rawResponse = executePost(properties.resolvedApiUrl(), payload, "Bearer " + properties.getApiKey().trim());
        try {
            JsonNode root = objectMapper.readTree(rawResponse);
            JsonNode contentNode = root.path("choices").path(0).path("message").path("content");
            if (contentNode.isMissingNode() || contentNode.asText().isBlank()) {
                throw new AiServiceException("The AI provider returned an empty response. Please try again.", HttpStatus.BAD_GATEWAY);
            }
            return contentNode.asText().trim();
        } catch (AiServiceException ex) {
            throw ex;
        } catch (Exception ex) {
            throw new AiServiceException("Failed to parse the response from the AI provider.", HttpStatus.BAD_GATEWAY, ex);
        }
    }

    private String executePost(String url, Map<String, Object> payload, String bearerToken) {
        try {
            var requestSpec = restClient.post()
                    .uri(url)
                    .contentType(MediaType.APPLICATION_JSON)
                    .accept(MediaType.APPLICATION_JSON);

            if (bearerToken != null) {
                requestSpec = requestSpec.header(HttpHeaders.AUTHORIZATION, bearerToken);
            }

            String body = requestSpec
                    .body(payload)
                    .retrieve()
                    .body(String.class);

            if (body == null || body.isBlank()) {
                throw new AiServiceException("The AI provider returned an empty payload.", HttpStatus.BAD_GATEWAY);
            }
            return body;
        } catch (HttpClientErrorException.TooManyRequests ex) {
            throw new AiServiceException("AI rate limit reached. Please wait a moment and try again.", HttpStatus.TOO_MANY_REQUESTS, ex);
        } catch (HttpClientErrorException.Unauthorized | HttpClientErrorException.Forbidden ex) {
            throw new AiServiceException("AI API authentication failed. Verify the configured AI_API_KEY.", HttpStatus.BAD_GATEWAY, ex);
        } catch (HttpClientErrorException ex) {
            log.warn("AI provider returned HTTP {}", ex.getStatusCode().value());
            throw new AiServiceException("AI request was rejected by the provider (" + ex.getStatusCode().value() + ").", HttpStatus.BAD_GATEWAY, ex);
        } catch (HttpServerErrorException ex) {
            throw new AiServiceException("The AI provider is temporarily unavailable. Please try again shortly.", HttpStatus.BAD_GATEWAY, ex);
        } catch (ResourceAccessException ex) {
            throw new AiServiceException("AI request timed out or could not reach the provider. Please try again.", HttpStatus.GATEWAY_TIMEOUT, ex);
        }
    }
}
