-- SmartSchool Connect Database Initialization Script
-- Creates all necessary databases for microservices

-- User Service Database
CREATE DATABASE IF NOT EXISTS ssc_user_db;

-- Teacher Service Database  
CREATE DATABASE IF NOT EXISTS ssc_teacher_db;

-- Student Service Database
CREATE DATABASE IF NOT EXISTS ssc_student_db;

-- Attendance Service Database
CREATE DATABASE IF NOT EXISTS ssc_attendance_db;

-- Assignment Service Database
CREATE DATABASE IF NOT EXISTS ssc_assignment_db;

-- Notification Service Database
CREATE DATABASE IF NOT EXISTS ssc_notification_db;

-- Admin Service Database
CREATE DATABASE IF NOT EXISTS ssc_admin_db;

-- Grant permissions
GRANT ALL PRIVILEGES ON DATABASE ssc_user_db TO postgres;
GRANT ALL PRIVILEGES ON DATABASE ssc_teacher_db TO postgres;
GRANT ALL PRIVILEGES ON DATABASE ssc_student_db TO postgres;
GRANT ALL PRIVILEGES ON DATABASE ssc_attendance_db TO postgres;
GRANT ALL PRIVILEGES ON DATABASE ssc_assignment_db TO postgres;
GRANT ALL PRIVILEGES ON DATABASE ssc_notification_db TO postgres;
GRANT ALL PRIVILEGES ON DATABASE ssc_admin_db TO postgres;