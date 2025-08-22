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
The system transitions from an initial full-stack JavaScript implementation (Node.js, Express, React, PostgreSQL with Drizzle ORM, Tailwind CSS, shadcn/ui) to a target Java Spring Boot microservices architecture.

The target backend architecture is built on Spring Boot microservices, including an API Gateway for load balancing and routing, and a Eureka Server for service discovery. Core services cover user management, student and teacher information, attendance, assignments, notifications, and administrative functions. Authentication is JWT-based using Spring Security with role-based access control (Student, Teacher, Admin, Super Admin). Resilience4j is used for circuit breaking. Services are containerized with Docker and orchestrated with Docker Compose. Maven manages builds and dependencies.

The frontend uses React 18 with TypeScript. State management is handled by Redux Toolkit and React Query. Tailwind CSS and shadcn/ui are used for styling. React Router manages client-side navigation. Multi-language support is implemented for English, Hindi, and Telugu. The system supports a 4-tier administrative hierarchy with comprehensive role-based dashboards.

### Feature Specifications
- **Digital Exam Marks & Progress Reports Management**: Comprehensive system for marks entry, progress report generation (with PDF and digital signatures), and parent acknowledgment via a dedicated portal.
- **Role-Based Auto-Approval System**: Configurable auto-approval rules for expenses based on user, category, and spending caps, integrating with expense workflows.
- **Comprehensive Expense Tracking**: Mobile-friendly quick fuel entry, daily/weekly expense tracking, and analytics dashboards with KPIs and charts.
- **Unified Financial Dashboard**: Single interface for fee collection, expense tracking, payment history, and analytics, supporting various payment methods.
- **Scalable Fee Collection Architecture**: Supports component-based, quarterly, and partial max payment structures configurable by schools based on size.
- **Teacher Dashboard Enhancements**: Includes teacher recognition (badges), feedback ratings, professional development tracking, teaching impact metrics, weekly goals, class analytics, lesson planning tools, integrated parent communication, and assignment management.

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