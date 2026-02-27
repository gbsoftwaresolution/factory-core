# Tech Context

## Technologies Used

### Backend
| Technology | Version | Purpose |
|------------|---------|---------|
| NestJS | ^11.0.1 | Node.js framework |
| TypeScript | ^5.7.3 | Type safety |
| Prisma | ^5.22.0 | Database ORM |
| PostgreSQL | Latest | Primary database |
| Passport.js | ^0.7.0 | Authentication middleware |
| passport-jwt | ^4.0.1 | JWT strategy |
| @nestjs/jwt | ^11.0.2 | JWT utilities |
| bcrypt | ^6.0.0 | Password hashing |
| zod | ^4.3.6 | Input validation |

### Frontend
| Technology | Version | Purpose |
|------------|---------|---------|
| Next.js | 16.1.6 | React framework |
| React | 19.2.3 | UI library |
| TypeScript | ^5 | Type safety |
| ESLint | ^9 | Code linting |

### Development Tools
| Tool | Purpose |
|------|---------|
| Docker | Containerization |
| npm | Package management |
| ESLint | Code linting |
| Prettier | Code formatting |
| Jest | Testing |

## Development Setup

### Prerequisites
- Node.js 20+
- PostgreSQL 14+
- Docker (optional)

### Local Development

```bash
# Install dependencies
cd api && npm install
cd ../web && npm install

# Set up environment variables
# api/.env:
# DATABASE_URL="postgresql://user:password@localhost:5432/factory"
# JWT_SECRET="your-secret-key"

# Run database migrations
cd api && npx prisma migrate dev

# Start development servers
# Terminal 1: API
cd api && npm run start:dev

# Terminal 2: Web
cd web && npm run dev
```

### Docker Setup

```bash
# Build and run containers
docker-compose up -d

# Or build individually
docker build -t factory-api ./api
docker build -t factory-web ./web
```

## Technical Constraints

### Security
- JWT tokens should be rotated frequently
- Passwords must be hashed with bcrypt (cost factor 10+)
- Refresh tokens stored as hashes in database
- HTTPS required for production
- HTTP-only cookies for refresh tokens

### Database
- PostgreSQL is the only supported database
- Prisma migrations required for schema changes
- Connection pooling via Prisma

### API
- RESTful design
- JWT authentication required by default
- @Public() decorator for public endpoints
- Zod for request validation

## Dependencies

### API Dependencies
```json
{
  "@nestjs/common": "^11.0.1",
  "@nestjs/core": "^11.0.1",
  "@nestjs/jwt": "^11.0.2",
  "@nestjs/passport": "^11.0.5",
  "@nestjs/platform-express": "^11.0.1",
  "@prisma/client": "^5.22.0",
  "bcrypt": "^6.0.0",
  "passport": "^0.7.0",
  "passport-jwt": "^4.0.1",
  "reflect-metadata": "^0.2.2",
  "rxjs": "^7.8.1",
  "zod": "^4.3.6"
}
```

### Web Dependencies
```json
{
  "next": "16.1.6",
  "react": "19.2.3",
  "react-dom": "19.2.3"
}
```

## Tool Usage Patterns

### Prisma
```bash
# Generate client
npx prisma generate

# Run migrations
npx prisma migrate dev

# Reset database
npx prisma migrate reset

# Studio (visual database editor)
npx prisma studio
```

### NestJS CLI
```bash
# Generate module
nest g module module-name

# Generate service
nest g service service-name

# Generate controller
nest g controller controller-name
```

### Next.js
```bash
# Development
npm run dev

# Build
npm run build

# Production
npm run start
```

## Environment Variables

### API (.env)
```
DATABASE_URL="postgresql://..."
JWT_SECRET="your-jwt-secret"
JWT_EXPIRES_IN="15m"
REFRESH_TOKEN_EXPIRES_IN="7d"
```

### Web (.env.local)
```
NEXT_PUBLIC_API_URL="http://localhost:3000"
```

## File Organization

### API Structure
```
api/src/
├── auth/           # Authentication module
│   ├── auth.controller.ts
│   ├── auth.dto.ts
│   ├── auth.module.ts
│   ├── auth.service.ts
│   ├── jwt.strategy.ts
│   ├── jwt.types.ts
│   ├── jwt-auth.guard.ts
│   ├── public.decorator.ts
│   ├── roles.decorator.ts
│   └── roles.guard.ts
├── admin/          # Admin module
├── me/            # Current user module
├── app.controller.ts
├── app.module.ts
├── app.service.ts
├── main.ts
└── prisma.service.ts
```

### Web Structure
```
web/
├── app/           # Next.js App Router
│   ├── page.tsx
│   ├── layout.tsx
│   ├── globals.css
│   └── page.module.css
├── public/        # Static assets
├── package.json
├── next.config.ts
└── tsconfig.json
```
