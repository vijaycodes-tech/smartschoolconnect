# SmartSchool Connect

A comprehensive unified communication and management platform for schools built with modern microservices architecture.

## Architecture Overview

### Backend - Java Spring Boot Microservices
- **API Gateway** (Port 8080) - Route management and load balancing
- **Eureka Server** (Port 8761) - Service discovery and registration
- **User Service** (Port 8081) - User authentication and management
- **Student Service** (Port 8082) - Student information and enrollment
- **Attendance Service** (Port 8083) - Attendance tracking and reporting
- **Assignment Service** (Port 8084) - Assignment creation and submission
- **Notification Service** (Port 8085) - Multi-channel communications

### Frontend - React with Redux
- **Modern React 18** with TypeScript
- **Redux Toolkit** for state management
- **React Router** for navigation
- **Tailwind CSS** for styling
- **Internationalization** (English, Hindi, Telugu)

### Database
- **PostgreSQL** - Separate databases for each microservice
- **Redis** - Caching and session management

## Tech Stack

| Layer | Technology |
|-------|------------|
| Backend | Java 17+ with Spring Boot 3.2 |
| Frontend | React 18 + Redux Toolkit + TypeScript |
| Database | PostgreSQL 15 |
| Caching | Redis 7 |
| Service Discovery | Netflix Eureka |
| API Gateway | Spring Cloud Gateway |
| Authentication | JWT-based Auth with RBAC |
| Containerization | Docker & Docker Compose |
| Build Tool | Maven |
| Code Quality | Lombok for cleaner code |

## Features

### Core Functionality
- **Role-Based Access Control** (Student, Teacher, Admin)
- **Attendance Management** with real-time tracking
- **Assignment System** with file uploads and submissions
- **Multi-channel Notifications**:
  - WhatsApp Business API
  - SMS Gateway (Textlocal, Fast2SMS)
  - Email notifications
  - Push notifications (Firebase)
  - IVR system (Exotel/AWS Connect)

### Advanced Features
- **Multilingual Support** (English, Hindi, Telugu)
- **Real-time Dashboard** with analytics
- **Microservices Architecture** for scalability
- **Circuit Breaker Pattern** for fault tolerance
- **Load Balancing** and service discovery
- **Container-ready** deployment

## Getting Started

### Prerequisites
- Java 17+
- Node.js 18+
- PostgreSQL 15+
- Maven 3.8+
- Docker & Docker Compose (optional)

### Local Development Setup

#### 1. Database Setup
```bash
# Create PostgreSQL databases
createdb ssc_db
createdb ssc_user_db
createdb ssc_student_db
createdb ssc_attendance_db
createdb ssc_assignment_db
createdb ssc_notification_db
```

#### 2. Backend Services

**Start Eureka Server:**
```bash
cd backend/eureka-server
mvn spring-boot:run
```

**Start API Gateway:**
```bash
cd backend
mvn spring-boot:run
```

**Start Individual Microservices:**
```bash
# User Service
cd backend/microservices/user-service
mvn spring-boot:run

# Student Service
cd backend/microservices/student-service
mvn spring-boot:run

# Attendance Service
cd backend/microservices/attendance-service
mvn spring-boot:run

# Assignment Service
cd backend/microservices/assignment-service
mvn spring-boot:run

# Notification Service
cd backend/microservices/notification-service
mvn spring-boot:run
```

#### 3. Frontend Setup
```bash
cd frontend
npm install
npm start
```

### Docker Deployment

**Start all services:**
```bash
cd backend
docker-compose up -d
```

**View logs:**
```bash
docker-compose logs -f
```

**Stop all services:**
```bash
docker-compose down
```

## API Documentation

Once the services are running, access the API documentation at:
- **API Gateway:** http://localhost:8080/swagger-ui.html
- **Eureka Dashboard:** http://localhost:8761

## Service Endpoints

| Service | Port | Health Check | Documentation |
|---------|------|--------------|---------------|
| API Gateway | 8080 | /actuator/health | /swagger-ui.html |
| Eureka Server | 8761 | /actuator/health | /eureka |
| User Service | 8081 | /actuator/health | /swagger-ui.html |
| Student Service | 8082 | /actuator/health | /swagger-ui.html |
| Attendance Service | 8083 | /actuator/health | /swagger-ui.html |
| Assignment Service | 8084 | /actuator/health | /swagger-ui.html |
| Notification Service | 8085 | /actuator/health | /swagger-ui.html |

## Environment Configuration

### Development (application-dev.properties)
```properties
# Database
spring.datasource.url=jdbc:postgresql://localhost:5432/ssc_db
spring.datasource.username=postgres
spring.datasource.password=postgres

# JWT
jwt.secret=your-secret-key
jwt.expiration=86400000

# External APIs
whatsapp.api.key=your-whatsapp-key
sms.api.key=your-sms-key
firebase.config.path=path/to/firebase-config.json
```

### Production (application-prod.properties)
```properties
# Database
spring.datasource.url=${DATABASE_URL}
spring.datasource.username=${DB_USERNAME}
spring.datasource.password=${DB_PASSWORD}

# JWT
jwt.secret=${JWT_SECRET}
jwt.expiration=86400000

# External APIs
whatsapp.api.key=${WHATSAPP_API_KEY}
sms.api.key=${SMS_API_KEY}
firebase.config.path=${FIREBASE_CONFIG_PATH}
```

## Testing

### Backend Testing
```bash
cd backend
mvn test

# Individual service testing
cd microservices/user-service
mvn test
```

### Frontend Testing
```bash
cd frontend
npm test
```

## Deployment

### Kubernetes Deployment (Optional)
```bash
# Apply Kubernetes configurations
kubectl apply -f k8s/

# Check deployment status
kubectl get pods
kubectl get services
```

### GitHub Actions CI/CD
The project includes GitHub Actions workflows for:
- Automated testing
- Docker image building
- Container registry push
- Kubernetes deployment

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Support

For support and questions:
- Create an issue in the GitHub repository
- Email: support@smartschoolconnect.com
- Documentation: [Wiki](../../wiki)

## Architecture Diagrams

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Frontend      │    │   API Gateway   │    │  Eureka Server  │
│   React App     │◄──►│   Port 8080     │◄──►│   Port 8761     │
│   Port 3000     │    │                 │    │                 │
└─────────────────┘    └─────────────────┘    └─────────────────┘
                                │
                ┌───────────────┼───────────────┐
                │               │               │
        ┌───────▼────┐  ┌──────▼─────┐  ┌──────▼──────┐
        │User Service│  │Student     │  │Attendance   │
        │Port 8081   │  │Service     │  │Service      │
        │            │  │Port 8082   │  │Port 8083    │
        └────────────┘  └────────────┘  └─────────────┘
                │               │               │
        ┌───────▼────┐  ┌──────▼─────┐  ┌──────▼──────┐
        │Assignment  │  │Notification│  │  PostgreSQL │
        │Service     │  │Service     │  │  Database   │
        │Port 8084   │  │Port 8085   │  │  Port 5432  │
        └────────────┘  └────────────┘  └─────────────┘
```

## Features by Role

### Student Dashboard
- View attendance records
- Submit assignments
- View grades and feedback
- Receive notifications
- Access course materials

### Teacher Dashboard
- Mark attendance
- Create and grade assignments
- Send announcements
- View class analytics
- Manage student records

### Admin Dashboard
- User management
- System analytics
- School-wide announcements
- Fee management
- Reports and insights