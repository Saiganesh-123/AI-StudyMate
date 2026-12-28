package com.studymate.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "app.ai")
public class AiProperties {

    private String provider = "gemini";
    private String apiKey = "";
    private String model = "";
    private String apiUrl = "";
    private int timeoutSeconds = 45;
    private int maxTokens = 2048;
    private double temperature = 0.4;

    public boolean isConfigured() {
        return apiKey != null && !apiKey.isBlank();
    }

    public String resolvedModel() {
        if (model != null && !model.isBlank()) {
            return model.trim();
        }
        return "openai".equalsIgnoreCase(provider) ? "gpt-4o-mini" : "gemini-2.0-flash";
    }

    public String resolvedApiUrl() {
        if (apiUrl != null && !apiUrl.isBlank()) {
            return apiUrl.trim();
        }
        if ("openai".equalsIgnoreCase(provider)) {
            return "https://api.openai.com/v1/chat/completions";
        }
        return "https://generativelanguage.googleapis.com/v1beta/models/" + resolvedModel() + ":generateContent";
    }

    public String getProvider() {
        return provider;
    }

    public void setProvider(String provider) {
        this.provider = provider;
    }

    public String getApiKey() {
        return apiKey;
    }

    public void setApiKey(String apiKey) {
        this.apiKey = apiKey;
    }

    public String getModel() {
        return model;
    }

    public void setModel(String model) {
        this.model = model;
    }

    public String getApiUrl() {
        return apiUrl;
    }

    public void setApiUrl(String apiUrl) {
        this.apiUrl = apiUrl;
    }

    public int getTimeoutSeconds() {
        return timeoutSeconds;
    }

    public void setTimeoutSeconds(int timeoutSeconds) {
        this.timeoutSeconds = timeoutSeconds;
    }

    public int getMaxTokens() {
        return maxTokens;
    }

    public void setMaxTokens(int maxTokens) {
        this.maxTokens = maxTokens;
    }

    public double getTemperature() {
        return temperature;
    }

    public void setTemperature(double temperature) {
        this.temperature = temperature;
    }
}
