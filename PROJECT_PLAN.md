# SaaS Platform — Master Project Plan

**Project:** Multi-Application SaaS Platform  
**Architecture:** Modular, Microservices-Oriented Architecture  
**Frontend:** React.js + Vite  
**Backend:** Python + FastAPI  
**Database:** PostgreSQL  
**Project Root:** `C:\Users\ADMINN\saas-platform`

---

# 1. Project Vision

Build a centralized SaaS platform that allows multiple independent web applications to operate under one platform and domain.

Each application must be independently manageable, deployable, maintainable, and scalable.

The central platform will act as the management layer for all applications.

### Main objectives

- Manage multiple independent web applications.
- Maintain a centralized application registry.
- Independently start, stop, and deploy applications.
- Monitor application backend health.
- Provide centralized administration.
- Maintain separate databases and dependencies where required.
- Support future applications without modifying the entire platform.
- Eventually deploy everything under a single domain.

# 2. Technology Stack

| Layer | Technology |
|---|---|
| Frontend | React.js |
| Frontend tooling | Vite |
| Backend | Python |
| Backend framework | FastAPI |
| Database | PostgreSQL |
| ORM | SQLAlchemy |
| Database driver | Psycopg |
| Frontend communication | Fetch API / REST |
| Backend communication | HTTP APIs |
| Version control | Git + GitHub |
| Future deployment | Docker, Nginx, cloud hosting |

# 3. System Architecture

The platform will have two main layers.

## A. Central Platform

Responsible for managing all applications.

Responsibilities:
- Application registration.
- Application configuration.
- Application status management.
- Backend URL management.
- Health monitoring.
- Central dashboard.
- Application administration.
- User authentication and authorization (future).

## B. Independent Applications

Each application will have its own frontend and backend.

Examples:
- Bike Showroom Management.
- Grocery Mall Management.
- Future applications.

Each application should be independently maintainable.

# 4. Project Folder Architecture

Current intended structure:

```text
saas-platform/
│
├── frontend/
│   │
│   ├── platform/
│   │   ├── src/
│   │   ├── public/
│   │   └── package.json
│   │
│   └── applications/
│       ├── bike-showroom/
│       └── grocery-mall/
│
├── backend/
│   │
│   ├── platform/
│   │   ├── venv/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── main.py
│   │   ├── database.py
│   │   ├── create_tables.py
│   │   ├── requirements.txt
│   │   └── .env
│   │
│   └── applications/
│       └── bike-showroom/
│           ├── venv/
│           ├── main.py
│           └── requirements.txt
│
├── PROJECT_PLAN.md
├── .gitignore
└── README.md
```

The structure can expand as more applications are added.

# 5. Database Architecture

PostgreSQL 19 is currently being used.

**Current platform database configuration:**

- Database: `platform_db`
- Username: `postgres`
- Port: `5433`
- Database connection: Successfully tested.

The central platform contains an `applications` table.

### Application model

Current fields:

- `id`
- `name`
- `slug`
- `backend_url`
- `description`
- `is_active`
- `created_at`
- `updated_at`

Each registered application will have a record in this table.

Application-specific data should remain in its own database when appropriate.

Database credentials must remain in environment variables, never in frontend code or public GitHub repositories.

# 6. Current Development Progress

Last verified development checkpoint: 7 December 2026.

## Phase 1 — Project Setup

- [x] Root project directory created.
- [x] Frontend organizational folders created.
- [x] Central React + Vite project created.
- [x] Bike Showroom React + Vite project created.
- [x] Grocery Mall React + Vite project created.
- [x] Central FastAPI environment created.
- [x] Bike Showroom FastAPI environment created.
- [x] PostgreSQL databases created.

## Phase 2 — Central Backend

- [x] FastAPI central backend configured.
- [x] PostgreSQL connection established.
- [x] SQLAlchemy configured.
- [x] Application database model created.
- [x] Database table creation script implemented.
- [x] Application registration API implemented.
- [x] Application listing API implemented.
- [x] Individual application details API implemented.
- [x] Activate/deactivate API implemented.
- [x] Backend URL management API implemented.
- [x] Application health monitoring API implemented.
- [x] Dashboard summary API implemented.
- [x] CORS configured for React frontend.

## Phase 3 — Application Registration and Monitoring

- [x] Bike Showroom registered in the central database.
- [x] Bike Showroom backend configured at `http://127.0.0.1:8001/`.
- [x] Backend health check successfully returned `healthy`.
- [x] Dashboard summary returned correct application counts.
- [x] Activate/deactivate API tested.

## Phase 4 — Central React Dashboard

- [x] React dashboard created.
- [x] FastAPI connection established.
- [x] Dashboard statistics displayed.
- [x] Registered applications displayed.
- [x] Application health status displayed.
- [x] Refresh functionality implemented.
- [x] Dashboard CSS and responsive layout implemented.

**Current checkpoint: Initial central dashboard is working successfully.**

# 7. API Documentation

Central backend currently runs at:

`http://127.0.0.1:8000`

Swagger documentation:

`http://127.0.0.1:8000/docs`

### Existing endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | Platform welcome |
| GET | `/health` | Platform health |
| POST | `/applications/` | Register application |
| GET | `/applications/` | List applications |
| GET | `/applications/{id}` | Get application |
| PATCH | `/applications/{id}/status` | Activate/deactivate |
| PATCH | `/applications/{id}/backend-url` | Update backend URL |
| GET | `/applications/{id}/health` | Check application health |
| GET | `/applications/dashboard/summary` | Dashboard summary |

