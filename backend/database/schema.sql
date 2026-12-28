-- ============================================================================
-- AI StudyMate - MySQL 8 Database Schema
-- Compatible with MySQL 8.0+ / MySQL Workbench
-- ============================================================================

CREATE DATABASE IF NOT EXISTS ai_studymate
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE ai_studymate;

-- 1. Users
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(160) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(30) NOT NULL DEFAULT 'ROLE_STUDENT',
    avatar_url VARCHAR(500),
    institution VARCHAR(160),
    major VARCHAR(120),
    academic_year VARCHAR(50),
    bio VARCHAR(500),
    daily_study_goal_hours DECIMAL(4,1) NOT NULL DEFAULT 3.0,
    preferred_study_time VARCHAR(40) NOT NULL DEFAULT 'MORNING',
    preferred_session_minutes INT NOT NULL DEFAULT 45,
    preferred_break_minutes INT NOT NULL DEFAULT 10,
    learning_style VARCHAR(40) NOT NULL DEFAULT 'BALANCED',
    email_notifications BOOLEAN NOT NULL DEFAULT TRUE,
    study_reminders BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_users_email (email)
) ENGINE=InnoDB;

-- 2. Subjects
CREATE TABLE IF NOT EXISTS subjects (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    name VARCHAR(120) NOT NULL,
    code VARCHAR(40),
    description VARCHAR(500),
    color VARCHAR(20) NOT NULL DEFAULT '#4F46E5',
    target_date DATE,
    target_hours DECIMAL(5,1) NOT NULL DEFAULT 20.0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_subjects_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY uk_subjects_user_name (user_id, name),
    INDEX idx_subjects_user (user_id)
) ENGINE=InnoDB;

-- 3. Topics
CREATE TABLE IF NOT EXISTS topics (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    subject_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    title VARCHAR(180) NOT NULL,
    notes TEXT,
    difficulty VARCHAR(20) NOT NULL DEFAULT 'MEDIUM',
    estimated_hours DECIMAL(4,1) NOT NULL DEFAULT 2.0,
    completed BOOLEAN NOT NULL DEFAULT FALSE,
    completed_at TIMESTAMP NULL,
    due_date DATE NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_topics_subject FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE,
    CONSTRAINT fk_topics_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_topics_subject (subject_id),
    INDEX idx_topics_user_completed (user_id, completed)
) ENGINE=InnoDB;

-- 4. Study Plans
CREATE TABLE IF NOT EXISTS study_plans (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    title VARCHAR(180) NOT NULL,
    subjects_summary VARCHAR(500) NOT NULL,
    topics_summary TEXT,
    exam_date DATE NOT NULL,
    daily_study_hours DECIMAL(4,1) NOT NULL,
    difficulty_level VARCHAR(20) NOT NULL DEFAULT 'MEDIUM',
    preferred_session_minutes INT NOT NULL DEFAULT 45,
    overview TEXT,
    break_strategy VARCHAR(500),
    priorities_json TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_study_plans_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_study_plans_user (user_id)
) ENGINE=InnoDB;

-- 5. Study Tasks
CREATE TABLE IF NOT EXISTS study_tasks (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    study_plan_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    day_number INT NOT NULL,
    scheduled_date DATE NOT NULL,
    subject_name VARCHAR(120) NOT NULL,
    title VARCHAR(200) NOT NULL,
    description VARCHAR(600),
    task_type VARCHAR(30) NOT NULL DEFAULT 'STUDY',
    priority VARCHAR(20) NOT NULL DEFAULT 'MEDIUM',
    duration_minutes INT NOT NULL DEFAULT 45,
    break_minutes INT NOT NULL DEFAULT 10,
    completed BOOLEAN NOT NULL DEFAULT FALSE,
    completed_at TIMESTAMP NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_study_tasks_plan FOREIGN KEY (study_plan_id) REFERENCES study_plans(id) ON DELETE CASCADE,
    CONSTRAINT fk_study_tasks_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_study_tasks_plan (study_plan_id),
    INDEX idx_study_tasks_user_date (user_id, scheduled_date)
) ENGINE=InnoDB;

-- 6. Quizzes
CREATE TABLE IF NOT EXISTS quizzes (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    subject_id BIGINT NULL,
    subject_name VARCHAR(120) NOT NULL,
    topic_name VARCHAR(180) NOT NULL,
    difficulty VARCHAR(20) NOT NULL DEFAULT 'MEDIUM',
    question_count INT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_quizzes_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_quizzes_subject FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE SET NULL,
    INDEX idx_quizzes_user (user_id)
) ENGINE=InnoDB;

-- 7. Questions
CREATE TABLE IF NOT EXISTS questions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    quiz_id BIGINT NOT NULL,
    question_order INT NOT NULL,
    question_text TEXT NOT NULL,
    options_json TEXT NOT NULL,
    correct_option_index INT NOT NULL,
    explanation TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_questions_quiz FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE,
    INDEX idx_questions_quiz (quiz_id)
) ENGINE=InnoDB;

-- 8. Quiz Attempts
CREATE TABLE IF NOT EXISTS quiz_attempts (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    quiz_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    score INT NOT NULL,
    total_questions INT NOT NULL,
    percentage DECIMAL(5,2) NOT NULL,
    answers_json TEXT NOT NULL,
    duration_seconds INT NOT NULL DEFAULT 0,
    completed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_quiz_attempts_quiz FOREIGN KEY (quiz_id) REFERENCES quizzes(id) ON DELETE CASCADE,
    CONSTRAINT fk_quiz_attempts_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_quiz_attempts_user (user_id),
    INDEX idx_quiz_attempts_quiz (quiz_id)
) ENGINE=InnoDB;

-- 9. Progress Logs
CREATE TABLE IF NOT EXISTS progress (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    subject_id BIGINT NULL,
    activity_date DATE NOT NULL,
    study_minutes INT NOT NULL DEFAULT 0,
    topics_completed INT NOT NULL DEFAULT 0,
    tasks_completed INT NOT NULL DEFAULT 0,
    quizzes_taken INT NOT NULL DEFAULT 0,
    activity_type VARCHAR(40) NOT NULL DEFAULT 'STUDY',
    description VARCHAR(300),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_progress_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_progress_subject FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE SET NULL,
    INDEX idx_progress_user_date (user_id, activity_date)
) ENGINE=InnoDB;

-- 10. Chat History
CREATE TABLE IF NOT EXISTS chat_history (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    session_id VARCHAR(80) NOT NULL,
    session_title VARCHAR(180),
    role VARCHAR(20) NOT NULL,
    mode VARCHAR(30) NOT NULL DEFAULT 'QA',
    content LONGTEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_chat_history_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_chat_user_session (user_id, session_id)
) ENGINE=InnoDB;
