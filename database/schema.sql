
-- =====================================================
-- RunTrack Web - Database Schema
-- Database: runtrack_db_web
-- DBMS: MySQL / MariaDB (XAMPP)
-- =====================================================

CREATE DATABASE IF NOT EXISTS runtrack_db_web
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE runtrack_db_web;


-- =====================================================
-- 1. USERS
-- =====================================================

CREATE TABLE IF NOT EXISTS users (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('user', 'admin') NOT NULL DEFAULT 'user',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB;


-- =====================================================
-- 2. RUNNING SESSIONS
-- =====================================================

CREATE TABLE IF NOT EXISTS running_sessions (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED NOT NULL,
    run_date DATE NOT NULL,
    distance_km DECIMAL(6,2) NOT NULL,
    duration_seconds INT UNSIGNED NOT NULL,
    avg_pace_sec_per_km INT UNSIGNED NOT NULL,
    run_type ENUM(
        'easy',
        'recovery',
        'long_run',
        'interval_training'
    ) NOT NULL,
    notes TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_sessions_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    INDEX idx_sessions_user_date (user_id, run_date),
    INDEX idx_sessions_run_date (run_date),
    INDEX idx_sessions_run_type (run_type)
) ENGINE=InnoDB;


-- =====================================================
-- 3. GOALS
-- =====================================================

CREATE TABLE IF NOT EXISTS goals (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED NOT NULL,
    title VARCHAR(150) NOT NULL,
    target_distance_km DECIMAL(6,2) NOT NULL,
    period_type ENUM('monthly', 'yearly', 'custom') NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    status ENUM('active', 'completed', 'expired')
        NOT NULL DEFAULT 'active',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_goals_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    INDEX idx_goals_user_status (user_id, status),
    INDEX idx_goals_dates (start_date, end_date)
) ENGINE=InnoDB;


-- =====================================================
-- 4. BADGES
-- =====================================================

CREATE TABLE IF NOT EXISTS badges (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(50) NOT NULL,
    name VARCHAR(100) NOT NULL,
    description VARCHAR(255) NOT NULL,
    criteria_type ENUM(
        'total_distance',
        'total_runs',
        'single_run_distance',
        'streak_months'
    ) NOT NULL,
    threshold_value DECIMAL(8,2) NOT NULL,
    icon_name VARCHAR(100) NOT NULL,

    UNIQUE KEY uq_badges_code (code)
) ENGINE=InnoDB;


-- =====================================================
-- 5. USER BADGES
-- =====================================================

CREATE TABLE IF NOT EXISTS user_badges (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    user_id INT UNSIGNED NOT NULL,
    badge_id INT UNSIGNED NOT NULL,
    unlocked_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_user_badges_user
        FOREIGN KEY (user_id)
        REFERENCES users(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_user_badges_badge
        FOREIGN KEY (badge_id)
        REFERENCES badges(id)
        ON DELETE CASCADE,

    UNIQUE KEY uq_user_badge (user_id, badge_id),
    INDEX idx_user_badges_badge (badge_id)
) ENGINE=InnoDB;


-- =====================================================
-- 6. STARTER BADGES
-- =====================================================

INSERT INTO badges (
    code,
    name,
    description,
    criteria_type,
    threshold_value,
    icon_name
)
VALUES
(
    'FIRST_RUN',
    'First Run',
    'Complete your first running session.',
    'total_runs',
    1,
    'footprints'
),
(
    'TEN_K_FINISHER',
    '10K Finisher',
    'Reach 10 km in a single running session.',
    'single_run_distance',
    10,
    'medal'
),
(
    'FIFTY_K_CLUB',
    '50K Club',
    'Accumulate 50 km of total running distance.',
    'total_distance',
    50,
    'award'
),
(
    'HUNDRED_K_MILESTONE',
    '100K Milestone',
    'Accumulate 100 km of total running distance.',
    'total_distance',
    100,
    'trophy'
),
(
    'TEN_RUNS_STREAK',
    '10 Runs Streak',
    'Complete 10 running sessions.',
    'total_runs',
    10,
    'flame'
)
ON DUPLICATE KEY UPDATE
    name = VALUES(name),
    description = VALUES(description),
    criteria_type = VALUES(criteria_type),
    threshold_value = VALUES(threshold_value),
    icon_name = VALUES(icon_name);


-- =====================================================
-- END OF SCHEMA
-- =====================================================
