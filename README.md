# Civix — Digital Civic Engagement & Petition Platform

A full-stack civic engagement platform where citizens create and sign petitions, vote
in public sentiment polls, and officials respond and publish accountability reports.

| Layer     | Tech                                   | URL / Port |
|-----------|----------------------------------------|------------|
| Frontend  | **Angular 21** (standalone, zoneless)  | http://localhost:4400 |
| Backend   | **Spring Boot 3.5** (Java 21, JWT)     | http://localhost:8080/api |
| Database  | **MongoDB 7** (NoSQL)                  | localhost:27017 (Docker) |

## Demo accounts (seeded automatically)

| Role     | Email               | Password      |
|----------|---------------------|---------------|
| Citizen  | `citizen@civix.app` | `password123` |
| Official | `official@civix.app`| `password123` |

You can also register a brand-new citizen or official from the sign-up screen.

## Modules (per the spec)

- **A. Authentication & Roles** — register/login as citizen or official, JWT auth,
  geo-location, optional official ID verification.
- **B. Petition Management** — create / edit / delete / sign petitions; filter by
  location, category and status (`active`, `under_review`, `closed`).
- **C. Public Polling & Voting** — create polls, one-vote-per-user, live sentiment bars.
- **D. Governance Dashboard & Reporting** — officials respond to petitions and change
  status; analytics dashboard with status breakdowns + CSV export.

## Data model (MongoDB collections)

`users`, `petitions` (embeds official `responses`), `signatures`, `polls` (embeds
`options`), `votes`, `admin_logs`. Unique indexes prevent double-signing and double-voting.

---

## Running the project

Prerequisites: **Docker**, **Node 20+ / Angular CLI**, and a JDK (only used to build the jar).

### 1. Database (MongoDB in Docker)
```bash
docker run -d --name civix-mongo -p 27017:27017 mongo:7
docker network create civix-net
docker network connect civix-net civix-mongo
```

### 2. Backend (Spring Boot)
```bash
cd backend
./mvnw -DskipTests package
docker build -t civix-backend:latest .
docker run -d --name civix-backend --network civix-net -p 8080:8080 \
  -e SPRING_DATA_MONGODB_URI=mongodb://civix-mongo:27017/civix \
  civix-backend:latest
```

> **Why the backend runs in Docker:** the host has JDK 24 on Windows, whose NIO selector
> self-pipe depends on AF_UNIX sockets, which are non-functional on this machine
> (`SocketException: Invalid argument: connect`). Running on JDK 21 / Linux (epoll) inside
> Docker sidesteps it entirely. To run natively instead, use a JDK ≤ 21 and
> `./mvnw spring-boot:run` with a local MongoDB.

### 3. Frontend (Angular)
```bash
cd frontend
npm install
npx ng serve --port 4400
```

Open **http://localhost:4400**.

## Key API endpoints

```
POST /api/auth/register | /api/auth/login | GET /api/auth/me
GET  /api/petitions?category=&location=&status=   POST /api/petitions
GET  /api/petitions/{id}   POST /api/petitions/{id}/sign
POST /api/petitions/{id}/respond   PATCH /api/petitions/{id}/status
GET  /api/polls   POST /api/polls   POST /api/polls/{id}/vote
GET  /api/officials
GET  /api/reports/overview | /api/reports/my-activity | /api/reports/export (CSV)
```