# 8. Development Roadmap

The following tasks are planned, not yet completed.

## Phase 5 — Application Management Dashboard

- [ ] Create application registration form.
- [ ] Register applications from React.
- [ ] Refresh application list after registration.
- [ ] Implement activate/deactivate buttons.
- [ ] Implement individual application health checks.
- [ ] Add application details view.
- [ ] Add application editing functionality.
- [ ] Add safe application deletion with confirmation.
- [ ] Add success and error notifications.

## Phase 6 — Application Lifecycle Management

- [ ] Design a central application lifecycle manager.
- [ ] Implement application start/stop controls.
- [ ] Manage independent backend processes.
- [ ] Manage application service status.
- [ ] Implement process monitoring.
- [ ] Handle application crashes and restarts.
- [ ] Prevent unauthorized process operations.

Important: An active database flag is not the same as a running application process. Real lifecycle management must be implemented separately.

## Phase 7 — Individual Application Development

### Bike Showroom
- [ ] Complete independent frontend.
- [ ] Complete backend modules.
- [ ] Connect frontend and backend.
- [ ] Integrate its dedicated database.
- [ ] Implement showroom management features.

### Grocery Mall
- [ ] Verify and complete independent backend.
- [ ] Complete independent frontend.
- [ ] Configure its dedicated database.
- [ ] Implement grocery management features.

## Phase 8 — Authentication and Security

- [ ] Admin login.
- [ ] User registration and authentication.
- [ ] JWT authentication.
- [ ] Role-based access control.
- [ ] Secure API endpoints.
- [ ] Environment-variable management.
- [ ] Input validation.
- [ ] Audit logs.
- [ ] Secure application-to-platform communication.

## Phase 9 — Central SaaS Features

- [ ] Application configuration management.
- [ ] Centralized logging.
- [ ] Application usage monitoring.
- [ ] Error monitoring.
- [ ] Service availability monitoring.
- [ ] User and tenant management.
- [ ] Subscription and billing architecture.
- [ ] Plan and feature management.

## Phase 10 — Deployment and Production

- [ ] Containerize services using Docker.
- [ ] Create Docker Compose configuration.
- [ ] Configure Nginx reverse proxy.
- [ ] Configure production PostgreSQL.
- [ ] Configure domain and subdomains or URL routing.
- [ ] Configure HTTPS.
- [ ] Implement production environment variables.
- [ ] Set up automated backups.
- [ ] Configure deployment pipelines.
- [ ] Perform security and performance testing.

# 9. Current Development Environment

| Service | Local address |
|---|---|
| Central React frontend | `http://localhost:5173/` |
| Central FastAPI backend | `http://127.0.0.1:8000/` |
| Central Swagger UI | `http://127.0.0.1:8000/docs` |
| Bike Showroom backend | `http://127.0.0.1:8001/` |

These addresses are for local development only.

## Running the Central Backend

PowerShell terminal:

```powershell
cd C:\Users\ADMINN\saas-platform\backend\platform

.\venv\Scripts\Activate.ps1

python -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

## Running Bike Showroom Backend

Use a separate PowerShell terminal:

```powershell
cd C:\Users\ADMINN\saas-platform\backend\applications\bike-showroom

.\venv\Scripts\Activate.ps1

python -m uvicorn main:app --reload --host 127.0.0.1 --port 8001
```

## Running Central Frontend

Use another PowerShell terminal:

```powershell
cd C:\Users\ADMINN\saas-platform\frontend\platform

npm run dev
```

# 10. Development Rules

1. Build the platform incrementally.
2. Do not recreate existing working components.
3. Maintain independent application environments.
4. Keep each application's backend dependencies isolated.
5. Keep application-specific code separate.
6. Test every API before connecting it to React.
7. Test every frontend feature after implementation.
8. Maintain database consistency.
9. Never expose database credentials in frontend code.
10. Commit stable milestones to GitHub.
11. Update this document after completing each major development phase.
12. Maintain a record of architectural changes and important decisions.

# 11. GitHub and Backup Strategy

GitHub is the project's version-control and backup system.

After completing a stable milestone:

```powershell
git status

git add .

git commit -m "Describe completed milestone"

git push origin main
```

Never commit:
- Python virtual environments.
- `node_modules`.
- `.env` files containing secrets.
- Passwords or private credentials.

Keep `PROJECT_PLAN.md` updated and committed to GitHub.

# 12. Current Next Task

**Resume development from Phase 5 — Application Management Dashboard.**

First implementation task:

Create an application registration form in the existing React dashboard.

The form must connect to the existing:

`POST /applications/`

After successful registration, refresh the dashboard data and display the new application.

Do not recreate the existing API.

---

# 13. Project Continuation Instructions

If the original ChatGPT conversation is unavailable, use this document as the project reference.

Before making code changes:

1. Inspect the current project folders.
2. Read this project plan.
3. Check the actual backend and frontend code.
4. Verify the current Git state.
5. Identify the last completed task.
6. Continue from the next incomplete task.

**Never assume that a planned feature has already been implemented. Verify the actual source code and test results first.**

**Project development principle: Build, test, verify, document, and then move to the next milestone.**