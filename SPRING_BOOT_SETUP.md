# Spring Boot Microservices Setup Guide

## Overview
This guide explains how to set up and run the Spring Boot microservices backend that powers the SmartSchool Connect platform.

## Prerequisites
- Java 17 or higher
- Maven 3.6+
- Docker and Docker Compose
- PostgreSQL (if not using Docker)

## Architecture Overview
The system consists of the following microservices:
- **Eureka Server** (8761) - Service discovery
- **API Gateway** (8080) - Load balancing and routing
- **User Service** (8081) - User management and authentication
- **Teacher Service** (8082) - Teacher profiles and management
- **Student Service** (8083) - Student profiles and management
- **Assignment Service** (8084) - Assignment management
- **Attendance Service** (8085) - Attendance tracking
- **Notification Service** (8086) - Communication management
- **Admin Service** (8087) - Administrative functions

## Quick Start with Docker

### 1. Navigate to Backend Directory
```bash
cd backend
```

### 2. Start All Services
```bash
# Start all services with Docker Compose
docker-compose up -d

# Or start with logs visible
docker-compose up
```

### 3. Check Service Health
```bash
# Check all running services
docker-compose ps

# View logs for specific service
docker-compose logs teacher-service
```

### 4. Access Services
- Eureka Dashboard: http://localhost:8761
- API Gateway: http://localhost:8080
- Individual services: http://localhost:808{1-7}

## Manual Setup (Development)

### 1. Start Infrastructure Services
```bash
# Start PostgreSQL and Redis
docker-compose up postgres redis eureka-server -d
```

### 2. Build All Services
```bash
# From backend directory
mvn clean install
```

### 3. Start Services in Order

#### Start Eureka Server (if not using Docker)
```bash
cd eureka-server
mvn spring-boot:run
```

#### Start API Gateway
```bash
cd api-gateway
mvn spring-boot:run
```

#### Start Microservices
```bash
# Start each service in separate terminal
cd microservices/user-service && mvn spring-boot:run
cd microservices/teacher-service && mvn spring-boot:run
cd microservices/student-service && mvn spring-boot:run
cd microservices/assignment-service && mvn spring-boot:run
cd microservices/attendance-service && mvn spring-boot:run
cd microservices/notification-service && mvn spring-boot:run
cd microservices/admin-service && mvn spring-boot:run
```

## Database Setup

### Automatic Setup (Docker)
The Docker Compose configuration automatically creates the required databases:
- ssc_user_db
- ssc_teacher_db
- ssc_student_db
- ssc_assignment_db
- ssc_attendance_db
- ssc_notification_db
- ssc_admin_db

### Manual Database Setup
If not using Docker, create the databases manually:
```sql
CREATE DATABASE ssc_user_db;
CREATE DATABASE ssc_teacher_db;
CREATE DATABASE ssc_student_db;
CREATE DATABASE ssc_assignment_db;
CREATE DATABASE ssc_attendance_db;
CREATE DATABASE ssc_notification_db;
CREATE DATABASE ssc_admin_db;
```

## Environment Configuration

### Docker Environment
The Docker Compose file configures all necessary environment variables automatically.

### Manual Configuration
Set the following environment variables for each service:

```bash
# Database Configuration
SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5432/{service_db}
SPRING_DATASOURCE_USERNAME=postgres
SPRING_DATASOURCE_PASSWORD=postgres

# Eureka Configuration
EUREKA_CLIENT_SERVICE_URL_DEFAULTZONE=http://localhost:8761/eureka/

# Redis Configuration (for services that use it)
REDIS_HOST=localhost
REDIS_PORT=6379
```

## Frontend Integration

### Environment Variables
The Node.js frontend proxy requires these environment variables:
```bash
SPRING_BOOT_GATEWAY=http://localhost:8080
TEACHER_SERVICE_URL=http://localhost:8080/api/teachers
STUDENT_SERVICE_URL=http://localhost:8080/api/students
ASSIGNMENT_SERVICE_URL=http://localhost:8080/api/assignments
```

### API Endpoints
The frontend integrates with these main endpoints:

#### Teacher Dashboard
- `GET /api/teachers/user/{userId}` - Get teacher profile
- `GET /api/teachers/{teacherId}/dashboard` - Teacher dashboard data
- `GET /api/teachers/{teacherId}/classes` - Teacher's classes
- `GET /api/teachers/{teacherId}/performance` - Performance metrics

#### Student Dashboard
- `GET /api/students/user/{userId}` - Get student profile
- `GET /api/students/{studentId}/dashboard` - Student dashboard data
- `GET /api/students/{studentId}/assignments` - Student assignments
- `GET /api/students/{studentId}/attendance` - Attendance data
- `GET /api/students/{studentId}/grades` - Grade information

## Troubleshooting

### Common Issues

#### Services Not Connecting to Eureka
- Ensure Eureka server is running on port 8761
- Check network connectivity between services
- Verify EUREKA_CLIENT_SERVICE_URL_DEFAULTZONE is correctly set

#### Database Connection Errors
- Verify PostgreSQL is running and accessible
- Check database names and credentials
- Ensure databases are created

#### Port Conflicts
- Check if any ports (8080-8087, 8761) are already in use
- Modify docker-compose.yml port mappings if needed

#### Frontend Proxy Errors
- Ensure Spring Boot services are running
- Check SPRING_BOOT_GATEWAY environment variable
- Verify API Gateway is accessible on port 8080

### Health Checks
Each service provides health check endpoints:
- `GET /actuator/health` - Service health status
- `GET /actuator/info` - Service information

### Logs
View service logs using:
```bash
# Docker Compose
docker-compose logs [service-name]

# Individual service
tail -f logs/application.log
```

## Production Deployment

### Docker Swarm
```bash
docker stack deploy -c docker-compose.yml smartschool
```

### Kubernetes
Use the provided Kubernetes manifests in the `k8s/` directory:
```bash
kubectl apply -f k8s/
```

## Monitoring and Observability

### Eureka Dashboard
Access the Eureka dashboard at http://localhost:8761 to monitor service registration and health.

### Spring Boot Actuator
Each service exposes actuator endpoints for monitoring:
- `/actuator/health` - Health status
- `/actuator/metrics` - Metrics
- `/actuator/info` - Service information

## Security Considerations

### JWT Authentication
- Services use JWT tokens for authentication
- Tokens are validated at the API Gateway level
- Role-based access control is enforced

### Database Security
- Use strong passwords for database access
- Enable SSL for database connections in production
- Implement proper network segmentation

## Next Steps

1. **Start the services** using Docker Compose
2. **Verify connectivity** through the Eureka dashboard
3. **Test the APIs** using the frontend or API testing tools
4. **Monitor logs** for any errors or issues
5. **Scale services** as needed based on load

For any issues or questions, refer to the service-specific documentation in each microservice directory.