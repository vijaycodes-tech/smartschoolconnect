# SmartSchool Connect

## Overview

SmartSchool Connect is a comprehensive unified communication and management platform for schools built with modern microservices architecture. The system provides hierarchical role-based dashboards for students, teachers, and multi-level administrators to manage attendance, assignments, grades, announcements, and school communications. The platform supports multilingual functionality (English, Hindi, Telugu) and integrates with external messaging services for comprehensive school-parent communication.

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

## Recent Changes (January 2025)

### Advanced Multi-Class Teacher Dashboard System Implementation ✅ (Latest)
- **Removed Duplicate Quick Actions:** Fixed UI issue with duplicate Quick Actions sections highlighted by user
- **Advanced Multi-Class Attendance System:** Comprehensive attendance tracking system for teachers managing multiple classes
  - ✅ Per-Class Attendance Mode: Individual tracking for each class period with time-based differentiation
  - ✅ Daily vs Per-Class Attendance: Teachers can choose between daily attendance or per-class period tracking
  - ✅ Cross-Class Pattern Analysis: System identifies students with attendance pattern issues across multiple classes
  - ✅ Period-by-Period Tracking: Previous period attendance visible during current attendance marking
  - ✅ Multi-Class Status Dashboard: Real-time view of attendance completion across all teacher's classes
- **Enhanced Assignment Creation:** Full dialog with class selection, file attachments, due dates, and automatic notifications
- **Homework Management System:** Complete homework tab with image upload, WhatsApp/app distribution, and student contact management
- **Parent Messages Integration:** Dedicated parent communication system with student ID linking and urgency indicators
- **User-Friendly Attendance Design:** All students pre-marked present by default, teachers only uncheck absentees
- **Multi-Class Teacher Differentiation:** Clear class selection dropdowns and status indicators throughout all features

### Hierarchical Multi-Dashboard Access System Implementation ✅
- **Complete Hierarchical Role-Based Dashboard Access:** Implemented comprehensive multi-dashboard system
  - ✅ Super Admin: Full access to Super Admin + Admin + Teacher + Student dashboards with read/edit permissions
  - ✅ Admin: Access to Admin + Teacher + Student dashboards with read/edit permissions  
  - ✅ Teacher: Access to Teacher + Student dashboards with read/edit permissions
  - ✅ Student: Access to Student dashboard only with read/edit permissions
  - ✅ Users maintain their own credentials while accessing lower-level dashboards
  - ✅ Created MultiDashboardAccess component with clean tabbed interface
  - ✅ Separate tabs for "Dashboard Selection" and "Access Information" 
  - ✅ Updated App.tsx routing to support hierarchical access patterns
  - ✅ Simplified status indicators to just "Active/Inactive" across all roles
  - ✅ Clean role names (e.g., "Super Admin Dashboard" not "System Administrator")
  - ✅ Removed clutter from individual dashboards for cleaner interface

### Comprehensive Dashboard Enhancements Implementation ✅
- **Enhanced User Status Display Across All Dashboards:** Implemented real-time user status indicators
  - ✅ Student Dashboard: Present/Absent status with attendance-based schedule adjustments
  - ✅ Teacher Dashboard: Active/Inactive status with teaching tools availability control
  - ✅ Admin Dashboard: Active/Inactive status with administrative control availability
  - ✅ Super Admin Dashboard: Active/Inactive status with sensitive data access controls
  - ✅ Dynamic status icons (CheckCircle/XCircle) with color-coded indicators (green/red)
  - ✅ Status-based functionality restrictions (buttons disabled when inactive/absent)

- **Advanced Search Functionality:** Role-based search capabilities tailored to each user level
  - ✅ Student Search: Student ID, Name, Teacher ID, Teacher Name focused search
  - ✅ Teacher Search: Student & Teacher comprehensive search with filtering options
  - ✅ Admin Search: System-wide search across users, students, teachers, assignments, attendance records, system logs
  - ✅ Super Admin Search: Global system search including sensitive data (government subsidies, tax liabilities, multi-school data)
  - ✅ Search result notifications and filtering capabilities for each role
  - ✅ Sensitive data access warnings for Super Admin search functionality

- **Enhanced User Interface & Experience:** Improved dashboard headers and quick actions
  - ✅ User name display in dashboard titles for all roles (Student, Teacher, Admin, Super Admin)
  - ✅ Role-specific status badges and privilege indicators
  - ✅ Attendance-based schedule adjustments for students (disabled when absent)
  - ✅ Fee Management quick access button for students
  - ✅ Enhanced quick actions with contextual availability based on user status
  - ✅ Sensitive data access indicators for Super Admin with security warnings

