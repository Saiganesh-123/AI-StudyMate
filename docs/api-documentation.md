# REST API Documentation

Base URL: `http://localhost:8080/api`

Protected endpoints require the header:
```http
Authorization: Bearer <jwt_token>
```

## System & AI Status (Public)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/health` | Backend health check (`UP`) |
| `GET` | `/ai/status` | Reports whether `AI_API_KEY` is configured, provider, and model (never exposes key) |

## Authentication (Public)

| Method | Endpoint | Body / Response |
|--------|----------|-----------------|
| `POST` | `/auth/register` | `{ fullName, email, password, institution?, major? }` → `201 Created` (`AuthResponse`) |
| `POST` | `/auth/login` | `{ email, password }` → `200 OK` (`AuthResponse`) |
| `POST` | `/auth/logout` | Clears stateless session message → `200 OK` |

## User Profile & Settings (Protected)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/users/me` | Fetch authenticated student profile |
| `PUT` | `/users/me` | Update personal & academic profile details |
| `PUT` | `/users/me/preferences` | Update study goals, session/break durations, learning style, notifications |
| `PUT` | `/users/me/password` | Verify current password and hash/save new password |
| `DELETE` | `/users/me` | Permanently delete account and cascaded data |

## Dashboard (Protected)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/dashboard/summary` | KPIs, streak, upcoming deadlines, 7-day productivity, subject progress, recent activity |

## Subjects & Topics (Protected)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/subjects` | List user subjects with embedded topics and progress |
| `GET` | `/subjects/{id}` | Retrieve single subject |
| `POST` | `/subjects` | Create subject |
| `PUT` | `/subjects/{id}` | Update subject |
| `DELETE` | `/subjects/{id}` | Delete subject and its topics |
| `GET` | `/subjects/{subjectId}/topics` | List topics for a subject |
| `POST` | `/subjects/{subjectId}/topics` | Create topic |
| `PUT` | `/topics/{topicId}` | Update topic |
| `PATCH` | `/topics/{topicId}/complete` | `{ completed: boolean }` — toggles completion & logs progress |
| `DELETE` | `/topics/{topicId}` | Delete topic |

## AI Study Planner (Protected)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/study-plans` | List saved study plans |
| `GET` | `/study-plans/{id}` | Get plan with day-ordered tasks |
| `POST` | `/study-plans/generate` | Generate AI schedule, validate JSON, and persist (`503` if AI key unset) |
| `PATCH` | `/study-plans/{id}/status` | Update status (`ACTIVE`, `COMPLETED`, `ARCHIVED`) |
| `PATCH` | `/study-plans/tasks/{taskId}` | Toggle task completion and log study minutes |
| `DELETE` | `/study-plans/{id}` | Delete study plan |

## AI Learning Assistant (Protected)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/chat/message` | `{ sessionId?, message, mode: QA|EXPLAIN|SUMMARY, subjectContext? }` |
| `GET` | `/chat/sessions` | List saved conversation threads |
| `GET` | `/chat/sessions/{sessionId}` | Retrieve ordered messages in a session |
| `DELETE` | `/chat/sessions/{sessionId}` | Delete a conversation thread |

## AI Quiz Generator (Protected)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/quizzes/generate` | Generate structured MCQ quiz via AI and save |
| `GET` | `/quizzes` | List saved quizzes with attempt stats |
| `GET` | `/quizzes/{id}` | Get quiz questions (without revealing correct answers) |
| `POST` | `/quizzes/{id}/submit` | Submit selected option indices, grade server-side, return explanations |
| `GET` | `/quizzes/attempts` | List attempt history |
| `DELETE` | `/quizzes/{id}` | Delete quiz and attempts |

## Analytics (Protected)

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/analytics/overview?days=14` | Learning hours, streaks, consistency, daily activity, subject stats, quiz trend |
| `POST` | `/analytics/sessions` | Log a manual study session |
| `POST` | `/analytics/recommendations` | Generate AI performance coaching from real metrics |
