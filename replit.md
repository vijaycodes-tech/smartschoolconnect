# SmartSchool Connect

## Overview
SmartSchool Connect is a comprehensive unified communication and management platform for schools. It provides hierarchical role-based dashboards for students, teachers, and multi-level administrators, facilitating management of attendance, assignments, grades, announcements, and school communications. The platform supports multilingual functionality (English, Hindi, Telugu) and integrates with external messaging services for comprehensive school-parent communication. The vision is to streamline school operations and enhance communication across all stakeholders.

## User Preferences
Preferred communication style: Simple, everyday language.
Tech Stack Preference: Java Spring Boot microservices with React frontend.
Code Style: Lombok for cleaner Java code, application.properties configuration files.

## System Architecture

### Backend Architecture - Java Spring Boot Microservices
The backend is built on a microservices architecture using Java Spring Boot. Key services include:
-   **API Gateway**: Handles load balancing and routing.
-   **Eureka Server**: Provides service discovery and registration.
-   **User Service**: Manages user authentication and user profiles.
-   **Student Service**: Manages student information and enrollment.
-   **Teacher Service**: Manages teacher information and profiles.
-   **Attendance Service**: Tracks and reports attendance.
-   **Assignment Service**: Manages assignment creation and submissions.
-   **Notification Service**: Handles multi-channel communications.
-   **Admin Service**: Manages administrative functions and system monitoring.
Authentication is JWT-based with Spring Security and role-based access control (Student, Teacher, Admin, Super Admin). Resilience4j is used for circuit breaking. Services are containerized with Docker and orchestrated with Docker Compose for local development. Maven is used for build and dependency management.

### Frontend Architecture - React with Redux
The frontend is developed using React 18 with TypeScript for type safety.
-   **State Management**: Redux Toolkit for centralized state management, React Query for server state management and caching.
-   **UI/UX**: Tailwind CSS for utility-first styling and shadcn/ui for modern UI components. Recharts is used for data visualization.
-   **Routing**: React Router for client-side navigation and protected routes based on user roles.
-   **Internationalization**: Multi-language support for English, Hindi, and Telugu.
-   **Dashboard Design**: Role-based dashboards for Super Admin, Admin, Teacher, and Student with dynamic routing and contextual quick actions. UI includes features like interactive profile pictures, rewards & recognition badges, and enhanced search functionality.

### Database Design
-   **PostgreSQL**: Each microservice utilizes a separate PostgreSQL database, ensuring data isolation.
-   **ORM**: JPA/Hibernate for database operations.
-   **Connection Pooling**: HikariCP for robust database connections.

### Administrative Hierarchy
The system supports a 4-tier administrative hierarchy: Super Admin, Admin, Teacher, and Student, with distinct data access and functionalities. Super Admins have multi-jurisdiction oversight (school, district, state, national) and access to sensitive financial and compliance data.

## External Dependencies

### Backend Technologies
-   Spring Boot 3.2
-   Spring Cloud 2023
-   Netflix Eureka
-   PostgreSQL 15
-   Redis (for caching and session storage)
-   Maven

### Frontend Technologies
-   React 18
-   Redux Toolkit
-   TypeScript
-   Tailwind CSS

### Communication Services
-   WhatsApp Business API
-   SMS Gateway (e.g., Textlocal/Fast2SMS)
-   Firebase Cloud Messaging (for push notifications)
-   IVR Services (e.g., Exotel/AWS Connect)
-   SMTP Email

### Development Tools
-   Lombok
-   Spring Boot DevTools
-   Docker
-   Swagger/OpenAPI (for API documentation)