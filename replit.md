# SmartSchool Connect

## Overview

SmartSchool Connect is a unified communication and management platform for schools built as a full-stack web application. The system provides role-based dashboards for students, teachers, and administrators to manage attendance, assignments, grades, announcements, and school communications. The platform supports multilingual functionality (English, Hindi, Telugu) and integrates with external messaging services for comprehensive school-parent communication.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **React + TypeScript**: Component-based UI with type safety
- **Wouter**: Lightweight client-side routing for SPA navigation
- **Tailwind CSS + shadcn/ui**: Utility-first styling with pre-built component library
- **TanStack Query**: Server state management and data fetching with caching
- **React Hook Form**: Form state management and validation
- **Internationalization**: Multi-language support for English, Hindi, and Telugu

### Backend Architecture
- **Express.js + TypeScript**: RESTful API server with type safety
- **Session-based Authentication**: Express sessions with PostgreSQL storage
- **Role-based Access Control**: Three user roles (student, teacher, admin) with different permissions
- **Microservice-ready**: Modular route structure supporting future service separation

### Database Design
- **PostgreSQL**: Primary database using Neon serverless
- **Drizzle ORM**: Type-safe database operations with schema migrations
- **Normalized Schema**: Separate tables for users, students, teachers, classes, assignments, attendance, grades, announcements, and messages
- **Relationship Management**: Proper foreign key constraints and relations between entities

### Authentication & Session Management
- **Replit Authentication**: OAuth-based authentication integration
- **PostgreSQL Session Store**: Persistent session storage using connect-pg-simple
- **JWT-based Authorization**: Token-based API access control
- **Role-based Routing**: Frontend route protection based on user roles

### Development & Build System
- **Vite**: Fast development server and build tool
- **ESBuild**: Production bundling for server-side code
- **TypeScript Configuration**: Shared types between client and server
- **Path Aliases**: Clean import paths using @ prefix

## External Dependencies

### Core Technologies
- **Neon Database**: Serverless PostgreSQL hosting
- **Replit Auth**: OAuth authentication provider
- **Node.js Runtime**: Server execution environment

### UI & Styling
- **Radix UI**: Headless UI components for accessibility
- **Tailwind CSS**: Utility-first CSS framework
- **Lucide Icons**: Consistent icon library

### Data Management
- **TanStack Query**: Server state synchronization
- **Drizzle ORM**: Type-safe database operations
- **Zod**: Runtime type validation and schema parsing

### Communication Services (Planned)
- **WhatsApp Business API**: Parent notifications
- **SMS Gateway**: Text message notifications
- **Firebase Cloud Messaging**: Push notifications
- **IVR Services**: Voice call notifications

### Development Tools
- **Vite Plugins**: Development enhancement tools
- **TypeScript**: Static type checking
- **ESLint/Prettier**: Code formatting and linting