### Data Segregation & Service Separation Implementation ✅
- **Strict Admin/Super Admin Data Separation:** Implemented complete service-level isolation
  - ✅ Separate API endpoints: `/api/admin/*` vs `/api/super-admin/*` 
  - ✅ Role-based data access: Admins see school-level only, Super Admins see multi-jurisdiction
  - ✅ Sensitive data protection: Government subsidies, tax liabilities, multi-school data hidden from admins
  - ✅ Jurisdiction-aware scaling: District (25x), State (500x), National (10000x) data for super admins only
  - ✅ Fee Management segregation: Complete separation of admin vs super admin fee analytics
  - ✅ Enhanced role validation: Strict user role checking prevents cross-access
  - ✅ UI differentiation: Different dashboard titles and data display based on user role
  - ✅ Sensitive data warnings: Clear indicators when super admin accesses confidential information

### Enhanced Multi-Level Administrative System ✅
- **Hierarchical Super Admin Implementation:** Complete 4-tier administrative hierarchy (super_admin, admin, teacher, student)
  - ✅ Enhanced Super Admin Dashboard with multi-level jurisdiction support (school/district/state/national)
  - ✅ Financial Management with scaled analytics based on administrative level
  - ✅ Multi-Level Administration panel for creating and managing sub-administrators
  - ✅ Advanced permission management system with granular control
  - ✅ System & Compliance monitoring with detailed health checks
  - ✅ Advanced Analytics tab with multi-level performance insights
  - ✅ Backend API routes for higher administration management
  - ✅ Enhanced user schema with adminLevel and permissions array fields
  - ✅ Jurisdiction-aware statistics scaling (1x school, 25x district, 500x state, 10000x national)

### Complete Full-Stack Integration Implementation ✅
- **Frontend Dashboard Implementation:** Complete role-based dashboards for all user types
  - ✅ Super Admin Dashboard - Multi-level jurisdiction management, payment oversight, compliance monitoring
  - ✅ Admin Dashboard - Comprehensive system monitoring, user management, analytics with charts
  - ✅ Teacher Dashboard - Class management, assignment creation, attendance tracking, grade management
  - ✅ Student Dashboard - Academic performance tracking, assignment management, attendance view
  - ✅ Role-based routing with React Router and protected routes
  - ✅ Complete API integration layer with proper response parsing
  - ✅ Real-time data visualization with Recharts for analytics
  - ✅ Dynamic role-based access - users automatically routed to appropriate dashboard based on login credentials

### API Integration Layer ✅
- **Complete API Client:** Full TypeScript API integration
  - ✅ Dashboard API with system health monitoring and quick stats
  - ✅ User API with authentication, registration, and role management
  - ✅ Teacher API with class management and profile handling
  - ✅ Student API with enrollment and academic tracking
  - ✅ Assignment API with creation, submission, and grading workflows
  - ✅ Attendance API with tracking, reporting, and statistics
  - ✅ Notification API with multi-channel delivery and status tracking
  - ✅ Proper response parsing with error handling for all endpoints

### Backend Microservices Architecture ✅
- **Successfully implemented all Java Spring Boot microservices:**
  - ✅ User Service (Port 8081) - Complete with JWT authentication and RBAC
  - ✅ Teacher Service (Port 8082) - Full teacher management with subjects and classes
  - ✅ Student Service (Port 8086) - Complete student profiles with guardian information
  - ✅ Attendance Service (Port 8083) - Complete attendance tracking with analytics
  - ✅ Assignment Service (Port 8084) - Full assignment lifecycle with submissions
  - ✅ Notification Service (Port 8085) - Multi-channel notifications with delivery tracking
  - ✅ Admin Service (Port 8087) - Complete admin dashboard with system monitoring
  - ✅ Eureka Server (Port 8761) - Service discovery fully configured
  - ✅ API Gateway (Port 8080) - Complete routing and load balancing

### Production-Ready Features ✅
- **Security Implementation:** JWT-based authentication with Spring Security
- **Database Integration:** PostgreSQL with proper schema design and relationships
- **Docker Containerization:** Complete Docker Compose setup for all services
- **Health Monitoring:** Actuator endpoints and system health checks
- **Error Handling:** Comprehensive exception handling across all layers
- **Data Validation:** Input validation with proper DTO patterns
- **CORS Configuration:** Cross-origin requests properly configured

### Frontend Architecture ✅
- **React 18 + TypeScript:** Modern component architecture with type safety
- **TanStack Query:** Server state management with caching and error handling
- **Tailwind CSS + shadcn/ui:** Modern UI components with responsive design
- **Recharts Integration:** Interactive charts for data visualization
- **Role-based Access Control:** Dynamic routing based on user credentials (Student/Teacher/Admin)
- **Flexible Authentication:** Users can access different roles based on their login credentials
- **Protected Routes:** Automatic redirection to appropriate dashboard based on user role