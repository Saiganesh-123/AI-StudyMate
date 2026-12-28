# AI StudyMate — Intelligent AI-Powered Learning Platform

**AI StudyMate** is a production-quality, full-stack academic learning platform built with **React + Vite + Tailwind CSS**, **Java 21 + Spring Boot 3**, **MySQL 8**, and a **configurable, server-side LLM integration** (Google Gemini or OpenAI-compatible APIs).

---

## Table of Contents

- [Project Introduction](#project-introduction)
- [Problem Statement](#problem-statement)
- [Proposed Solution](#proposed-solution)
- [Features](#features)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Database Design](#database-design)
- [Project Structure](#project-structure)
- [Installation Instructions](#installation-instructions)
- [Environment Configuration](#environment-configuration)
- [API Documentation](#api-documentation)
- [Screenshots](#screenshots)
- [Testing Instructions](#testing-instructions)
- [Future Enhancements](#future-enhancements)

---

## Project Introduction

Students often struggle to connect their syllabus, daily study schedule, concept revision, practice quizzes, and performance analytics. AI StudyMate unifies these workflows inside a single responsive SaaS-grade workspace powered by secure REST APIs, relational MySQL persistence, and prompt-engineered AI services.

## Problem Statement

Modern students rely on fragmented tools—spreadsheets, note apps, calendar reminders, and disconnected AI chat windows—leading to poor scheduling, passive revision, and little visibility into real progress. See [`docs/problem-statement.md`](docs/problem-statement.md) for details.

## Proposed Solution

AI StudyMate centralizes course tracking, AI study schedule generation, interactive tutoring with memory, auto-graded MCQ quiz generation, and live database-driven analytics behind JWT-authenticated REST APIs. See [`docs/proposed-solution.md`](docs/proposed-solution.md).

## Features

1. **Authentication & Security**: Registration, login, logout, BCrypt password hashing (cost 12), stateless JWT auth, protected routes, profile management, and account deletion.
2. **Student Dashboard**: Welcome banner with live streak, total subjects, study hours, completed topics, pending tasks, upcoming deadlines, 7-day productivity area chart, subject progress bars, and recent activity feed.
3. **Subject & Topic Management**: Full CRUD for subjects and syllabus topics, color coding, difficulty tags (`EASY`/`MEDIUM`/`HARD`), due dates, completion toggles, and automatic progress logging.
4. **AI Study Planner**: Converts subjects, topics, exam date, daily study hours, difficulty, and focus duration into validated daily schedules with study/revision/practice tasks, subject priorities, and break intervals.
5. **AI Learning Assistant**: Multi-session conversational tutor with three modes (`Ask Question`, `Explain Concept`, `Summarize Topic`), optional subject context, markdown rendering, and persisted conversation history.
6. **AI Quiz Generator**: Generates 3–15 validated multiple-choice questions, presents an interactive quiz UI, grades submissions server-side, reveals explanations, and records attempt history.
7. **Learning Analytics**: Recharts visualizations for daily study hours, quiz score trend, subject-wise completion, hours vs. goal, manual session logging, streaks, consistency, and AI performance recommendations.
8. **Profile & Settings**: Edit academic profile, configure default study preferences, change password safely, and manage account settings.
9. **Honest AI Availability Handling**: Exposes `/api/ai/status` and clearly notifies users when `AI_API_KEY` is unconfigured instead of faking AI outputs.

## Technology Stack

| Layer | Technologies |
|-------|-------------|
| **Frontend** | React 18, Vite 6, JavaScript ES6+, Tailwind CSS 3, React Router DOM 6, Axios, Lucide React, Recharts, React Hot Toast |
| **Backend** | Java 21, Spring Boot 3.3.5, Gradle 8.10, Spring Web, Spring Data JPA, Spring Security, JJWT 0.12.6, Hibernate, Bean Validation |
| **Database** | MySQL 8 (primary), H2 in MySQL compatibility mode (automated integration tests) |
| **AI Integration** | Configurable `RestClient`-based LLM adapter supporting Google Gemini (`gemini-2.0-flash`) and OpenAI-compatible APIs (`gpt-4o-mini`) |

## System Architecture

Layered architecture with strict separation of concerns (`controller → service → service/ai → repository → entity → MySQL`). Full diagram and resilience details in [`docs/system-architecture.md`](docs/system-architecture.md).

## Database Design

10 normalized MySQL 8 tables with foreign keys, constraints, indexes, and audit timestamps:
`users`, `subjects`, `topics`, `study_plans`, `study_tasks`, `quizzes`, `questions`, `quiz_attempts`, `progress`, `chat_history`.

- SQL DDL Script (MySQL Workbench compatible): [`backend/database/schema.sql`](backend/database/schema.sql)
- ER Diagram & Details: [`docs/database-schema.md`](docs/database-schema.md)

## Project Structure

```text
AI-StudyMate/
├── .gitignore
├── README.md
├── docs/
│   ├── problem-statement.md
│   ├── proposed-solution.md
│   ├── system-architecture.md
│   ├── database-schema.md
│   └── api-documentation.md
├── backend/
│   ├── build.gradle
│   ├── settings.gradle
│   ├── gradlew / gradlew.bat
│   ├── .env.example
│   ├── database/schema.sql
│   └── src/
│       ├── main/
│       │   ├── resources/ (application.yml, application-test.yml)
│       │   └── java/com/studymate/
│       │       ├── config/
│       │       ├── controller/
│       │       ├── dto/
│       │       ├── entity/
│       │       ├── exception/
│       │       ├── repository/
│       │       ├── security/
│       │       └── service/ (+ service/ai/)
│       └── test/java/com/studymate/AiStudyMateApplicationTests.java
└── frontend/
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    ├── index.html
    ├── .env.example
    └── src/
        ├── api/
        ├── components/ (common/, layout/)
        ├── context/
        ├── pages/
        └── utils/
```

## Installation Instructions

### Prerequisites
- **Java 21+** (JDK 21 or JDK 22)
- **Node.js 18+** & **npm**
- **MySQL 8.0+** (and MySQL Workbench optional)

### 1. Database Setup
Open MySQL Workbench (or `mysql` CLI) and run [`backend/database/schema.sql`](backend/database/schema.sql):
```sql
SOURCE backend/database/schema.sql;
```
*(Hibernate `ddl-auto: update` can also auto-create tables when the `ai_studymate` schema exists.)*

### 2. Backend Setup
```powershell
cd backend

# Set required environment variables (PowerShell example)
$env:DB_USERNAME="root"
$env:DB_PASSWORD="your_mysql_password"
$env:JWT_SECRET="replace-with-a-strong-secret-at-least-32-characters-long"

# Optional: Enable live AI features (Gemini or OpenAI)
$env:AI_PROVIDER="gemini"
$env:AI_API_KEY="your_api_key_here"

# Run the Spring Boot server on http://localhost:8080
.\gradlew.bat bootRun
```

### 3. Frontend Setup
```powershell
cd frontend
npm install
npm run dev
```
Open **http://localhost:5173** in your browser. Vite automatically proxies `/api` requests to `http://localhost:8080`.

## Environment Configuration

### Backend (`backend/.env.example`)
| Variable | Default | Description |
|----------|---------|-------------|
| `SERVER_PORT` | `8080` | Backend HTTP port |
| `DB_URL` | `jdbc:mysql://localhost:3306/ai_studymate?...` | MySQL 8 JDBC URL |
| `DB_USERNAME` | `root` | MySQL username |
| `DB_PASSWORD` | *(empty)* | MySQL password |
| `JPA_DDL_AUTO` | `update` | Hibernate schema mode (`validate` recommended in prod) |
| `JWT_SECRET` | *(dev fallback)* | HS256 signing key (**min 32 bytes**, override in prod) |
| `JWT_EXPIRATION_MS` | `86400000` | Token TTL (default 24h) |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:5173,http://127.0.0.1:5173` | Allowed frontend origins |
| `AI_PROVIDER` | `gemini` | `gemini` or `openai` (or compatible endpoint) |
| `AI_API_KEY` | *(unset)* | LLM API key (also falls back to `GEMINI_API_KEY` / `OPENAI_API_KEY`) |
| `AI_MODEL` | `gemini-2.0-flash` / `gpt-4o-mini` | Optional model override |
| `AI_API_URL` | *(provider default)* | Optional custom OpenAI-compatible URL |
| `AI_TIMEOUT_SECONDS` | `45` | HTTP read timeout for AI calls |

### Frontend (`frontend/.env.example`)
| Variable | Default | Description |
|----------|---------|-------------|
| `VITE_API_BASE_URL` | `/api` | Override when deploying frontend & backend on separate origins |

> **Security Note**: Never place `AI_API_KEY` inside `frontend/.env` or any React component. All AI requests flow securely through the Spring Boot backend.

## API Documentation

Complete endpoint reference is available in [`docs/api-documentation.md`](docs/api-documentation.md).

## Screenshots

Add screenshots of your running deployment here:
- Landing Page (`docs/screenshots/landing.png`)
- Student Dashboard (`docs/screenshots/dashboard.png`)
- Subject & Topic Management (`docs/screenshots/subjects.png`)
- AI Study Planner (`docs/screenshots/planner.png`)
- AI Learning Assistant (`docs/screenshots/assistant.png`)
- AI Quiz Generator (`docs/screenshots/quizzes.png`)
- Learning Analytics (`docs/screenshots/analytics.png`)

## Testing Instructions

### Backend Integration Tests
Runs full Spring Boot MockMvc tests against H2 (MySQL compatibility mode), verifying authentication, duplicate rejection, CRUD, completion progress logging, dashboard/analytics calculations, and honest `503` responses when `AI_API_KEY` is unconfigured:
```powershell
cd backend
.\gradlew.bat test
```

### Frontend Production Build
```powershell
cd frontend
npm run build
```

## Future Enhancements

- PDF / lecture-slide upload with Retrieval-Augmented Generation (RAG)
- Spaced-repetition flashcard deck scheduler (SM-2 algorithm)
- Pomodoro focus timer linked directly to `progress` logs
- Calendar export (`.ics`) and email deadline reminders
- Collaborative study groups and shared quiz challenges
- Docker Compose orchestration (`mysql`, `backend`, `frontend`)
