# SmartSchool Connect - Java Microservices Backend

## Architecture Overview

This backend implements a comprehensive microservices architecture using Java 17+ Spring Boot with the following services:

### Core Infrastructure
- **Eureka Server** (Port 8761) - Service Discovery
- **API Gateway** (Port 8080) - Single entry point with load balancing
- **PostgreSQL** (Port 5432) - Database with separate schemas per service
- **Redis** (Port 6379) - Caching layer

### Business Microservices
- **User Service** (Port 8081) - Authentication and user management
- **Teacher Service** (Port 8082) - Teacher profiles and management
- **Student Service** (Port 8086) - Student information and enrollment
- **Attendance Service** (Port 8083) - Attendance tracking and reporting
- **Assignment Service** (Port 8084) - Assignment creation and submission
- **Notification Service** (Port 8085) - Multi-channel communications
- **Admin Service** (Port 8087) - Administrative dashboard and management

## Key Features
- **Lombok Integration** - Clean, boilerplate-free Java code
- **JPA/Hibernate** - Object-relational mapping with PostgreSQL
- **Service Discovery** - Automatic service registration with Eureka
- **Load Balancing** - Client-side load balancing with Spring Cloud
- **Configuration Management** - Externalized configuration with Spring Cloud Config
- **Health Monitoring** - Actuator endpoints for monitoring
- **Docker Support** - Containerized deployment with Docker Compose

## Quick Start

### Prerequisites
- Java 17+
- Maven 3.6+
- Docker & Docker Compose
- PostgreSQL (or use Docker setup)

### Setup and Run

1. **Make setup script executable:**
   ```bash
   chmod +x setup.sh
   ```

2. **Run the setup script:**
   ```bash
   ./setup.sh
   ```

3. **Start all services with Docker Compose:**
   ```bash
   docker-compose up --build
   ```

4. **Or run individual services for development:**
   ```bash
   # Start Eureka Server first
   cd eureka-server && mvn spring-boot:run

   # Start API Gateway
   cd api-gateway && mvn spring-boot:run

   # Start individual microservices
   cd microservices/user-service && mvn spring-boot:run
   cd microservices/teacher-service && mvn spring-boot:run
   cd microservices/student-service && mvn spring-boot:run
   ```

## Service URLs

### Development Environment
- **Eureka Dashboard**: http://localhost:8761
- **API Gateway**: http://localhost:8080
- **User Service**: http://localhost:8081/api/users
- **Teacher Service**: http://localhost:8082/api/teachers
- **Student Service**: http://localhost:8086/api/students
- **Attendance Service**: http://localhost:8083/api/attendance
- **Assignment Service**: http://localhost:8084/api/assignments
- **Notification Service**: http://localhost:8085/api/notifications
- **Admin Service**: http://localhost:8087/api/admin

### API Gateway Routes
All microservices are accessible through the API Gateway at http://localhost:8080:
- User operations: `http://localhost:8080/api/users/**`
- Teacher operations: `http://localhost:8080/api/teachers/**`
- Student operations: `http://localhost:8080/api/students/**`
- Attendance operations: `http://localhost:8080/api/attendance/**`
- Assignment operations: `http://localhost:8080/api/assignments/**`
- Notification operations: `http://localhost:8080/api/notifications/**`
- Admin operations: `http://localhost:8080/api/admin/**`

## Database Configuration

Each microservice has its own PostgreSQL database:
- `ssc_user_db` - User Service
- `ssc_teacher_db` - Teacher Service  
- `ssc_student_db` - Student Service
- `ssc_attendance_db` - Attendance Service
- `ssc_assignment_db` - Assignment Service
- `ssc_notification_db` - Notification Service
- `ssc_admin_db` - Admin Service

## Development

### Building Services
```bash
# Build all services
mvn clean package -DskipTests

# Build specific service
cd microservices/user-service
mvn clean package -DskipTests
```

### Testing
```bash
# Run tests for all services
mvn test

# Run tests for specific service
cd microservices/user-service
mvn test
```

### Monitoring

- **Eureka Dashboard**: http://localhost:8761 - View registered services
- **Health Endpoints**: Each service exposes `/actuator/health`
- **Service Discovery**: Services automatically register with Eureka

## Technology Stack

- **Java 17** - Programming language
- **Spring Boot 3.2** - Framework
- **Spring Cloud 2023** - Microservices infrastructure
- **Netflix Eureka** - Service discovery
- **Spring Cloud Gateway** - API Gateway
- **PostgreSQL 15** - Primary database
- **Redis** - Caching
- **Lombok** - Code generation
- **Maven** - Build tool
- **Docker** - Containerization

## Configuration Files

Each service uses `application.properties` for configuration:
- Database connections
- Eureka registration
- Service-specific settings
- Management endpoints

## Next Steps

1. Implement authentication and security
2. Add comprehensive logging and monitoring
3. Implement circuit breakers for resilience
4. Add API documentation with OpenAPI/Swagger
5. Set up CI/CD pipeline
6. Deploy to production environment