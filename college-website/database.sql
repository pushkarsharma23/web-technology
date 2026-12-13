-- ==========================================================
-- database.sql  -  import this file in phpMyAdmin
--   phpMyAdmin -> Import -> choose this file -> Go
-- (or create the database/table by hand with the same names)
-- ==========================================================

CREATE DATABASE IF NOT EXISTS college_db
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE college_db;

CREATE TABLE IF NOT EXISTS admissions (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,   -- Primary key, auto increment
  student_name  VARCHAR(60)  NOT NULL,                  -- Student's name
  roll_number   VARCHAR(20)  NOT NULL,                  -- Student's roll number
  email         VARCHAR(100) NOT NULL,                  -- Email address
  mobile        CHAR(10)     NOT NULL,                  -- Mobile number
  course        VARCHAR(20)  NOT NULL,                  -- Selected course
  gender        VARCHAR(10)  NOT NULL,                  -- Gender
  PRIMARY KEY (id),
  UNIQUE KEY uq_roll_number (roll_number),              -- no duplicate roll numbers
  UNIQUE KEY uq_email (email)                           -- no duplicate emails
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Two sample rows so the admin table is not empty on your first demo
INSERT IGNORE INTO admissions (student_name, roll_number, email, mobile, course, gender) VALUES
  ('Riya Gupta',   '2512052', 'riya@example.com',  '9876500052', 'B.Tech', 'Female'),
  ('Kabir Singh',  '2512053', 'kabir@example.com', '9876500053', 'BCA',    'Male');
