# Proposed Solution

**AI StudyMate** is a full-stack, intelligent learning management platform designed as a single unified workspace for students.

## Key Capabilities

- **Centralized Subject & Topic Hub**: Students organize subjects with color coding, target dates, and target hours, breaking syllabi into trackable topics with difficulty ratings (`EASY`, `MEDIUM`, `HARD`) and completion toggles.
- **Automated AI Study Planning**: A dedicated backend AI service (`StudyPlanAiService`) transforms exam dates, topics, daily study hours, and preferred focus block durations into validated JSON schedules containing daily study, revision, and practice tasks, subject priorities, and break intervals. Plans persist in MySQL and feed directly into dashboard deadlines and analytics.
- **Context-Aware AI Learning Assistant**: Supports three learning modes (`QA`, `EXPLAIN`, `SUMMARY`) backed by persistent `chat_history` sessions so students can ask follow-up questions across study sessions.
- **AI Quiz Generator & Evaluator**: Generates validated 4-option multiple-choice quizzes, grades submissions server-side, stores attempt records, calculates percentages, reveals answer explanations, and updates performance charts.
- **Database-Driven Dashboard & Analytics**: Every KPI, streak counter, weekly productivity area chart, quiz trend line, and subject breakdown bar chart is computed directly from live MySQL records.
- **Production-Grade Security**: Uses Spring Security stateless JWT authentication, BCrypt (cost 12) password hashing, strict DTO validation, centralized exception handling, and server-side-only LLM API key management.
