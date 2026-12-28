# System Architecture

AI StudyMate follows a clean, decoupled client-server architecture with strict separation between the React SPA frontend, the layered Spring Boot 3 REST API backend, the MySQL 8 relational database, and external LLM APIs.

## High-Level Flow

```mermaid
flowchart LR
    Client["React + Vite SPA\n(Tailwind, Recharts, Axios)"] -->|HTTPS / REST + JWT| Filter["Spring Security\nJwtAuthenticationFilter"]
    Filter --> Controller["REST Controllers\n(DTO Validation)"]
    Controller --> Service["Business Services\n(Transactions & Logic)"]
    Service --> Repo["Spring Data JPA\nRepositories"]
    Repo --> DB[("MySQL 8\n(10 Normalized Tables)")]
    Service --> AISvc["Dedicated AI Services\n(Prompt Engineering & JSON Validation)"]
    AISvc --> LLM["Configurable LLM Client\n(Gemini / OpenAI API)"]
```

## Backend Layering (`backend/src/main/java/com/studymate/`)

| Layer | Responsibility |
|-------|----------------|
| `controller/` | Thin HTTP endpoints, request validation (`@Valid`), status codes, auth principal injection |
| `service/` | Transactional domain logic, progress logging, streak computation, ownership verification |
| `service/ai/` | Dedicated prompt-engineered services (`StudyPlanAiService`, `AcademicAssistantAiService`, `TopicSummaryAiService`, `QuizGenerationAiService`, `PerformanceRecommendationAiService`) + `ConfigurableLlmClient` + `JsonExtractor` |
| `repository/` | Spring Data JPA interfaces and JPQL aggregations |
| `entity/` | Normalized JPA entities extending `BaseEntity` (audit timestamps) |
| `dto/` | Immutable Java 21 `record` request/response contracts with Bean Validation annotations |
| `security/` | Stateless JWT creation/validation (`JwtService`), `BCryptPasswordEncoder`, `SecurityConfig` |
| `config/` | CORS configuration, `AiProperties`, `RestClient` timeouts, JPA auditing |
| `exception/` | Centralized `@RestControllerAdvice` producing structured JSON error responses |

## Error Handling & AI Resilience

- Missing `AI_API_KEY` returns `503 Service Unavailable` with explicit configuration guidance.
- Provider timeouts return `504 Gateway Timeout`.
- Provider rate limits return `429 Too Many Requests`.
- Empty or malformed JSON AI outputs return `502 Bad Gateway` and are **never** saved to the database.
- API keys are read exclusively from backend environment variables and are never serialized to clients.
