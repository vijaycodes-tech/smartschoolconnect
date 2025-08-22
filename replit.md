# SmartSchool Connect

## Overview
SmartSchool Connect is a comprehensive unified communication and management platform for schools, providing hierarchical role-based dashboards for students, teachers, and multi-level administrators. It streamlines the management of attendance, assignments, grades, announcements, and school communications. Key capabilities include a complete digital exam marks and progress reports management system, which digitalizes the workflow from subject teacher marks entry to parent acknowledgment, with PDF generation and automatic principal and class teacher digital signatures. The platform supports multilingual functionality (English, Hindi, Telugu) and integrates with external messaging services to enhance school-parent communication. The vision is to optimize school operations and improve communication among all stakeholders, supporting institutions from small schools to large multi-campus organizations.

## User Preferences
Preferred communication style: Simple, everyday language.
Tech Stack Preference: Java Spring Boot microservices with React frontend.
Code Style: Lombok for cleaner Java code, application.properties configuration files.
Design Preferences: Clean, professional design without complex color coding or animations. Simple, minimal interface focused on functionality.
UI/UX Requirements: No animated elements, minimal color variations, clean typography, standard button styles.

## System Architecture

### UI/UX Decisions
The platform features a clean, professional design with minimal color variations and clean typography. It avoids animated elements, focusing on functionality over aesthetics. Role-based dashboards are provided for Super Admin, Admin, Teacher, and Student, with dynamic routing and contextual quick actions. The UI includes interactive profile pictures, rewards & recognition badges, and enhanced search functionality. Dashboards are designed to be scalable for institutions of all sizes.

### Technical Implementation & Design
**Current Implementation:** Full end-to-end Spring Boot microservices integration with React frontend (August 2025)

**Latest Update:** Completed comprehensive Spring Boot services development with full dashboard integration - teacher service includes advanced analytics and performance tracking, student service includes learning patterns and academic analytics, user service includes activity tracking and engagement metrics. All services now provide production-ready endpoints with structured JSON responses optimized for React frontend integration (August 22, 2025)

The system features a complete Spring Boot microservices architecture with React frontend integration:

**Backend Architecture:**
- Spring Boot microservices: Teacher Service (8081), Student Service (8082), Assignment Service (8083), Attendance Service, Notification Service, Admin Service, User Service
- API Gateway (8080) for load balancing and routing with Eureka Server (8761) for service discovery
- PostgreSQL databases per service for data isolation, Redis for caching and session storage
- JWT-based authentication using Spring Security with role-based access control
- Docker containerization with Docker Compose orchestration
- Maven for build and dependency management

**Frontend Architecture:**
- React 18 with TypeScript and comprehensive dashboard components
- TanStack React Query for data fetching with Spring Boot API integration
- Tailwind CSS and shadcn/ui for styling with responsive design
- Wouter for client-side routing with role-based access control
- Complete teacher and student dashboard implementations with real-time data

**Integration Layer:**
- Node.js Express proxy server for authentication and API routing
- Comprehensive API endpoints with Spring Boot service integration
- Error handling and unauthorized access management
- Role-based routing and dashboard access control

### Feature Specifications
- **Complete Teacher Dashboard**: Comprehensive dashboard with class management, assignment tracking, performance analytics, attendance monitoring, student management, and quick action buttons for common tasks.
- **Complete Student Dashboard**: Student-focused interface with assignment tracking, grade monitoring, attendance analytics, subject performance, and upcoming deadline management.
- **Enhanced User Service Integration**: Full user management with dashboard-specific endpoints, activity tracking, profile statistics, and comprehensive user analytics that power the React dashboard components.
- **Spring Boot Microservices Integration**: Full backend integration with enhanced user-service, teacher-service, student-service, assignment-service, attendance-service, notification-service, and admin-service.
- **Real-time Data Synchronization**: Live data from Spring Boot services with proper error handling and authentication management.
- **Role-Based Dashboard Access**: Hierarchical access control with teacher and student specific functionalities and data views.
- **User Activity Tracking**: Comprehensive activity logging system with user behavior analytics, login tracking, and profile completeness scoring.
- **Dashboard Analytics**: Advanced user metrics including activity scores, profile completion rates, session tracking, and role-based statistics.
- **Performance Analytics**: Comprehensive performance tracking for both teachers and students with monthly trends and statistical analysis.
- **Assignment Management System**: Complete assignment lifecycle management from creation to grading with submission tracking and deadline management.
- **Digital Exam Marks & Progress Reports Management**: Comprehensive system for marks entry, progress report generation (with PDF and digital signatures), and parent acknowledgment via a dedicated portal.
- **Unified Financial Dashboard**: Single interface for fee collection, expense tracking, payment history, and analytics, supporting various payment methods.

### Database Design
Each microservice uses a separate PostgreSQL database for data isolation. JPA/Hibernate is used for ORM, and HikariCP for connection pooling. Redis is used for caching and session storage.

## External Dependencies

### Backend Technologies
- Spring Boot 3.2
- Spring Cloud 2023
- Netflix Eureka
- PostgreSQL 15
- Redis
- Maven

### Frontend Technologies
- React 18
- Redux Toolkit
- TypeScript
- Tailwind CSS

### Communication Services
- WhatsApp Business API
- SMS Gateway (e.g., Textlocal/Fast2SMS)
- Firebase Cloud Messaging
- IVR Services (e.g., Exotel/AWS Connect)
- SMTP Email