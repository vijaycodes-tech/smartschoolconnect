# SmartSchool Connect

## Overview
SmartSchool Connect is a comprehensive unified communication and management platform for schools. It provides hierarchical role-based dashboards for students, teachers, and multi-level administrators, facilitating management of attendance, assignments, grades, announcements, and school communications. The platform now includes a complete digital exam marks and progress reports management system that digitalizes the traditional workflow from subject teacher marks entry through class teacher compilation to parent acknowledgment, with PDF generation and automatic principal and class teacher digital signatures. The platform supports multilingual functionality (English, Hindi, Telugu) and integrates with external messaging services for comprehensive school-parent communication. The vision is to streamline school operations and enhance communication across all stakeholders.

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

#### Recent Updates (August 22, 2025)
- **Role-Based Auto-Approval System**: Implemented comprehensive auto-approval matrix allowing Admin/Super Admin to configure automatic approval rules per user × expense category with optional spending caps and two modes (Approve/Approve & Pay). Rules are evaluated at submission time with smallest cap taking precedence for multiple matching rules.
- **Quick Fuel Entry Interface**: Created mobile-friendly Quick Fuel form with automatic efficiency calculations including odometer tracking, liters, price per liter, distance calculation, km/L efficiency, and cost/km metrics. Form shows real-time auto-approval eligibility and integrates with expense workflow.
- **Daily/Weekly Expense Tracking**: Built comprehensive analytics dashboard with today's spend, weekly spend, week-over-week comparison, daily trend sparklines (14 days), category breakdowns, and fuel efficiency tracking by bus with professional KPI cards and charts.
- **Enhanced Approval Workflow**: Redesigned approval inbox to intelligently filter out auto-approved expenses, showing only items requiring manual approval with action buttons (Approve, Reject, Review). Added auto-approval status badges and rule information display.
- **Schema-Driven Expense Enhancement**: Extended expense schema with meta fields for category-specific data (fuel: odometer, liters, efficiency; maintenance: work type, service due; travel: locations, purpose) and auto-approval tracking fields (autoApprovalRuleId, isAutoApproved).
- **Professional ERP-Style Interface**: Upgraded ExpenseDashboard to 6-tab layout (Dashboard, Expenses, Daily/Weekly, Approvals, Auto Approvals, Reports) with enhanced filtering, search, quick actions, and comprehensive expense lifecycle management suitable for educational institutions from 100 to 7500+ students.
- **Sample Auto-Approval Data**: Added complete sample dataset including users, auto-approval matrix, recurring templates, and fuel expenses with efficiency metrics to demonstrate the full workflow and analytics capabilities of the enhanced system.

#### Previous Updates (August 16, 2025)
- **Digital Exam Marks Management System**: Implemented complete digital exam marks and progress reports management system with comprehensive workflow from subject teacher marks entry through class teacher compilation to parent acknowledgment
- **Progress Report Generation**: Added automated progress report generation with PDF creation and automatic digital signatures from principal and class teacher
- **Parent Digital Acknowledgment Portal**: Developed parent portal for viewing and digitally acknowledging progress reports with signature capture and feedback submission
- **Exam Management Dashboard**: Created comprehensive exam management interface for teachers with marks entry, progress report generation, and analytics features
- **Database Schema Enhancement**: Extended database schema with exam types, exams, student marks, progress reports, and parent acknowledgments tables with proper relationships
- **API Routes Implementation**: Added complete set of API endpoints for exam management, marks entry, progress report generation, and parent acknowledgment workflow
- **Teacher Dashboard Integration**: Enhanced teacher dashboard with direct access to exam management system via Quick Actions section
- **Multi-Institutional Analytics Enhancement**: Implemented comprehensive analytics dashboard for large educational institutions like NRI, Narayana, and Chaitanya with multi-campus management capabilities
- **Advanced Forecasting System**: Added 12-month student performance forecasting with predictive analytics, AI-powered insights, and trend analysis across all campuses
- **Class-wise & Division-wise Analytics**: Implemented detailed performance tracking by grade levels (LKG-Grade 12) and sections within each grade, including stream-wise analysis for senior secondary
- **Campus Performance Comparison**: Added real-time performance comparison across multiple campuses with detailed regional management for South, West, and North India operations
- **Multi-Level Administrative Hierarchy**: Enhanced dashboard for managing 24+ campuses across 8 states with hierarchical roles including Regional Directors, Campus Principals, and Academic Coordinators
- **Predictive Analytics Suite**: Integrated AI-powered performance prediction, enrollment forecasting, risk analysis, and comparative benchmarking against market competitors
- **Real-time Institutional Insights**: Added live analytics dashboard with daily highlights, monthly summaries, and alert management for performance, attendance, and system issues
- **Enhanced User Management**: Comprehensive user management system with 6 main categories covering user operations, role permissions, security, analytics, communication, and data management
- **Enterprise Controls for Leadership**: Advanced system management for Principals, Board Members, and Partnership Members with database operations, security management, and multi-school branch oversight
- **Regional & Cross-Campus Operations**: Unified curriculum management, resource sharing capabilities, and quality standards maintenance across all institutional branches
- **Student Distribution Analytics**: Detailed enrollment tracking across grade levels with 45,680+ students managed across multiple campuses and educational streams
- **Teacher Performance Analytics**: Comprehensive teacher effectiveness measurement with impact analysis on student outcomes and curriculum effectiveness evaluation
- **Student Dashboard Quick Actions**: Removed Quick Actions section from Student Dashboard per user request for cleaner interface
- **Teacher Dashboard Quick Actions**: Streamlined Quick Actions with 10 essential daily teaching tools including assignment creation, attendance marking, grading, lesson planning, parent communication, class analytics, homework assignment, parent meetings, resource access, and classroom management tools. Removed redundant exam scheduling and student progress tracking as these are now comprehensively handled in the dedicated Exam Management system
- **Scalable Dashboard Design**: Both dashboards designed to work seamlessly from small schools to large corporate-level educational institutions with full functionality and professional clean design
- **Unified Financial Dashboard**: Created single comprehensive financial management dashboard consolidating all fee collection, expense tracking, payment history, and analytics into one interface. Replaced separate accounts, fee-management, and overdue-payment dashboards with unified solution at /financial-dashboard route
- **Complete Cashier Interface**: Integrated full payment collection workflow with detailed student fee breakdowns, multiple payment methods (Cash, UPI, Bank Transfer, Cheque, Online, Card), receipt generation, and real-time financial tracking
- **Comprehensive Analytics**: Built-in charts for monthly collection trends, payment method distribution, expense categories, and financial performance metrics with responsive design
- **Financial Analytics Dashboard**: Implemented interactive charts with collection trends, payment method distribution, fee category performance, and expense analytics using Recharts for comprehensive financial oversight
- **Scalable Fee Collection Architecture**: Designed system to handle different institution sizes from 100-student micro schools to 7500+ student corporate-level institutions with appropriate financial management features for each scale
- **School-Specific Payment Structure Configuration (Latest)**: Implemented comprehensive payment structure selector allowing schools to configure their fee collection approach for each academic year based on school size and requirements. Added three payment structure types: Component-Based (traditional), Quarterly (scheduled payments), and Partial Max (flexible payments)
- **Enhanced Payment Collection System**: Created dynamic payment collection interface that automatically adapts based on the selected payment structure, with automatic structure detection, payment allocation, and additional fees management for unexpected charges during academic year
- **Payment Structure Management**: Built PaymentStructureSelector component with school categorization (Micro, Small, Medium, Large, Corporate) and intelligent recommendations based on student count, with comprehensive pros/cons analysis and implementation guidance for each structure type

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