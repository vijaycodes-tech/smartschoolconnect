# SmartSchool Connect

## Overview
SmartSchool Connect is a comprehensive unified communication and management platform for schools. It provides hierarchical role-based dashboards for students, teachers, and multi-level administrators, facilitating management of attendance, assignments, grades, announcements, and school communications. The platform supports multilingual functionality (English, Hindi, Telugu) and integrates with external messaging services for comprehensive school-parent communication. The vision is to streamline school operations and enhance communication across all stakeholders.

## User Preferences
Preferred communication style: Simple, everyday language.
Tech Stack Preference: Java Spring Boot microservices with React frontend.
Code Style: Lombok for cleaner Java code, application.properties configuration files.
Design Preferences: Clean, professional design without complex color coding or animations. Simple, minimal interface focused on functionality.
UI/UX Requirements: No animated elements, minimal color variations, clean typography, standard button styles.

## System Architecture

### Current Implementation - Full-Stack JavaScript
The current implementation uses a modern full-stack JavaScript architecture:
-   **Backend**: Node.js with Express server and TypeScript
-   **Frontend**: React 18 with TypeScript for type safety
-   **Database**: PostgreSQL with Drizzle ORM
-   **Authentication**: Replit Auth with OpenID Connect
-   **UI Framework**: Tailwind CSS with shadcn/ui components
-   **State Management**: TanStack Query for server state management

### Planned Backend Architecture - Java Spring Boot Microservices
The target backend architecture will be built on microservices using Java Spring Boot. Key services include:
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

### Administrative Hierarchy & Dashboard Features
The system supports a 4-tier administrative hierarchy with comprehensive role-based dashboards:

#### Recent Updates (August 15, 2025)
- **Super Admin Dashboard Enhancements**: Implemented comprehensive search and filter system with 6 filter categories (User Type, Attendance Status, Assignment Status, Payment Status, Date Range, System Status)
- **Advanced Financial Management**: Enhanced with budget tracking, expense management, revenue forecasting, payment analytics, fee structure management, and comprehensive financial reporting features
- **Overdue Payment Tracking**: Added detailed overdue amount interlinking with drill-down capabilities showing student-specific overdue information categorized by timeframes (1-7 days, 8-15 days, 15+ days)
- **Automated Communication System**: Implemented WhatsApp messaging and IVR call features for overdue payment reminders with communication preferences tracking and follow-up history
- **Fee Structure & Pricing Management**: Created separate comprehensive tab with detailed payment plans, installment options, discount management, scholarship programs, and flexible payment methods configuration
- **Payment Management Removal**: Removed Payment Management section per user request and integrated functionality into enhanced financial management and new fee structure tab
- **Accounts Team Dashboard**: Created dedicated accounts team dashboard with class-specific rate structures, separate financial management for segregated accounting operations, payment tracking, overdue management, and automated communication features
- **Class-wise Fee Structure Management**: Implemented individual fee structures for each class/grade with separate tuition, activity, transport, and lunch fees, along with collection tracking and analytics
- **Non-Staff Expenses Management**: Added comprehensive expense management for transport expenses (fuel, maintenance, allowances), miscellaneous expenses (office supplies, maintenance, events), utilities (electricity, water, internet), equipment & technology expenses, and compliance & legal costs
- **Super Admin Access Control**: Restricted Accounts Dashboard access to Super Admin only for financial data segregation and security
- **Enterprise Controls for Super Admin**: Added advanced system management including database operations, security management, performance monitoring, multi-school branch management, system configuration, and emergency controls
- **Communication Analytics**: Added communication log tracking for WhatsApp messages, IVR calls, and email notifications with delivery status and parent engagement metrics
- **System Monitoring & Analytics**: Added platform analytics, usage statistics, system health monitoring, security compliance tracking, and advanced administrative controls
- **Confirmation Dialogs & UX Enhancement**: Implemented comprehensive confirmation dialogs and undo functionality across all dashboards for save/send operations
- **Clean Design Implementation**: Removed complex color coding and animations per user preference, implemented clean professional design system
- **User Experience Improvements**: Added data-testid attributes for better testing and user interaction feedback
- **Simplified UI**: Converted to minimal, functional interface with standard styling and no animated elements
- **Dashboard Streamlining**: Removed redundant Financial Management and Fee Structure & Pricing tabs from Super Admin dashboard, maintaining clean separation of concerns with dedicated Accounts Dashboard for financial operations
- **Leadership Structure Enhancement**: Redesigned Super Admin dashboard to reflect organizational hierarchy with Principals, Board Members, and Partnership Members as the leadership tier with appropriate institutional oversight capabilities
- **User Management Enhancement**: Added comprehensive User Management tab with advanced features for user operations, role management, analytics, communication, and data management tailored for leadership oversight

#### Teacher Dashboard Features (Latest Updates)
- **Teacher Recognition & Rewards (R&R)**: Badge system with achievements like Star Teacher, Excellence in Teaching, 100% Attendance Week, and Innovation Leader
- **Teacher Feedback Ratings**: Parent and student feedback system with 5-star ratings for Teaching Quality, Communication, Helpfulness, and Class Management
- **Professional Development**: Course tracking and Master Teacher certification progress
- **Teaching Impact Metrics**: Student pass rates, improvement tracking, and mentoring statistics
- **Weekly Goals Tracking**: Task management for lesson planning, grading, and parent meetings
- **Comprehensive Analytics**: Class performance trends, top performers, attendance patterns, and assignment completion rates
- **Lesson Planning Tools**: Create, organize, and manage lesson plans with templates for different subjects
- **Parent Communication**: Integrated messaging system with WhatsApp and app notifications
- **Attendance Management**: Both daily and period-wise attendance tracking modes
- **Assignment & Homework Management**: Create, distribute, and track student assignments

#### Hierarchy Structure
The Leadership tier consists of:
- **Principals**: School-level administrative leadership with oversight of daily operations, staff management, and academic decisions
- **Board Members**: Governance oversight with access to strategic planning, policy decisions, and institutional direction
- **Partnership Members**: External stakeholders and collaborators with access to partnership-specific data and collaborative tools

Leadership roles have multi-jurisdiction oversight and access to sensitive financial and compliance data. The system maintains strict data segregation across all role levels while providing appropriate access based on organizational responsibility.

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