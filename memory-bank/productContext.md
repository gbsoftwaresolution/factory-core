# Product Context

## Why This Project Exists

Factory Core exists to provide a foundational multi-tenant SaaS platform that handles the complex requirements of authentication, authorization, and tenant isolation. Instead of building these capabilities from scratch for each new SaaS application, developers can leverage this platform as a starting point.

## Problems It Solves

### Multi-tenancy Complexity
Building a multi-tenant application requires careful consideration of data isolation, tenant identification, and resource sharing. Factory Core implements tenant-aware architecture at the database level using Prisma with tenantId relationships, ensuring proper data isolation while maintaining query efficiency.

### Authentication & Security
Implementing secure authentication involves numerous considerations: password hashing, token management, session handling, and protection against common attacks. Factory Core uses:
- bcrypt for secure password hashing
- JWT with refresh tokens for stateless authentication
- Token rotation and revocation capabilities
- HTTP-only cookies for refresh token storage

### Authorization & Access Control
Different users need different levels of access within a tenant. Factory Core implements role-based access control (RBAC) with three roles:
- **OWNER**: Full control, can delete tenant
- **ADMIN**: User management, tenant settings
- **USER**: Basic access to tenant resources

### Audit & Compliance
Many applications require audit trails for compliance (SOC2, HIPAA, etc.). Factory Core includes an AuditLog model that captures:
- User actions
- Entity changes
- Timestamp and metadata

## How It Should Work

### Tenant Onboarding
1. Create tenant with unique slug
2. Initial user becomes OWNER
3. Other users can be invited via membership

### Authentication Flow
1. User registers with email/password
2. System creates user and optional initial tenant
3. User receives JWT access token (short-lived) and refresh token (long-lived)
4. Access token used for API requests
5. Refresh token used to obtain new access tokens

### Request Flow
1. Request arrives with JWT in Authorization header
2. JwtAuthGuard validates token
3. RolesGuard checks role permissions (if applicable)
4. Tenant context extracted from user membership
5. Controller handles request with tenant context

## User Experience Goals

### For Developers
- Clean, well-documented API
- Easy to extend and customize
- TypeScript throughout
- Modular architecture (NestJS)

### For End Users
- Secure authentication
- Clear role understanding
- Fast response times

## Non-Goals
- This is not a complete SaaS product with UI
- Frontend is minimal/starter
- No billing/subscription management
- No email notifications built-in
