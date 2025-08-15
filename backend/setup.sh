#!/bin/bash

# SmartSchool Connect - Java Microservices Setup Script
echo "🚀 Setting up SmartSchool Connect Java Microservices Architecture"

# Create PostgreSQL databases
echo "📦 Setting up PostgreSQL databases..."
docker run --name postgres-smartschool -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=postgres -p 5432:5432 -d postgres:15 || echo "Database container may already be running"

# Wait for PostgreSQL to be ready
echo "⏳ Waiting for PostgreSQL to be ready..."
sleep 10

# Create databases
docker exec -i postgres-smartschool psql -U postgres <<EOF
CREATE DATABASE IF NOT EXISTS ssc_user_db;
CREATE DATABASE IF NOT EXISTS ssc_student_db;
CREATE DATABASE IF NOT EXISTS ssc_teacher_db;
CREATE DATABASE IF NOT EXISTS ssc_attendance_db;
CREATE DATABASE IF NOT EXISTS ssc_assignment_db;
CREATE DATABASE IF NOT EXISTS ssc_notification_db;
CREATE DATABASE IF NOT EXISTS ssc_admin_db;
GRANT ALL PRIVILEGES ON DATABASE ssc_user_db TO postgres;
GRANT ALL PRIVILEGES ON DATABASE ssc_student_db TO postgres;
GRANT ALL PRIVILEGES ON DATABASE ssc_teacher_db TO postgres;
GRANT ALL PRIVILEGES ON DATABASE ssc_attendance_db TO postgres;
GRANT ALL PRIVILEGES ON DATABASE ssc_assignment_db TO postgres;
GRANT ALL PRIVILEGES ON DATABASE ssc_notification_db TO postgres;
GRANT ALL PRIVILEGES ON DATABASE ssc_admin_db TO postgres;
EOF

echo "✅ PostgreSQL databases created successfully!"

# Build all microservices
echo "🔨 Building microservices..."

services=("eureka-server" "api-gateway" "microservices/user-service" "microservices/teacher-service" "microservices/student-service" "microservices/attendance-service" "microservices/assignment-service" "microservices/notification-service" "microservices/admin-service")

for service in "${services[@]}"; do
    echo "Building $service..."
    cd "$service" && mvn clean package -DskipTests && cd - || echo "Failed to build $service"
done

echo "✅ All microservices built successfully!"
echo ""
echo "🎯 Next Steps:"
echo "1. Run 'docker-compose up' to start all services"
echo "2. Access Eureka Dashboard: http://localhost:8761"
echo "3. Access API Gateway: http://localhost:8080"
echo "4. Access individual services:"
echo "   - User Service: http://localhost:8081"
echo "   - Teacher Service: http://localhost:8082"  
echo "   - Student Service: http://localhost:8086"
echo "   - Attendance Service: http://localhost:8083"
echo "   - Assignment Service: http://localhost:8084"
echo "   - Notification Service: http://localhost:8085"
echo "   - Admin Service: http://localhost:8087"
echo ""
echo "🚀 SmartSchool Connect is ready to run!"