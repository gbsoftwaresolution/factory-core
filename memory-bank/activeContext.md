# Active Context

## Current Work Focus

This is a newly initialized project. The foundational multi-tenant authentication system has been scaffolded with basic implementations for:
- Authentication (login/register)
- JWT authorization
- Role-based access control
- Tenant management structure

## Recent Changes

### Initial Setup (Completed)
- Created NestJS backend with authentication modules
- Set up Prisma schema with multi-tenant models
- Created Next.js frontend starter
- Implemented JWT authentication flow
- Added role-based guards and decorators

## Next Steps

### High Priority
1. **Complete API endpoints** - Implement remaining CRUD operations for tenants and users
2. **Add database migrations** - Run initial Prisma migrations to create tables
3. **Environment configuration** - Set up proper .env files for development
4. **Test authentication flow** - Verify login, token refresh, and logout work correctly

### Medium Priority
5. **Frontend integration** - Connect Next.js frontend to API
6. **Add tenant creation flow** - Allow users to create new tenants
7. **Add user invitation** - Allow ADMINs to invite users to tenant
8. **Implement audit logging** - Add middleware/decorators for automatic audit logs

### Low Priority
9. **Email notifications** - Add email service for password reset, invitations
10. **API documentation** - Add OpenAPI/Swagger documentation
11. **Comprehensive tests** - Add unit and e2e tests
12. **CI/CD pipeline** - Set up GitHub Actions or similar

## Active Decisions & Considerations

### Authentication Strategy
- Using JWT with refresh token rotation
- Access tokens: 15 minutes
- Refresh tokens: 7 days, stored as hashed in database
- Current implementation: Bearer token in Authorization header

### Tenant Context
- Currently no explicit tenant selection endpoint
- User can belong to multiple tenants via Membership
- Need to decide: How to handle multi-tenant user requests?
  - Option A: User selects active tenant (header/cookie)
  - Option B: All requests scoped to single default tenant
  - Option C: Tenant ID required in all requests

### API Design Decisions
- All endpoints require authentication by default
- Use `@Public()` decorator for public endpoints (login, register)
- Use `@Roles()` decorator for role-based access
- Zod for request validation

## Important Patterns

### Adding New Endpoints
1. Create DTO in appropriate module
2. Add method to Service
3. Add route to Controller with decorators
4. Add @Roles() if needed

### Adding New Database Models
1. Add model to `schema.prisma`
2. Run `npx prisma migrate dev`
3. Regenerate Prisma client
4. Add to PrismaService if custom methods needed

### Handling Tenant Context
```typescript
// Get current tenant from request
const tenantId = req.user.memberships[0]?.tenantId;
// Or from header for explicit tenant switching
const tenantId = req.headers['x-tenant-id'];
```

## Project Insights

### Strengths
- Clean modular architecture
- TypeScript throughout
- Modern tech stack (NestJS 11, Next.js 16, React 19)
- Proper separation of concerns
- Multi-tenancy foundation in place

### Areas Needing Attention
- Frontend is minimal starter
- No actual tenant CRUD endpoints yet
- Missing database migrations
- No environment setup

### Potential Challenges
- Multi-tenant query filtering needs consistent implementation
- Role escalation prevention (USER shouldn't become OWNER)
- Token refresh timing and UX

## Learnings

- NestJS module system makes code organization clean
- Prisma with PostgreSQL provides excellent type safety
- JWT + refresh token pattern requires careful implementation
- Role guards need tenant context to work correctly
