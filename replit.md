# Trading Journal Application

## Overview

This is a professional trading journal application designed to help traders track, analyze, and improve their trading performance. The application provides comprehensive tools for recording trades, calculating risk, analyzing patterns, managing broker integrations, and tracking productivity through reminders, checklists, and notes.

The system is built as a full-stack TypeScript application with a React frontend and Express backend, using PostgreSQL as the database. It supports features like trade journaling, statistical analysis, emotional tracking, custom metrics, broker integration (including Interactive Brokers), and productivity tools.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Language**
- React 18 with TypeScript for type safety and modern component patterns
- Vite as the build tool and development server for fast refresh and optimized builds

**Routing**
- Wouter for lightweight client-side routing
- Lazy loading of page components with React Suspense to improve initial load time
- Protected routes using custom authentication wrapper

**State Management**
- TanStack Query (React Query) for server state management, caching, and synchronization
- Custom hooks pattern for encapsulating business logic and API interactions
- React Context API for authentication state

**Form Handling**
- React Hook Form for performant form state management
- Zod schema validation integrated with form validation
- Type-safe form data with TypeScript

**UI Components**
- Shadcn/UI component library built on Radix UI primitives for accessibility
- Tailwind CSS for utility-first styling with custom theme configuration
- Recharts for data visualization and trading statistics
- Lucide React icons for consistent iconography

**Code Organization**
- Pages in `/client/src/pages` using lazy loading
- Reusable components in `/client/src/components`
- Custom hooks in `/client/src/hooks` for API interactions and utilities
- Shared types and schemas in `/shared/schema.ts`

### Backend Architecture

**Framework & Runtime**
- Express.js on Node.js for the HTTP server
- TypeScript for type safety across the entire backend
- ESM module system for modern JavaScript features

**Authentication & Sessions**
- Passport.js with LocalStrategy for username/password authentication
- Express sessions stored in PostgreSQL using connect-pg-simple
- Password hashing using Node's built-in scrypt with salt
- Password reset flow with email verification tokens

**Database Layer**
- PostgreSQL as the primary database
- Drizzle ORM for type-safe database queries and schema management
- Neon serverless driver for PostgreSQL connection pooling
- Database migrations managed through Drizzle Kit

**API Design**
- RESTful API endpoints under `/api` prefix
- Request/response logging middleware for debugging
- Error handling with appropriate HTTP status codes
- Type-safe request validation using Zod schemas

**Code Organization**
- Route handlers in `/server/routes.ts` and modular route files
- Database storage abstraction in `/server/storage.ts` and `/server/db/pgStorage.ts`
- Service layer for external integrations in `/server/services`
- Shared schema definitions in `/shared/schema.ts`

### Data Storage

**Database Schema**
- Users table with authentication and profile information
- Trades table for recording trading operations with detailed metrics
- Settings table for user preferences and account configuration
- Trading goals for tracking objectives and progress
- Custom metrics and dashboards for personalized analytics
- Broker integrations for connecting to external trading platforms
- Imported trades for synchronizing data from brokers
- Productivity tables: reminders, checklists, quick notes

**Data Validation**
- Zod schemas defined in shared layer for consistency
- Server-side validation before database operations
- Client-side validation in forms for immediate user feedback

**Storage Pattern**
- Repository pattern through PgStorage class
- Separation of concerns between routes, storage, and database
- Type-safe interfaces for all storage operations

### External Dependencies

**Third-Party Services**
- SendGrid for transactional email (password resets, notifications)
- Interactive Brokers API for broker integration and trade synchronization
- Neon serverless PostgreSQL for database hosting

**Key NPM Packages**
- `@tanstack/react-query` - Server state management
- `drizzle-orm` - Type-safe ORM
- `@neondatabase/serverless` - PostgreSQL driver
- `express` - Web server framework
- `passport` - Authentication middleware
- `zod` - Schema validation
- `axios` - HTTP client for external APIs
- `multer` - File upload handling
- `@radix-ui/*` - Accessible UI primitives
- `tailwindcss` - Utility-first CSS framework
- `recharts` - Chart visualization library

**External API Integrations**
- Interactive Brokers Client Portal API for trade data synchronization
- Demo mode service for testing without real broker connection
- DNS resolution with fallback IPs for network resilience

**File Storage**
- Local file system storage in `/uploads` directory for trade screenshots
- Multer middleware for handling multipart form uploads
- Unique file naming using nanoid for collision avoidance

**Development Tools**
- TSX for running TypeScript in development
- Esbuild for production server bundling
- Replit-specific plugins for deployment environment
- Hot module replacement in development mode

**Email Configuration**
- SendGrid API integration through connector pattern
- Email service abstraction for sending notifications
- Template support for password reset emails