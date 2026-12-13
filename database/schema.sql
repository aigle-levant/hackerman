-- Hackathon Management System - Database Schema
-- Target: MySQL 8.0+

CREATE DATABASE IF NOT EXISTS hackathon_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE hackathon_db;

-- 1. Hackathons table
CREATE TABLE IF NOT EXISTS hackathons (
    hackathon_id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    description TEXT NOT NULL,
    location VARCHAR(200) NOT NULL,
    country VARCHAR(100) NULL,
    city VARCHAR(100) NULL,
    theme VARCHAR(100) NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    registration_deadline DATE NOT NULL,
    max_team_size INT NOT NULL,
    CONSTRAINT chk_hackathon_dates CHECK (end_date >= start_date),
    CONSTRAINT chk_max_team_size CHECK (max_team_size >= 1),
    INDEX idx_hackathons_start_date (start_date),
    INDEX idx_hackathons_reg_deadline (registration_deadline)
) ENGINE=InnoDB;

-- 2. Teams table
CREATE TABLE IF NOT EXISTS teams (
    team_id INT AUTO_INCREMENT PRIMARY KEY,
    hackathon_id INT NOT NULL,
    team_name VARCHAR(150) NOT NULL,
    leader_name VARCHAR(100) NOT NULL,
    leader_email VARCHAR(150) NOT NULL,
    registered_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_teams_hackathon
        FOREIGN KEY (hackathon_id)
        REFERENCES hackathons(hackathon_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    CONSTRAINT uq_hackathon_team_name
        UNIQUE (hackathon_id, team_name),
    INDEX idx_teams_hackathon_id (hackathon_id)
) ENGINE=InnoDB;

-- 3. Team members table
CREATE TABLE IF NOT EXISTS team_members (
    member_id INT AUTO_INCREMENT PRIMARY KEY,
    team_id INT NOT NULL,
    member_name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL,
    CONSTRAINT fk_members_team
        FOREIGN KEY (team_id)
        REFERENCES teams(team_id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    INDEX idx_team_members_team_id (team_id)
) ENGINE=InnoDB;
