# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

### Quick Start
```bash
# Start full stack with Docker Compose (recommended for development)
docker compose watch

# Start individual services
docker compose up -d db                    # Database only
docker compose stop frontend               # Stop specific service
docker compose logs backend                # View logs for specific service
```

### Backend Development
```bash
cd backend
fastapi dev app/main.py                   # Local dev server (after stopping Docker backend)
uv run pytest                             # Run tests
uv run mypy .                             # Type checking
uv run ruff check --fix                   # Lint and auto-fix
uv run ruff format                        # Format code
uv run pre-commit run --all-files         # Run all pre-commit hooks
```

### Frontend Development  
```bash
cd frontend
npm run dev                               # Local dev server (after stopping Docker frontend)
npm run build                            # Production build
npm run lint                             # Lint and format with Biome
npm run generate-client                  # Generate API client from OpenAPI spec
npm run preview                          # Preview production build
```

### Testing
```bash
# Backend tests
cd backend && uv run pytest

# Frontend E2E tests (Playwright)
cd frontend && npx playwright test
```

## Architecture Overview

This is a full-stack FastAPI template with PostgreSQL and React frontend using modern development practices.

### Backend (Python/FastAPI)
- **Framework**: FastAPI with async support
- **Database**: PostgreSQL with SQLModel ORM
- **Authentication**: JWT-based with secure password hashing
- **API**: RESTful API with automatic OpenAPI documentation
- **Structure**: 
  - `app/api/` - API route definitions organized by domain
  - `app/core/` - Core configuration, security, database setup
  - `app/models.py` - SQLModel database models
  - `app/crud.py` - Database CRUD operations
  - `app/utils.py` - Utility functions (email, validation, etc.)

### Frontend (React/TypeScript)
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite for fast development
- **UI Library**: Chakra UI with dark mode support
- **Routing**: TanStack Router with type-safe routing
- **State Management**: TanStack Query for server state
- **API Client**: Auto-generated from FastAPI OpenAPI spec
- **Structure**:
  - `src/components/` - Reusable UI components organized by domain
  - `src/routes/` - Page components with file-based routing
  - `src/client/` - Auto-generated API client
  - `src/hooks/` - Custom React hooks

### Infrastructure
- **Containers**: Docker Compose for development and production
- **Proxy**: Traefik for reverse proxy and SSL termination
- **Database**: PostgreSQL 17 with persistent volumes
- **Admin**: Adminer for database management

## Key Configuration Files

- `.env` - Environment variables (never commit with real secrets)
- `docker-compose.yml` - Production container configuration  
- `docker-compose.override.yml` - Development overrides (auto-loaded)
- `.pre-commit-config.yaml` - Code quality automation
- `backend/pyproject.toml` - Python dependencies and tool configuration
- `frontend/package.json` - Node.js dependencies and scripts

## Development Workflow

1. **Local Development**: Use `docker compose watch` for hot reloading of both frontend and backend
2. **Database Changes**: Use Alembic migrations in `backend/app/alembic/`
3. **API Changes**: After backend changes, run `npm run generate-client` in frontend to update API client
4. **Code Quality**: Pre-commit hooks automatically format and lint code on git commits

## Environment Setup

The application expects environment variables in `.env`:
- Generate secure keys: `python -c "import secrets; print(secrets.token_urlsafe(32))"`
- Database credentials (POSTGRES_PASSWORD, etc.)
- SMTP settings for email functionality
- CORS origins for frontend domains

## URLs (Development)

- Frontend: http://localhost:5173
- Backend API: http://localhost:8000  
- API Documentation: http://localhost:8000/docs
- Database Admin: http://localhost:8080
- Traefik Dashboard: http://localhost:8090

## Testing Domain Setup

For local domain testing, set `DOMAIN=localhost.tiangolo.com` in `.env` to access:
- Frontend: http://dashboard.localhost.tiangolo.com
- Backend: http://api.localhost.tiangolo.com