# RYVEX - Multi-Sport Platform Backend

<p align="center">
  <img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" />
</p>

A production-ready NestJS backend API for organizing and managing amateur sports competitions. Built with clean architecture principles, RYVEX enables real-time match tracking, tournament management, and comprehensive statistics.

## 🏆 Features

### Core Functionality
- **Multi-Sport Support**: Extensible architecture supporting multiple sports (MVP focused on football)
- **Real-Time Match Tracking**: WebSocket-powered live match events and updates
- **Tournament Management**: Round-robin tournament generation and management
- **Virtual Referee**: Server-controlled match timing and event validation
- **Statistics Engine**: Automated stats generation from match events
- **Captain Validation**: Match result confirmation system
- **Team Management**: Player roster and captain controls
- **Venue Management**: Basic venue information and association

### Technical Features
- **Authentication**: JWT + OAuth 2.0 (Google) with refresh tokens
- **Authorization**: Role-based access control (RBAC)
- **Real-Time**: Socket.IO WebSocket gateway for live updates
- **Database**: PostgreSQL with Prisma ORM
- **Caching**: Redis integration ready
- **API Documentation**: Auto-generated Swagger/OpenAPI docs
- **Validation**: DTOs with class-validator
- **Clean Architecture**: Modular, testable, maintainable code
- **Docker Ready**: Full containerization support

## 📋 Tech Stack

- **Runtime**: Node.js 20 LTS
- **Framework**: NestJS 10
- **Language**: TypeScript 5
- **Database**: PostgreSQL 16
- **ORM**: Prisma 5
- **Cache**: Redis 7
- **WebSockets**: Socket.IO
- **Authentication**: Passport.js (JWT, Google OAuth)
- **Validation**: class-validator, class-transformer
- **Documentation**: Swagger/OpenAPI
- **Containerization**: Docker & Docker Compose

## 🚀 Getting Started

### Prerequisites

- Node.js 20+ LTS
- PostgreSQL 16+
- Redis 7+ (optional for development)
- Docker & Docker Compose (optional)

### Installation

1. **Clone and install dependencies**:
```bash
npm install
```

2. **Configure environment variables**:
```bash
cp .env.example .env
# Edit .env with your configuration
```

3. **Setup database**:
```bash
# Generate Prisma Client
npx prisma generate

# Run migrations
npx prisma migrate dev

# (Optional) Seed database
npx prisma db seed
```

4. **Start the application**:
```bash
# Development with hot reload
npm run start:dev

# Production
npm run build
npm run start:prod
```

5. **Access the API**:
- API: http://localhost:3000/api/v1
- Swagger Docs: http://localhost:3000/api/docs
- WebSocket: ws://localhost:3000/matches

### Docker Setup

```bash
# Development
docker-compose up

# Production
docker-compose -f docker-compose.prod.yml up -d
```

## 📁 Project Structure

```
src/
├── auth/                 # Authentication & authorization
│   ├── strategies/       # Passport strategies (JWT, Google, Local)
│   ├── guards/           # Auth guards
│   └── dto/              # Auth DTOs
├── users/                # User management
├── sports/               # Sports management
├── teams/                # Team management
├── tournaments/          # Tournament creation & management
├── matches/              # Match lifecycle management
├── match-events/         # Real-time match events
│   └── match-events.gateway.ts  # WebSocket gateway
├── stats/                # Statistics & analytics
├── venues/               # Venue management
├── prisma/               # Prisma service
├── common/               # Shared utilities
│   ├── decorators/       # Custom decorators
│   └── guards/           # Common guards
└── main.ts               # Application entry point

prisma/
└── schema.prisma         # Database schema
```

## 🎯 API Endpoints

### Authentication
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - Login with email/password
- `GET /api/v1/auth/google` - Google OAuth login
- `POST /api/v1/auth/refresh` - Refresh access token
- `POST /api/v1/auth/logout` - Logout user
- `GET /api/v1/auth/profile` - Get current user

### Users
- `GET /api/v1/users` - Get all users
- `GET /api/v1/users/:id` - Get user by ID
- `PATCH /api/v1/users/:id` - Update user

### Sports
- `POST /api/v1/sports` - Create sport (Admin)
- `GET /api/v1/sports` - Get all sports
- `GET /api/v1/sports/:id` - Get sport details

### Teams
- `POST /api/v1/teams` - Create team
- `GET /api/v1/teams` - Get all teams
- `GET /api/v1/teams/:id` - Get team details
- `POST /api/v1/teams/:id/players` - Add player (Captain)
- `DELETE /api/v1/teams/:id/players` - Remove player (Captain)

### Tournaments
- `POST /api/v1/tournaments` - Create tournament
- `GET /api/v1/tournaments` - Get all tournaments
- `GET /api/v1/tournaments/:id` - Get tournament details
- `POST /api/v1/tournaments/:id/teams` - Register team
- `POST /api/v1/tournaments/:id/generate-matches` - Generate matches
- `PATCH /api/v1/tournaments/:id/start` - Start tournament

