# SmartSchool Connect

## Overview

SmartSchool Connect is a comprehensive unified communication and management platform for schools built with modern microservices architecture. The system provides role-based dashboards for students, teachers, and administrators to manage attendance, assignments, grades, announcements, and school communications. The platform supports multilingual functionality (English, Hindi, Telugu) and integrates with external messaging services for comprehensive school-parent communication.

## User Preferences

Preferred communication style: Simple, everyday language.
Tech Stack Preference: Java Spring Boot microservices with React frontend.
Code Style: Lombok for cleaner Java code, application.properties configuration files.

## System Architecture

### Backend Architecture - Java Spring Boot Microservices
- **API Gateway** (Port 8080): Spring Cloud Gateway with load balancing and routing
- **Eureka Server** (Port 8761): Service discovery and registration
- **User Service** (Port 8081): User authentication and management
- **Student Service** (Port 8082): Student information and enrollment  
- **Teacher Service** (Port 8082): Teacher management and profiles
- **Attendance Service** (Port 8083): Attendance tracking and reporting
- **Assignment Service** (Port 8084): Assignment creation and submission
- **Notification Service** (Port 8085): Multi-channel communications (WhatsApp, SMS, Email, Push, IVR)

### Frontend Architecture - React with Redux
- **React 18 + TypeScript**: Component-based UI with type safety
- **Redux Toolkit**: Centralized state management with async actions
- **React Router**: Client-side routing for SPA navigation
- **Tailwind CSS**: Utility-first styling framework
- **React Query**: Server state management and caching
- **React Hook Form**: Form state management and validation
- **Internationalization**: Multi-language support for English, Hindi, and Telugu

### Database Design
- **PostgreSQL**: Separate databases for each microservice
- **Microservice Isolation**: Each service manages its own data
- **JPA/Hibernate**: ORM for database operations
- **Connection Pooling**: HikariCP for production-ready connections

### Authentication & Security
- **JWT-based Authentication**: Stateless token-based auth
- **Role-based Access Control**: Student, Teacher, Admin roles
- **Spring Security**: Comprehensive security framework
- **Circuit Breaker**: Resilience4j for fault tolerance

### Infrastructure & Deployment
- **Docker**: Containerized services
- **Docker Compose**: Local development orchestration
- **Maven**: Build and dependency management
- **Lombok**: Clean, boilerplate-free Java code

## External Dependencies

### Backend Technologies
- **Spring Boot 3.2**: Enterprise Java framework
- **Spring Cloud 2023**: Microservices infrastructure
- **Netflix Eureka**: Service discovery
- **PostgreSQL 15**: Primary database
- **Redis**: Caching and session storage
- **Maven**: Build tool

### Frontend Technologies
- **React 18**: Modern frontend framework
- **Redux Toolkit**: State management
- **TypeScript**: Type safety
- **Tailwind CSS**: Utility-first CSS

### Communication Services
- **WhatsApp Business API**: Parent notifications
- **SMS Gateway (Textlocal/Fast2SMS)**: Text notifications  
- **Firebase Cloud Messaging**: Push notifications
- **IVR Services (Exotel/AWS Connect)**: Voice notifications
- **SMTP Email**: Email notifications

### Development Tools
- **Lombok**: Clean Java code
- **Spring Boot DevTools**: Development utilities
- **Docker**: Containerization
- **Swagger/OpenAPI**: API documentation

## Recent Changes (December 2024)

### Architecture Migration
- **Migrated from Node.js/Express to Java Spring Boot microservices**
- **Implemented complete microservices architecture with service discovery**
- **Added Lombok for cleaner Java code**
- **Created application.properties files for environment-specific configuration**
- **Set up Docker containerization with docker-compose**

### Microservices Implementation
- **Created separate services for User, Student, Attendance, Assignment, and Notification management**
- **Implemented Eureka Server for service discovery**
- **Added API Gateway with Spring Cloud Gateway**
- **Integrated Circuit Breaker pattern with Resilience4j**

### Frontend Migration
- **Migrated from Wouter to React Router**
- **Implemented Redux Toolkit for state management**
- **Added comprehensive API service layer**
- **Created role-based authentication system**

### Database Architecture
- **Separated databases for each microservice**
- **Implemented JPA entities with proper relationships**  
- **Added connection pooling for production readiness**