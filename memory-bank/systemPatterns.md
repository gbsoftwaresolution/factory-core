# System Patterns

## Architecture Overview

Factory Core follows a modular monolith architecture with clear separation between backend (NestJS) and frontend (Next.js). The backend implements a multi-tenant architecture with tenant-scoped data isolation.

## Key Architectural Patterns

### 1. Multi-Tenancy Pattern
**Implementation**: Database-level tenant isolation using `tenantId` foreign keys

- Every tenant-specific model includes `tenantId`
- Queries automatically filter by current tenant
- Membership table links users to tenants with roles

```
Tenant (1) ─────< (N) Membership (N) <──── (1) User
     │
     └────< (N) AuditLog (tenantId)
```

### 2. Authentication Pattern
**Implementation**: JWT with refresh token rotation

- Access token: Short-lived (15 min), sent in Authorization header
- Refresh token: Long-lived (7 days), stored in HTTP-only cookie
- Token refresh happens transparently on 401 responses
- Refresh tokens are hashed in database (bcrypt)

### 3. Authorization Pattern
**Implementation**: Role-based access control (RBAC) with guards

- Three roles: OWNER, ADMIN, USER
- Roles defined in `schema.prisma` as enum
- `@Roles()` decorator on endpoints
- `RolesGuard` checks role permissions

### 4. Module Pattern (NestJS)
**Implementation**: Feature-based modules

```
AppModule
├── AuthModule        # Login, register, JWT strategy
├── MeModule          # Current user endpoints
└── AdminModule       # Admin-only endpoints
```

### 5. Service Pattern
**Implementation**: Business logic in services, injected into controllers

- PrismaService: Database access
- AuthService: Authentication logic
- Token management

## Component Relationships

```
┌─────────────────────────────────────────────────────────────┐
│                      API Layer                              │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐        │
│  │ AuthModule  │  │  MeModule   │  │AdminModule  │        │
│  └──────┬──────┘  └──────┬──────┘  └──────┬──────┘        │
└─────────┼───────────────┼───────────────┼──────────────────┘
          │               │               │
          ▼               ▼               ▼
┌─────────────────────────────────────────────────────────────┐
│                   Service Layer                            │
│  ┌─────────────────────────────────────────────────┐      │
│  │              PrismaService                       │      │
│  └─────────────────────────────────────────────────┘      │
└─────────────────────────────────────────────────────────────┘
          │
          ▼
┌─────────────────────────────────────────────────────────────┐
│                   Database (PostgreSQL)                     │
│  Tenant │ User │ Membership │ RefreshToken │ AuditLog     │
└─────────────────────────────────────────────────────────────┘
```

## Critical Implementation Paths

### Authentication Flow
1. `AuthController.login()` receives credentials
2. `AuthService.validateUser()` checks password
3. `AuthService.login()` generates JWT pair
4. `AuthService.createRefreshToken()` stores hashed token
5. Response with access token + cookie

### Protected Request Flow
1. Request hits `JwtAuthGuard`
2. `JwtStrategy.validate()` decodes JWT, loads user+memberships
3. Request user object contains tenant context
4. Controller can access `req.user.tenants[0]`

### Role Check Flow
1. Endpoint decorated with `@Roles('ADMIN')`
2. `RolesGuard` extracts required role
3. Checks user's role in current tenant
4. Grants or denies access

## Design Patterns Used

| Pattern | Location | Purpose |
|---------|----------|---------|
| Module | NestJS modules | Code organization |
| Guard | JwtAuthGuard, RolesGuard | Request filtering |
| Decorator | @Roles(), @Public() | Metadata annotation |
| Strategy | JwtStrategy | Extensible auth |
| Service | AuthService | Business logic |
| DTO | auth.dto.ts | Input validation |
| Repository | PrismaService | Data access |

## Database Schema Patterns

### Tenant Isolation
- All tenant models have `tenantId` String field
- Unique constraint on tenant slug
- Cascade delete when tenant removed

### User-Membership Pattern
- Users can belong to multiple tenants (different roles)
- Membership is the join table with role
- Queries filter by current tenant context

### Audit Pattern
- All significant actions create AuditLog entry
- Includes userId, tenantId, action, entity, meta
- Indexed for efficient querying