### Matches
- `POST /api/v1/matches` - Create match
- `GET /api/v1/matches` - Get all matches
- `GET /api/v1/matches/:id` - Get match details
- `POST /api/v1/matches/:id/start` - Start match
- `POST /api/v1/matches/:id/pause` - Pause match
- `POST /api/v1/matches/:id/end` - End match
- `POST /api/v1/matches/:id/validate` - Validate results (Captain)

### Match Events
- `POST /api/v1/match-events` - Create event
- `GET /api/v1/match-events/match/:matchId` - Get match events
- `PATCH /api/v1/match-events/:id/cancel` - Cancel event

### Statistics
- `GET /api/v1/stats/player/:playerId` - Player stats
- `GET /api/v1/stats/team/:teamId` - Team stats
- `GET /api/v1/stats/tournament/:id/standings` - Tournament standings
- `GET /api/v1/stats/top-scorers` - Top scorers
- `GET /api/v1/stats/match/:id/summary` - Match summary

### Venues
- `POST /api/v1/venues` - Create venue
- `GET /api/v1/venues` - Get all venues
- `GET /api/v1/venues/:id` - Get venue details

## 🔌 WebSocket Events

Connect to: `ws://localhost:3000/matches`

### Client Events
- `joinMatch` - Join match room for live updates
  ```json
  { "matchId": "uuid" }
  ```
- `leaveMatch` - Leave match room
  ```json
  { "matchId": "uuid" }
  ```

### Server Events
- `matchEvent` - New match event occurred
- `matchStatusUpdate` - Match status changed
- `scoreUpdate` - Score updated
- `matchTime` - Match time update

## 🗄️ Database Schema

### Key Models
- **User**: Platform users with roles (ADMIN, PLAYER, CAPTAIN, VENUE_MANAGER)
- **Sport**: Sports configuration
- **Team**: Teams with players and captain
- **Tournament**: Tournament with round-robin support
- **Match**: Match with real-time status
- **MatchEvent**: Immutable match events (goals, cards, etc.)
- **MatchValidation**: Captain validation system
- **Venue**: Sports venues

## 🔐 Authentication & Authorization

### Roles
- **ADMIN**: Full system access
- **PLAYER**: Basic user, can join teams
- **CAPTAIN**: Team management permissions
- **VENUE_MANAGER**: Venue management

### Auth Flow
1. Register/Login → Receive JWT access token + refresh token
2. Include `Authorization: Bearer <token>` in requests
3. Refresh token when access token expires
4. Logout to invalidate refresh token

### Google OAuth
1. Navigate to `/api/v1/auth/google`
2. Complete Google authentication
3. Redirected with tokens

## 🧪 Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## 📦 Deployment

### Environment Variables
Ensure all required environment variables are set:
- `DATABASE_URL` - PostgreSQL connection string
- `JWT_SECRET` - JWT signing secret
- `GOOGLE_CLIENT_ID` - Google OAuth client ID
- `GOOGLE_CLIENT_SECRET` - Google OAuth secret

### Docker Production
```bash
docker-compose -f docker-compose.prod.yml up -d
```

### Manual Deployment
```bash
npm run build
npx prisma migrate deploy
npm run start:prod
```

## 🏗️ Architecture Principles

- **Clean Architecture**: Separation of concerns with clear boundaries
- **Modular Monolith**: Independently deployable modules
- **Domain-Driven Design**: Business logic centered design
- **SOLID Principles**: Maintainable and extensible code
- **Event-Driven**: Real-time updates via WebSockets
- **Immutable Events**: Match events are immutable (cancel with reason)
- **Statistics from Events**: All stats derived from events

## 📝 License

This project is licensed under the MIT License.

## 🤝 Contributing

Contributions welcome! Please follow the standard fork-and-pull-request workflow.

---

Built with ❤️ using NestJS


## Resources

Check out a few resources that may come in handy when working with NestJS:

- Visit the [NestJS Documentation](https://docs.nestjs.com) to learn more about the framework.
- For questions and support, please visit our [Discord channel](https://discord.gg/G7Qnnhy).
- To dive deeper and get more hands-on experience, check out our official video [courses](https://courses.nestjs.com/).
- Deploy your application to AWS with the help of [NestJS Mau](https://mau.nestjs.com) in just a few clicks.
- Visualize your application graph and interact with the NestJS application in real-time using [NestJS Devtools](https://devtools.nestjs.com).
- Need help with your project (part-time to full-time)? Check out our official [enterprise support](https://enterprise.nestjs.com).
- To stay in the loop and get updates, follow us on [X](https://x.com/nestframework) and [LinkedIn](https://linkedin.com/company/nestjs).
- Looking for a job, or have a job to offer? Check out our official [Jobs board](https://jobs.nestjs.com).

## Support

Nest is an MIT-licensed open source project. It can grow thanks to the sponsors and support by the amazing backers. If you'd like to join them, please [read more here](https://docs.nestjs.com/support).

## Stay in touch

- Author - [Kamil Myśliwiec](https://twitter.com/kammysliwiec)
- Website - [https://nestjs.com](https://nestjs.com/)
- Twitter - [@nestframework](https://twitter.com/nestframework)

## License

Nest is [MIT licensed](https://github.com/nestjs/nest/blob/master/LICENSE).
