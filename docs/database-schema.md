# Database Schema (MySQL 8)

The full executable DDL script is located at [`backend/database/schema.sql`](../backend/database/schema.sql).

## Entity Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ SUBJECTS : owns
    USERS ||--o{ TOPICS : owns
    USERS ||--o{ STUDY_PLANS : owns
    USERS ||--o{ STUDY_TASKS : owns
    USERS ||--o{ QUIZZES : owns
    USERS ||--o{ QUIZ_ATTEMPTS : takes
    USERS ||--o{ PROGRESS : logs
    USERS ||--o{ CHAT_HISTORY : stores

    SUBJECTS ||--o{ TOPICS : contains
    SUBJECTS ||--o{ QUIZZES : links_to
    SUBJECTS ||--o{ PROGRESS : tracks

    STUDY_PLANS ||--o{ STUDY_TASKS : schedules
    QUIZZES ||--o{ QUESTIONS : contains
    QUIZZES ||--o{ QUIZ_ATTEMPTS : evaluated_in
```

## Tables Summary

1. **`users`**: Account credentials (`password_hash`), academic profile, learning preferences, notification toggles, timestamps.
2. **`subjects`**: Course metadata, unique `(user_id, name)`, color tag, target hours, target exam date.
3. **`topics`**: Syllabus items linked to `subjects` and `users`, difficulty enum, estimated hours, completion flag, due date.
4. **`study_plans`**: AI-generated exam prep metadata, break strategy, priorities JSON, status (`ACTIVE`/`COMPLETED`/`ARCHIVED`).
5. **`study_tasks`**: Day-numbered scheduled study/revision/practice/break tasks linked to `study_plans`.
6. **`quizzes`**: Quiz metadata linked optionally to `subjects`, difficulty, question count.
7. **`questions`**: Ordered MCQ items with `options_json`, `correct_option_index`, and educational `explanation`.
8. **`quiz_attempts`**: Graded user attempts with score, percentage, duration, and submitted `answers_json`.
9. **`progress`**: Unified activity ledger recording study minutes, completed topics, tasks, and quizzes by date for dashboards, streaks, and analytics.
10. **`chat_history`**: Multi-session AI tutor conversation turns (`USER`/`ASSISTANT`, `QA`/`EXPLAIN`/`SUMMARY`).

All tables include `created_at` and `updated_at` timestamps managed by Spring Data JPA Auditing (`@CreatedDate`, `@LastModifiedDate`) and MySQL defaults.
