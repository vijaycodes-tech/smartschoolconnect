-- Initialize multiple databases for microservices
CREATE DATABASE IF NOT EXISTS ssc_user_db;
CREATE DATABASE IF NOT EXISTS ssc_student_db;
CREATE DATABASE IF NOT EXISTS ssc_teacher_db;
CREATE DATABASE IF NOT EXISTS ssc_attendance_db;
CREATE DATABASE IF NOT EXISTS ssc_assignment_db;
CREATE DATABASE IF NOT EXISTS ssc_notification_db;

-- Grant permissions
GRANT ALL PRIVILEGES ON DATABASE ssc_user_db TO postgres;
GRANT ALL PRIVILEGES ON DATABASE ssc_student_db TO postgres;
GRANT ALL PRIVILEGES ON DATABASE ssc_teacher_db TO postgres;
GRANT ALL PRIVILEGES ON DATABASE ssc_attendance_db TO postgres;
GRANT ALL PRIVILEGES ON DATABASE ssc_assignment_db TO postgres;
GRANT ALL PRIVILEGES ON DATABASE ssc_notification_db TO postgres;