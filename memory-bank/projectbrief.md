# Project Brief

## Project Name
Factory Core

## Project Type
Full-stack SaaS Application (Multi-tenant)

## Core Purpose
A multi-tenant SaaS platform providing authentication, authorization, and tenant management capabilities. The system implements a tenant-aware architecture with role-based access control (RBAC), JWT-based authentication, and audit logging.

## Key Features
- **Multi-tenancy**: Tenants with unique slugs, isolated data through tenantId relationships
- **Authentication**: JWT-based auth with refresh tokens, bcrypt password hashing
- **Authorization**: Role-based access control (OWNER, ADMIN, USER roles)
- **User Management**: User registration, login, membership management per tenant
- **Audit Logging**: Comprehensive audit trail for all operations
- **Health Monitoring**: Health check endpoints for deployment monitoring

## Technology Stack
- **Backend**: NestJS (Node.js framework)
- **Frontend**: Next.js 16 (React 19)
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: JWT with Passport.js

## Project Structure
```
factory-core/
├── api/                 # NestJS backend application
│   ├── src/
│   │   ├── auth/       # Authentication module
│   │   ├── admin/     # Admin endpoints
│   │   ├── me/        # Current user endpoints
│   │   └── prisma.service.ts
│   └── prisma/
│       └── schema.prisma
├── web/                # Next.js frontend application
│   └── app/
└── docs/
    └── ops/           # Operational documentation
```

## Target Users
- SaaS application developers
- Platform administrators
- End users of multi-tenant applications

## Current Status
Initial project setup with basic authentication and multi-tenancy scaffolding in place.
