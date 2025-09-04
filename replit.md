# Overview

ProductivityHub is a comprehensive task and meeting management application designed to centralize productivity workflows. The platform provides an intelligent dashboard that aggregates tasks, meetings, reminders, and notes from multiple sources, enhanced with AI-powered insights and Islamic prayer time tracking. Built as a full-stack web application, it features seamless integration with external services like Google Calendar, Asana, Notion, and Trello, while providing natural language command processing through OpenAI integration.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The client-side application is built using **React 18** with **TypeScript** for type safety and enhanced developer experience. The UI framework leverages **shadcn/ui** components built on top of **Radix UI** primitives, providing accessible and customizable interface elements. **Tailwind CSS** handles styling with custom CSS variables for theming support, including dark mode capabilities.

**State Management**: React Query (TanStack Query) manages server state, caching, and API synchronization, while local component state uses React hooks. The application uses Wouter for client-side routing, providing a lightweight alternative to React Router.

**Build System**: Vite serves as the build tool and development server, offering fast hot module replacement and optimized production builds. The application is configured as a Single Page Application (SPA) with TypeScript compilation and ES modules.

## Backend Architecture
The server implements a **Node.js** REST API using **Express.js** as the web framework. The architecture follows a modular service-oriented pattern with clear separation between routing, business logic, and data access layers.

**API Design**: RESTful endpoints handle CRUD operations for tasks, meetings, reminders, and notes. Authentication middleware protects routes, while specialized endpoints serve dashboard data and AI-powered features.

**Services Layer**: Dedicated service classes handle external integrations (Google Calendar, OpenAI, Prayer Times API) and complex business logic. This abstraction allows for easy testing and maintenance of third-party dependencies.

## Data Storage Solutions
**Primary Database**: PostgreSQL serves as the main relational database, chosen for its reliability, ACID compliance, and advanced features. The database schema includes user management, session storage, and core entities (tasks, meetings, reminders, notes, prayer times).

**ORM**: Drizzle ORM provides type-safe database operations with schema validation using Zod. This combination ensures data integrity and reduces runtime errors through compile-time type checking.

**Connection Management**: Neon serverless PostgreSQL handles database hosting with connection pooling for optimal performance and scalability.

## Authentication and Authorization
**Authentication Provider**: Replit Auth integration provides OAuth-based authentication with session management. This eliminates the need for custom user registration and password management.

**Session Management**: PostgreSQL-backed sessions using connect-pg-simple ensure persistence across server restarts. Sessions are secured with HTTP-only cookies and configurable expiration times.

**Authorization**: Route-level middleware enforces authentication requirements, with user context available throughout the request lifecycle for authorization decisions.

## AI Integration Architecture
**Natural Language Processing**: OpenAI GPT integration processes user commands and generates intelligent summaries. The system parses natural language inputs into structured actions (create task, schedule meeting, etc.).

**Command Processing**: A two-stage AI pipeline first parses user intent, then executes the corresponding database operations. This approach provides flexibility for complex command interpretation while maintaining data consistency.

# External Dependencies

## Database Services
- **Neon PostgreSQL**: Serverless PostgreSQL database hosting with automatic scaling and connection pooling
- **Drizzle ORM**: Type-safe database operations with schema migrations and query building

## Authentication Services
- **Replit Auth**: OAuth-based authentication provider with session management and user profile access

## AI and ML Services
- **OpenAI API**: GPT integration for natural language processing, command parsing, and daily summary generation

## External API Integrations
- **Google Calendar API**: Bidirectional calendar synchronization for meeting management and event creation
- **Aladhan Prayer Times API**: Islamic prayer time calculations based on geographical location and date
- **Task Management APIs**: Planned integrations with Asana, Notion, and Trello for task synchronization

## UI and Styling Libraries
- **shadcn/ui**: Component library providing accessible and customizable UI components
- **Radix UI**: Primitive components for complex UI patterns with built-in accessibility
- **Tailwind CSS**: Utility-first CSS framework with custom design system integration
- **Lucide React**: Icon library providing consistent iconography across the application

## Development and Build Tools
- **Vite**: Fast build tool and development server with hot module replacement
- **TypeScript**: Static type checking and enhanced developer experience
- **ESLint & Prettier**: Code quality and formatting tools for consistent code style