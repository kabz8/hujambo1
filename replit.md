# Hu-Jambo - Kiswahili Language Learning Platform

## Overview

Hu-Jambo is a modern online language learning platform for teaching Kiswahili (Swahili). The platform provides structured courses with video lessons, allowing students to learn through organized modules and track their progress. Administrators and instructors can manage all content including courses, modules, lessons, and enrollments.

The application follows a full-stack TypeScript architecture with a React frontend and Express backend, using PostgreSQL for data persistence.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight React router)
- **State Management**: TanStack React Query for server state
- **Styling**: Tailwind CSS with shadcn/ui component library
- **Animations**: Framer Motion for page transitions
- **Video Playback**: React Player for lesson videos
- **Build Tool**: Vite with path aliases (@/, @shared/, @assets/)

### Backend Architecture
- **Runtime**: Node.js with Express
- **Language**: TypeScript (compiled with tsx for development, esbuild for production)
- **API Design**: REST endpoints defined in shared/routes.ts with Zod validation
- **Session Management**: Express sessions stored in PostgreSQL via connect-pg-simple

### Data Layer
- **Database**: PostgreSQL
- **ORM**: Drizzle ORM with drizzle-zod for schema validation
- **Schema Location**: shared/schema.ts (shared between frontend and backend)
- **Migrations**: Drizzle Kit with `db:push` command

### Authentication
- **Primary**: Custom email/password authentication with passport-local
- **Replit Auth Integration**: OpenID Connect support for Replit authentication (server/replit_integrations/auth/)
- **Password Hashing**: Node.js crypto scrypt
- **Sessions**: PostgreSQL-backed sessions with 1-week TTL

### Key Data Models
- **Users**: Students, instructors, and admins with role-based access
- **Courses**: Main learning content with levels (beginner/intermediate/advanced)
- **Modules**: Grouped lessons within courses
- **Lessons**: Individual learning units with video content
- **Enrollments**: Student-course relationships
- **Progress**: Lesson completion tracking
- **Reviews**: Student feedback on courses

### Project Structure
```
client/           # React frontend
  src/
    components/   # Reusable UI components
    pages/        # Route components
    hooks/        # Custom React hooks
    lib/          # Utilities
server/           # Express backend
  routes.ts       # API route handlers
  storage.ts      # Database operations
  db.ts           # Database connection
shared/           # Shared code
  schema.ts       # Drizzle database schema
  routes.ts       # API route definitions with Zod schemas
```

## External Dependencies

### Database
- **PostgreSQL**: Primary database (connection via DATABASE_URL environment variable)
- **Drizzle ORM**: Database queries and migrations

### Authentication Services
- **Replit Auth**: Optional OpenID Connect integration for Replit users
- **Passport.js**: Authentication middleware with local strategy

### Required Environment Variables
- `DATABASE_URL`: PostgreSQL connection string
- `SESSION_SECRET`: Secret for session encryption

### UI Component Library
- **shadcn/ui**: Pre-built accessible components using Radix UI primitives
- **Radix UI**: Headless UI primitives for dialogs, dropdowns, accordions, etc.
- **Lucide React**: Icon library

### Development Tools
- **Vite**: Frontend build and dev server with HMR
- **esbuild**: Production server bundling
- **TypeScript**: Type checking across the entire codebase