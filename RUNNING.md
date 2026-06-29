# Running CommunityAid NYC

This is a monorepo with two parts:

```
communityaid-nyc/
├── backend/    Spring Boot REST API + H2 database (Java)
└── frontend/   React app (Vite)
```

You only need two things installed:

| Tool | Version | Why | Check |
|------|---------|-----|-------|
| **Java (JDK)** | 17 or newer | runs the backend | `java -version` |
| **Node.js** | 18 or newer | builds the React frontend | `node -v` |

> You do **not** need to install Maven or PostgreSQL.
> - Maven is bundled via the wrapper (`mvnw` / `mvnw.cmd`) — it downloads itself.
> - The database is **H2**, an embedded file database. It needs no install and
>   rebuilds its sample data from `backend/src/main/resources/data.sql` on every
>   start.

---

## Option A — One port, for the demo (recommended)

Builds the React app into the backend so a single Spring Boot server serves
**everything** at `http://localhost:8080`. Nothing else to start.

Open a terminal (PowerShell or CMD) in the project root:

```cmd
cd frontend
npm install
npm run build
cd ..\backend
mvnw.cmd spring-boot:run
```

Then open **http://localhost:8080** in your browser.

When it starts, you'll see `Started CommunityAidApplication` in the console.
Press `Ctrl+C` in the terminal to stop it.

---

## Option B — Two servers, for active development

Run the backend and the React dev server separately. The dev server
auto-reloads when you edit frontend files and proxies API calls to the backend,
so there's no CORS setup.

**Terminal 1 — backend:**
```cmd
cd backend
mvnw.cmd spring-boot:run
```

**Terminal 2 — frontend:**
```cmd
cd frontend
npm install
npm run dev
```

Then open the URL the dev server prints, usually **http://localhost:5173**.

---

## Using the app

- **Browse** — the home page lists all approved resources. Filter by category,
  borough, and ZIP code.
- **Resource detail** — click any resource name for its full details.
- **Submit a Resource** — anyone can submit a new resource (no login). It is
  saved as *pending* and does **not** appear publicly until an admin approves it.
- **Admin** — sign in to review the pending queue and approve or reject
  submissions.

### Admin login (hardcoded for the MVP)

| Username | Password           |
|----------|--------------------|
| `admin`  | `communityaid2026` |

> The password is set in `backend/src/main/resources/application.properties`
> under `app.admin.password`. Change it there if you like.

---

## Handy extras

- **H2 database console:** while the backend is running, open
  `http://localhost:8080/h2-console`.
  JDBC URL `jdbc:h2:file:./data/communityaid`, user `sa`, no password.
  Useful for showing the data layer during a demo.
- **Reset the data:** the sample data reloads on every restart, so you can demo
  the submit → approve flow repeatedly. To wipe it completely, delete the
  `backend/data/` folder while the app is stopped.

---

## How it fits together (for explaining the architecture)

```
Browser ──HTTP──> Spring Boot (:8080)
                    ├── /            → React app (static files)
                    ├── /api/...     → REST controllers
                    │      ├── ResourceController  (public: browse, detail, submit)
                    │      └── AdminController      (Basic-auth: pending, approve, reject)
                    └── JPA / Hibernate ──> H2 database (./data)
```

- React talks to the backend only through `/api/...` JSON endpoints.
- Public users can read approved resources and submit new ones (always saved as
  `PENDING`).
- Admin endpoints require HTTP Basic auth, checked in `AdminAuth.java`.
- One `Resource` table holds everything; events are simply rows with
  `category = "Event"`.
```
