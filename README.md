# Full-Stack Production To-Do Application

A production-oriented, three-tier To-Do web application engineered for local development using Docker Compose and prepared for scalable deployment on Amazon Web Services (AWS).

---

## Table of Contents

1. [Architecture Overview](#1-architecture-overview)
2. [Technology Stack](#2-technology-stack)
3. [Project Structure](#3-project-structure)
4. [Environment Variables Configuration](#4-environment-variables-configuration)
5. [Quick Start with Docker Compose](#5-quick-start-with-docker-compose)
6. [Local Development (Without Docker)](#6-local-development-without-docker)
7. [Database Migrations with Prisma](#7-database-migrations-with-prisma)
8. [Accessing the Frontend Dashboard](#8-accessing-the-frontend-dashboard)
9. [REST API Documentation & Testing](#9-rest-api-documentation--testing)
10. [Inspecting MySQL Data](#10-inspecting-mysql-data)
11. [Networking: Local Docker vs. AWS Production](#11-networking-local-docker-vs-aws-production)
12. [AWS Deployment Guide (Three-Tier Architecture)](#12-aws-deployment-guide-three-tier-architecture)
13. [Troubleshooting Guide](#13-troubleshooting-guide)

---

## 1. Architecture Overview

This application adheres to a clean **Three-Tier Architecture** pattern:

1. **Presentation Tier (Frontend)**: Next.js (App Router) client application delivering a responsive, minimal interface with Tailwind CSS, Axios REST client, debounced search, status filtering, task statistics, and optimistic state updates.
2. **Application Tier (Backend)**: Node.js + Express.js REST API in TypeScript utilizing layered architecture (Controllers, Services, Routes, Middleware, Validators, and Config), centralized error handling, and Prisma ORM.
3. **Data Tier (Database)**: MySQL 8 relational database maintaining data persistence, indexing, and transactional integrity.

```mermaid
flowchart TD
    subgraph Client ["Client Browser"]
        Browser["User Browser"]
    end

    subgraph PresentationTier ["1. Presentation Tier (Port 3000)"]
        NextJS["Next.js App Router (Node.js 20 Alpine Standalone)"]
    end

    subgraph ApplicationTier ["2. Application Tier (Port 5000)"]
        ExpressApp["Express.js REST API (Node.js 20 Alpine)"]
        Validation["Zod Request Validation"]
        ServiceLayer["Task Service & Business Logic"]
        PrismaORM["Prisma Client ORM"]
        ExpressApp --> Validation --> ServiceLayer --> PrismaORM
    end

    subgraph DataTier ["3. Data Tier (Port 3306)"]
        MySQLDB[("MySQL 8.0 Engine\n(tasks table with indexes)")]
        Volume[("Persistent Docker Volume\nmysql_data")]
        MySQLDB --- Volume
    end

    Browser -->|HTTP Requests| NextJS
    NextJS -->|REST API Calls (Axios)| ExpressApp
    PrismaORM -->|TCP Connection Pool| MySQLDB
```

---

## 2. Technology Stack

### Frontend
- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS, PostCSS, Autoprefixer
- **HTTP Client**: Axios
- **Icons**: Lucide React

### Backend
- **Runtime & Framework**: Node.js & Express.js
- **Language**: TypeScript
- **ORM**: Prisma ORM v5
- **Validation**: Zod
- **Security**: CORS, environment variable validation

### Database
- **Engine**: MySQL 8.0
- **Driver**: Prisma Client with connection pooling
- **Migrations**: Automated schema migrations via Prisma

### DevOps & Containers
- **Containerization**: Docker multi-stage builds
- **Orchestration**: Docker Compose
- **Healthchecks**: Service dependency health checks (`condition: service_healthy`)

---

## 3. Project Structure

```text
todo-app/
├── backend/
│   ├── prisma/
│   │   ├── migrations/
│   │   │   ├── 20240101000000_init/
│   │   │   │   └── migration.sql
│   │   │   └── migration_lock.toml
│   │   └── schema.prisma           # Prisma schema definition
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.ts               # Prisma database singleton & connection
│   │   │   └── index.ts            # Environment variable validation schema
│   │   ├── controllers/
│   │   │   ├── health.controller.ts# /health probe controller
│   │   │   └── task.controller.ts  # Task HTTP request handlers
│   │   ├── middleware/
│   │   │   ├── error.middleware.ts # Centralized error handler
│   │   │   ├── notFound.middleware.ts # 404 handler
│   │   │   └── validate.middleware.ts # Generic Zod request validator
│   │   ├── routes/
│   │   │   ├── health.routes.ts    # Health check route
│   │   │   ├── index.ts            # Route aggregation
│   │   │   └── task.routes.ts      # Task REST routes
│   │   ├── services/
│   │   │   └── task.service.ts     # Business logic & database operations
│   │   ├── utils/
│   │   │   └── errors.ts           # Operational HTTP error classes
│   │   ├── validators/
│   │   │   └── task.validator.ts   # Zod request validation schemas
│   │   ├── app.ts                  # Express application setup
│   │   └── server.ts               # Server entry point & graceful shutdown
│   ├── .dockerignore
│   ├── .env.example
│   ├── docker-entrypoint.sh        # Startup script: runs migrations then server
│   ├── Dockerfile                  # Multi-stage production container build
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/
│   ├── public/
│   │   └── robots.txt
│   ├── src/
│   │   ├── app/
│   │   │   ├── globals.css         # Tailwind CSS directives & theme
│   │   │   ├── layout.tsx          # Root HTML layout & metadata
│   │   │   └── page.tsx            # Main dashboard component
│   │   ├── components/
│   │   │   ├── EmptyState.tsx      # Clean empty state when no tasks exist
│   │   │   ├── ErrorMessage.tsx    # Network/API error banner with retry
│   │   │   ├── Header.tsx          # App header & real-time API status badge
│   │   │   ├── Pagination.tsx      # Responsive page navigation
│   │   │   ├── TaskEditModal.tsx   # Modal for editing task details
│   │   │   ├── TaskFilters.tsx     # Status tabs (All, Pending, Completed) & search
│   │   │   ├── TaskForm.tsx        # Add task form with validation
│   │   │   ├── TaskItem.tsx        # Task card with toggle, edit, delete
│   │   │   └── TaskStats.tsx       # Statistics cards (Total, Completed, Pending)
│   │   ├── lib/
│   │   │   └── api.ts              # Axios HTTP client
│   │   └── types/
│   │       └── task.ts             # Shared TypeScript interfaces
│   ├── .dockerignore
│   ├── .env.example
│   ├── Dockerfile                  # Next.js standalone multi-stage build
│   ├── next.config.mjs
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.ts
│   └── tsconfig.json
│
├── .env.example                    # Root environment variables for Docker Compose
├── .gitignore
├── docker-compose.yml              # Multi-container orchestration definition
└── README.md                       # Comprehensive project documentation
```

---

## 4. Environment Variables Configuration

Copy the example configuration files before running the application:

```bash
# Root (Docker Compose)
cp .env.example .env

# Backend
cp backend/.env.example backend/.env

# Frontend
cp frontend/.env.example frontend/.env.local
```

### Environment Variable Reference

| Variable | Scope | Default / Example | Purpose |
|---|---|---|---|
| `NEXT_PUBLIC_API_URL` | Frontend | `http://localhost:5000` | REST API base URL accessible from browser |
| `PORT` | Backend | `5000` | Port Express server listens on |
| `DATABASE_URL` | Backend | `mysql://app_user:change_me@mysql:3306/todo_db` | Connection string for MySQL |
| `CORS_ORIGIN` | Backend | `http://localhost:3000` | Allowed origin for Cross-Origin Resource Sharing |
| `NODE_ENV` | Both | `development` / `production` | Execution environment |
| `MYSQL_DATABASE` | MySQL | `todo_db` | Database schema name |
| `MYSQL_USER` | MySQL | `app_user` | Application MySQL user |
| `MYSQL_PASSWORD` | MySQL | `change_me` | Application MySQL password |
| `MYSQL_ROOT_PASSWORD` | MySQL | `change_root_password` | MySQL root administrative password |
| `MYSQL_LOCAL_PORT` | Compose | `3306` | Host port exposed for MySQL inspection |

---

## 5. Quick Start with Docker Compose

Ensure Docker and Docker Compose are installed on your machine.

### 1. Build and Start the Entire Application

```bash
docker compose up --build
```

To run containers detached in the background:

```bash
docker compose up --build -d
```

### 2. Startup Sequence Verification

Docker Compose coordinates service startup reliably:
1. `mysql` container starts and initializes database files on the named volume `mysql_data`.
2. MySQL performs built-in healthchecks using `mysqladmin ping`.
3. Once MySQL is reported healthy, `backend` starts.
4. `backend` runs `docker-entrypoint.sh`, which automatically applies all Prisma migrations (`npx prisma migrate deploy`), then starts the Express API server.
5. `backend` satisfies its healthcheck probe at `/health`.
6. `frontend` starts and connects to `backend`.

### 3. Check Container Health

```bash
docker compose ps
```

You should observe all three containers in a `healthy` or `running` state:
- `todo-mysql`: Ports `0.0.0.0:3306->3306/tcp` (healthy)
- `todo-backend`: Ports `0.0.0.0:5000->5000/tcp` (healthy)
- `todo-frontend`: Ports `0.0.0.0:3000->3000/tcp` (running)

### 4. Viewing Logs

```bash
# Follow all container logs
docker compose logs -f

# Follow specific container logs
docker compose logs -f backend
docker compose logs -f frontend
docker compose logs -f mysql
```

### 5. Stopping Containers

```bash
# Stop and remove containers (preserves database data)
docker compose down

# Stop and remove containers AND delete the persistent database volume
docker compose down -v
```

> **Data Persistence Guarantee**: Normal `docker compose down` retains the named Docker volume `mysql_data`. Tasks created in the database persist across container rebuilds and restarts.

---

## 6. Local Development (Without Docker)

### Prerequisites
- Node.js 18+ or 20+
- MySQL Server 8.0 running locally on port 3306

### Step 1: Set Up MySQL Database
Log in to your local MySQL CLI:
```sql
CREATE DATABASE todo_db;
CREATE USER 'app_user'@'localhost' IDENTIFIED BY 'change_me';
GRANT ALL PRIVILEGES ON todo_db.* TO 'app_user'@'localhost';
FLUSH PRIVILEGES;
```

### Step 2: Configure & Start Backend
```bash
cd backend

# 1. Install dependencies
npm install

# 2. Configure environment
# Ensure DATABASE_URL in .env points to your local MySQL:
# DATABASE_URL="mysql://app_user:change_me@localhost:3306/todo_db"

# 3. Generate Prisma client
npm run prisma:generate

# 4. Apply migrations
npm run prisma:migrate

# 5. Start development server
npm run dev
```
Backend API will start at `http://localhost:5000`.

### Step 3: Configure & Start Frontend
In a new terminal window:
```bash
cd frontend

# 1. Install dependencies
npm install

# 2. Start Next.js development server
npm run dev
```
Open your browser at `http://localhost:3000`.

---

## 7. Database Migrations with Prisma

The application schema is defined in [backend/prisma/schema.prisma](file:///d:/Projects/Aws/todo-app/backend/prisma/schema.prisma):

```prisma
enum TaskStatus {
  PENDING
  COMPLETED
}

model Task {
  id          Int        @id @default(autoincrement())
  title       String     @db.VarChar(255)
  description String?    @db.Text
  status      TaskStatus @default(PENDING)
  createdAt   DateTime   @default(now()) @map("created_at")
  updatedAt   DateTime   @updatedAt @map("updated_at")

  @@index([status])
  @@index([createdAt])
  @@map("tasks")
}
```

### Applying Migrations

#### Inside Docker Compose:
Migrations run automatically on container boot via `docker-entrypoint.sh`. To manually trigger deployment inside the running container:
```bash
docker compose exec backend npx prisma migrate deploy
```

#### During Local Development:
```bash
cd backend
npx prisma migrate dev
```

### Launching Prisma Studio
Prisma Studio provides a visual GUI to view and edit database rows:
```bash
cd backend
npx prisma studio
```
Navigate to `http://localhost:5555`.

---

## 8. Accessing the Frontend Dashboard

Open your web browser and navigate to:
```
http://localhost:3000
```

### Features Available:
1. **Header & Health Indicator**: Displays "My Tasks" title with a live badge reflecting backend connection status.
2. **Task Statistics**: Three summary cards calculating Total, Completed, and Pending tasks dynamically.
3. **Create Task**: Form with Title input (required, max 255 chars) and Description textarea (optional).
4. **Search by Title**: Instant debounced search bar to filter tasks as you type.
5. **Status Filter Tabs**: Filter tasks by `All`, `Pending`, or `Completed`.
6. **Complete / Undo Action**: Checkbox button to quickly toggle between `PENDING` and `COMPLETED`.
7. **Edit Task Modal**: Full modal dialog to edit title, description, and status.
8. **Delete Task**: Delete action with confirmation prompt.
9. **Pagination**: Previous/Next navigation with item range counters.
10. **Empty & Error States**: Dedicated visual states when no tasks match a search or when the backend is unreachable.

---

## 9. REST API Documentation & Testing

The backend Express application exposes standard REST endpoints.

### API Summary

| Method | Endpoint | Description | Query / Body Parameters |
|---|---|---|---|
| `GET` | `/health` | Health probe (server & DB status) | None |
| `GET` | `/api/tasks` | Get paginated list of tasks | `page`, `limit`, `status`, `search` |
| `GET` | `/api/tasks/:id` | Get single task by ID | Path param `:id` |
| `POST` | `/api/tasks` | Create a new task | `{ "title": "...", "description": "..." }` |
| `PUT` | `/api/tasks/:id` | Update task fields | `{ "title": "...", "description": "...", "status": "..." }` |
| `PATCH` | `/api/tasks/:id/status` | Update task status | `{ "status": "COMPLETED" \| "PENDING" }` |
| `DELETE` | `/api/tasks/:id` | Delete a task | Path param `:id` |

---

### Sample cURL Commands

#### 1. Health Check
```bash
curl -X GET http://localhost:5000/health
```
**Expected Response (HTTP 200)**:
```json
{
  "status": "healthy",
  "timestamp": "2026-11-20T19:00:00.000Z",
  "uptimeSeconds": 42,
  "environment": "production",
  "responseLatencyMs": 4,
  "services": {
    "database": {
      "status": "connected",
      "latencyMs": 3
    }
  }
}
```

#### 2. Create a Task
```bash
curl -X POST http://localhost:5000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Configure AWS Application Load Balancer",
    "description": "Set up target groups and HTTPS listener on AWS ALB"
  }'
```
**Expected Response (HTTP 201)**:
```json
{
  "success": true,
  "message": "Task created successfully",
  "data": {
    "id": 1,
    "title": "Configure AWS Application Load Balancer",
    "description": "Set up target groups and HTTPS listener on AWS ALB",
    "status": "PENDING",
    "createdAt": "2026-11-20T19:00:00.000Z",
    "updatedAt": "2026-11-20T19:00:00.000Z"
  }
}
```

#### 3. Get All Tasks (with Pagination, Filter, and Search)
```bash
curl -X GET "http://localhost:5000/api/tasks?page=1&limit=10&status=ALL&search=Load"
```
**Expected Response (HTTP 200)**:
```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "title": "Configure AWS Application Load Balancer",
      "description": "Set up target groups and HTTPS listener on AWS ALB",
      "status": "PENDING",
      "createdAt": "2026-11-20T19:00:00.000Z",
      "updatedAt": "2026-11-20T19:00:00.000Z"
    }
  ],
  "pagination": {
    "total": 1,
    "page": 1,
    "limit": 10,
    "totalPages": 1,
    "hasNextPage": false,
    "hasPrevPage": false
  },
  "stats": {
    "total": 1,
    "completed": 0,
    "pending": 1
  }
}
```

#### 4. Get a Task by ID
```bash
curl -X GET http://localhost:5000/api/tasks/1
```

#### 5. Update Task Status
```bash
curl -X PATCH http://localhost:5000/api/tasks/1/status \
  -H "Content-Type: application/json" \
  -d '{ "status": "COMPLETED" }'
```
**Expected Response (HTTP 200)**:
```json
{
  "success": true,
  "message": "Task marked as completed",
  "data": {
    "id": 1,
    "title": "Configure AWS Application Load Balancer",
    "description": "Set up target groups and HTTPS listener on AWS ALB",
    "status": "COMPLETED",
    "createdAt": "2026-11-20T19:00:00.000Z",
    "updatedAt": "2026-11-20T19:05:00.000Z"
  }
}
```

#### 6. Update Task Details
```bash
curl -X PUT http://localhost:5000/api/tasks/1 \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Configure AWS Application Load Balancer (Verified)",
    "description": "Target group health checks are passing smoothly"
  }'
```

#### 7. Delete a Task
```bash
curl -X DELETE http://localhost:5000/api/tasks/1
```
**Expected Response (HTTP 200)**:
```json
{
  "success": true,
  "message": "Task deleted successfully",
  "data": { "id": 1 }
}
```

---

## 10. Inspecting MySQL Data

### Method 1: Using MySQL CLI Inside Docker Container
Connect directly into the MySQL container:
```bash
docker compose exec mysql mysql -u app_user -pchange_me todo_db
```

Run SQL queries:
```sql
SHOW TABLES;
DESCRIBE tasks;
SELECT id, title, status, created_at FROM tasks;
```

### Method 2: Using a GUI Client (DBeaver, TablePlus, MySQL Workbench)
Since port `3306` is forwarded to your host machine:
- **Host**: `127.0.0.1` or `localhost`
- **Port**: `3306`
- **User**: `app_user`
- **Password**: `change_me`
- **Database**: `todo_db`

---

## 11. Networking: Local Docker vs. AWS Production

Understanding the difference between local Docker networking and production AWS VPC networking is crucial for deploying this three-tier architecture.

```mermaid
graph LR
    subgraph LocalDocker ["Local Docker Compose Network"]
        direction TB
        L_Bridge["Docker Bridge (todo-network)"]
        L_Front["Frontend Container\n(Calls http://localhost:5000 from client)"]
        L_Back["Backend Container\n(Resolves 'mysql:3306' via internal Docker DNS)"]
        L_DB["MySQL Container\n(Listens on internal port 3306)"]
        L_Back -->|Internal DNS| L_DB
    end

    subgraph AWSVPC ["AWS Production VPC Network"]
        direction TB
        ALB["Application Load Balancer\n(Public Subnets)"]
        EC2_Front["Frontend (EC2 in Private Subnet)\n(Public Route via ALB)"]
        EC2_Back["Backend (EC2 in Private Subnet)\n(Internal Route via ALB / Service Discovery)"]
        RDS_DB[("Amazon RDS MySQL Multi-AZ\n(Isolated DB Subnet Group)")]
        
        ALB -->|Path /api or subdomain| EC2_Back
        ALB -->|Default Path /| EC2_Front
        EC2_Back -->|Private Security Group Rule (Port 3306)| RDS_DB
    end
```

### Key Differences Comparison Table

| Aspect | Local Docker Compose | Production AWS Architecture |
|---|---|---|
| **Network Isolation** | Single user-defined bridge network (`todo-network`) | Virtual Private Cloud (VPC) with Public, Private Application, and Private Database Subnets |
| **Service Discovery / DNS** | Docker embedded DNS resolver maps container names (e.g., `mysql` resolves to `172.x.x.x`) | Route 53 Private Hosted Zones, AWS Cloud Map, or RDS Endpoint DNS names |
| **Frontend-to-Backend Calls** | Executed in the user's browser, calling `http://localhost:5000` via host port forwarding | Browser calls ALB DNS name (e.g., `https://api.yourdomain.com` or `https://yourdomain.com/api`) routed securely to Backend EC2/ECS |
| **Backend-to-Database Calls** | Backend calls `mysql:3306` directly inside Docker bridge | Backend calls private RDS endpoint (e.g. `todo-db.c7x.us-east-1.rds.amazonaws.com:3306`) |
| **Security Controls** | Host port exposure (`ports: ["3000:3000"]`) | Security Groups with strict ingress/egress rules, Network ACLs, and IAM instance roles |
| **Database Exposure** | Port 3306 exposed on host for local inspection | RDS database placed in non-routable private subnets; strictly inaccessible from public internet |

---

## 12. AWS Deployment Guide (Three-Tier Architecture)

Follow these steps to deploy this application on AWS using EC2, Amazon RDS, Amazon ECR, and an Application Load Balancer (ALB).

### Architecture Target Blueprint
- **VPC**: 1 VPC across 2 Availability Zones (e.g., `us-east-1a`, `us-east-1b`).
- **Subnets**:
  - 2 Public Subnets (for ALB and NAT Gateway).
  - 2 Private Application Subnets (for Frontend and Backend EC2 instances).
  - 2 Private Database Subnets (for Amazon RDS Multi-AZ).
- **Compute**: EC2 instances running Docker (or AWS ECS Fargate).
- **Database**: Amazon RDS for MySQL 8.0.
- **Registry**: Amazon Elastic Container Registry (ECR).
- **Load Balancing**: Application Load Balancer with HTTPS listener and ACM certificate.

---

### Step 1: Create Amazon ECR Repositories & Push Docker Images

1. Authenticate Docker with Amazon ECR:
```bash
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com
```

2. Create repositories:
```bash
aws ecr create-repository --repository-name todo-backend --region us-east-1
aws ecr create-repository --repository-name todo-frontend --region us-east-1
```

3. Build, tag, and push Backend:
```bash
cd backend
docker build -t todo-backend:latest .
docker tag todo-backend:latest <ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com/todo-backend:latest
docker push <ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com/todo-backend:latest
```

4. Build, tag, and push Frontend:
*(Pass your production API domain as build argument)*
```bash
cd ../frontend
docker build \
  --build-arg NEXT_PUBLIC_API_URL=https://api.yourdomain.com \
  -t todo-frontend:latest .
docker tag todo-frontend:latest <ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com/todo-frontend:latest
docker push <ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com/todo-frontend:latest
```

---

### Step 2: Provision Amazon RDS MySQL 8

1. In the AWS RDS Console, create a **DB Subnet Group** referencing the two Private Database Subnets.
2. Launch a **MySQL 8.0** RDS DB instance:
   - **DB instance identifier**: `todo-production-db`
   - **Master username**: `app_user`
   - **Master password**: `<strong-secure-password>`
   - **Initial database name**: `todo_db`
   - **VPC Security Group**: Create `rds-sg` allowing TCP Ingress on port `3306` only from `backend-sg`.
   - **Public Access**: No.

---

### Step 3: Configure Security Groups

- **`alb-sg`**:
  - Ingress: HTTP 80 & HTTPS 443 from `0.0.0.0/0`.
  - Egress: Traffic to `frontend-sg` (port 3000) and `backend-sg` (port 5000).
- **`frontend-sg`**:
  - Ingress: Port 3000 only from `alb-sg`.
  - Egress: Outbound for package updates / NTP.
- **`backend-sg`**:
  - Ingress: Port 5000 only from `alb-sg`.
  - Egress: Outbound to `rds-sg` on port 3306.
- **`rds-sg`**:
  - Ingress: Port 3306 only from `backend-sg`.
  - Egress: None.

---

### Step 4: Run Backend on EC2
On an EC2 instance assigned IAM role with `AmazonEC2ContainerRegistryReadOnly`:

```bash
# Pull backend image
docker pull <ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com/todo-backend:latest

# Run backend container with RDS connection string
docker run -d \
  --name todo-backend \
  --restart always \
  -p 5000:5000 \
  -e PORT=5000 \
  -e DATABASE_URL="mysql://app_user:<password>@<rds-endpoint>:3306/todo_db" \
  -e CORS_ORIGIN="https://yourdomain.com" \
  -e NODE_ENV="production" \
  <ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com/todo-backend:latest
```

> **Automated Migrations in Production**: Because the backend Docker image uses `docker-entrypoint.sh`, running `docker run` automatically applies any pending Prisma migrations to Amazon RDS before launching the server!

---

### Step 5: Run Frontend on EC2
```bash
# Pull frontend image
docker pull <ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com/todo-frontend:latest

# Run frontend container
docker run -d \
  --name todo-frontend \
  --restart always \
  -p 3000:3000 \
  -e NODE_ENV="production" \
  <ACCOUNT_ID>.dkr.ecr.us-east-1.amazonaws.com/todo-frontend:latest
```

---

### Step 6: Configure Application Load Balancer (ALB)

1. Create target groups:
   - `tg-frontend`: Protocol HTTP, Port 3000, Health check path `/`.
   - `tg-backend`: Protocol HTTP, Port 5000, Health check path `/health`.
2. Configure ALB Listener Rules:
   - Path `/api/*` or Host `api.yourdomain.com` -> Forward to `tg-backend`.
   - Path `/health` -> Forward to `tg-backend`.
   - Default route `/*` -> Forward to `tg-frontend`.

---

## 13. Troubleshooting Guide

### 1. `Can't connect to MySQL server / Connection refused`
- **Cause**: MySQL container is still initializing or MySQL is not healthy.
- **Fix**: The Docker Compose file includes a healthcheck and `depends_on: { condition: service_healthy }` to prevent backend from starting prematurely. If starting without Compose, ensure MySQL has started and verify `DATABASE_URL` credentials.

### 2. `Port 3000 / 5000 / 3306 already in use`
- **Cause**: Another process on your host machine is occupying the port.
- **Fix**: Identify and stop the conflicting process, or adjust `MYSQL_LOCAL_PORT` in `.env`.

### 3. `CORS Error: Origin not allowed`
- **Cause**: The frontend URL does not match `CORS_ORIGIN` in the backend environment.
- **Fix**: Update `CORS_ORIGIN` in `backend/.env` (or root `.env`) to match the frontend origin (e.g. `http://localhost:3000` or `https://yourdomain.com`).

### 4. `PrismaClientKnownRequestError: P2025`
- **Cause**: Record not found when updating or deleting a task.
- **Fix**: The backend automatically captures this and returns a clean HTTP 404 response with `{ success: false, message: "The requested record was not found" }`.

### 5. `Docker daemon is not running`
- **Cause**: Docker Desktop service is stopped.
- **Fix**: Launch Docker Desktop and wait until the whale icon shows "Engine running" before executing `docker compose up --build`.

---

## License

This project is open-source and free to use for production and educational purposes.
"# aws-practical" 
