package com.studymate.dto;

public final class AiDtos {

    private AiDtos() {}

    public record AiStatusResponse(
            boolean configured,
            String provider,
            String model,
            String message
    ) {}
}
