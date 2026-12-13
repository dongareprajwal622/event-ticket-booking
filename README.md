# Event Ticket Booking System (TicketPulse)

A full-stack Event Ticket Booking System built using strict Test-Driven Development (TDD), clean layered architecture, and atomic database transactions for concurrency-safe seat reservations.

---

## Project Overview

- **Standard Users** can register, sign in with JWT bearer authentication, browse upcoming events chronologically, search/filter events by name, venue, category, date range, and price range, book whole-integer ticket quantities, and cancel confirmed bookings before an event begins.
- **Administrators** (seeded exclusively via CLI script using environment variables) can create, update, and delete events (guarded against deleting events with confirmed bookings) and replenish seat capacity atomically.
- **Concurrency Safety**: Ticket booking and booking cancellation execute atomic conditional SQL `UPDATE` statements within a single transaction (with SQLite `BEGIN IMMEDIATE` serialization in test/local SQLite and row-level locking in PostgreSQL), guaranteeing `seats_available` never goes negative or over-restores under concurrent requests.

---

## Tech Stack & Architecture

### Backend
- **Framework & Runtime**: Python 3.11+ (verified on 3.14.7), FastAPI, Pydantic v2, pydantic-settings
- **Persistence**: SQLAlchemy 2.x, Alembic migrations, PostgreSQL 16 (via Docker Compose), real SQLite file DB for automated tests
- **Security**: PyJWT (HS256 bearer tokens), `passlib[bcrypt]`
- **Tooling**: `pytest`, `pytest-cov`, `httpx`, `ruff`
- **Layered Architecture (`backend/app/`)**:
  - `routers/`: HTTP routing, request/response schemas, dependency injection only (no business logic)
  - `services/`: Business rules and domain validation depending on repository `Protocol` abstractions
  - `repositories/`: `interfaces.py` (`Protocol` contracts) + SQLAlchemy implementations
  - `models/`: SQLAlchemy 2.x ORM models (`User`, `Event`, `Booking`) with DB check constraints
  - `schemas/`: Pydantic v2 request/response models and strict whole-integer validators
  - `core/`: `config.py`, `database.py`, `security.py`, `dependencies.py`, and central `exceptions.py` handler returning `{ "detail": "<message>" }`

### Frontend
- **Framework**: React 18 + Vite (JavaScript/JSX), Tailwind CSS, React Router v6
- **Testing**: Vitest + React Testing Library + jsdom
- **Structure (`frontend/src/`)**:
  - `api/`: Single fetch client (`client.js`) attaching the JWT bearer token and normalizing API errors
  - `context/` & `hooks/`: `AuthContext` / `useAuth`, `ToastContext` / `useToast`
  - `components/`: `Navbar`, `ProtectedRoute`, `AuthForm`, `EventCard`, `SearchFilterBar`, `BookingDialog`, `BookingList`, `AdminEventModal`, `AddSeatsModal`, `ToastContainer`
  - `pages/`: `LoginPage`, `RegisterPage`, `EventsPage`, `MyBookingsPage`, `AdminPage`

---

## Local Setup

### 1. Environment Variables

Copy the example env files before running locally (never commit `.env` files):

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

### 2. Run PostgreSQL & Backend with Docker Compose

```bash
docker compose up -d db
```

Or run the full Postgres + Backend stack via Docker Compose:

```bash
docker compose up --build
```

### 3. Backend Local Development & Migrations

```bash
cd backend
python -m venv .venv
# Windows PowerShell:
.\.venv\Scripts\Activate.ps1
# macOS / Linux:
# source .venv/bin/activate

pip install -r requirements.txt

# Run Alembic migrations (ensure DATABASE_URL in backend/.env points to your DB)
alembic upgrade head

# Seed the initial admin user (reads ADMIN_EMAIL and ADMIN_PASSWORD from env / .env)
python scripts/seed_admin.py

# Start FastAPI dev server
uvicorn app.main:app --reload --port 8000
```

### 4. Frontend Local Development

```bash
cd frontend
npm install
npm run dev
```

The frontend runs on `http://localhost:5173` and proxies `/api` requests to `http://localhost:8000`.

### 5. Running Tests & Linters

**Backend (`backend/`):**

```bash
ruff check .
pytest --cov=app --cov-report=term-missing
```

**Frontend (`frontend/`):**

```bash
npm test
npm run build
```

---

## API Summary

All routes are prefixed with `/api`. Every endpoint except `/api/auth/register`, `/api/auth/login`, and `/api/health` requires `Authorization: Bearer <token>`. Error responses return `{ "detail": "<clear message>" }`.

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new `user` account (`409` on duplicate email) |
| `POST` | `/api/auth/login` | Public | Authenticate and return `{ access_token, token_type, user }` |
| `GET` | `/api/events` | User / Admin | List upcoming events (`starts_at > now`) ordered chronologically |
| `GET` | `/api/events/search` | User / Admin | Filter events (`name`, `venue`, `category`, `date_from`, `date_to`, `min_price`, `max_price`) |
| `POST` | `/api/events` | Admin | Create an event (`409` if code already exists) |
| `PUT` | `/api/events/{id}` | Admin | Update an event (`409` on conflicting code; own code allowed) |
| `DELETE` | `/api/events/{id}` | Admin | Delete an event (`409` if confirmed bookings exist) |
| `POST` | `/api/events/{id}/add-seats` | Admin | Add whole-integer `seats >= 1` atomically (`422` on floats/strings/bools) |
| `POST` | `/api/events/{id}/book` | User / Admin | Book `tickets >= 1` for upcoming event (`400` past, `409` insufficient seats) |
| `GET` | `/api/bookings/me` | User / Admin | List the authenticated user's bookings with event details |
| `POST` | `/api/bookings/{id}/cancel` | Owner | Cancel confirmed booking before start and return seats (`403` non-owner, `409` double cancel) |

---

## Test Report

### Backend (`pytest --cov=app --cov-report=term-missing`)

- **94 passed** across unit tests (services with fake repositories, security utilities, auth dependencies, admin seed) and integration tests (FastAPI `TestClient` + real SQLite file database + multi-threaded concurrency stress tests).
- **97% total coverage** across `app/`.
- `ruff check .`: `All checks passed!`

```text
=============================== tests coverage ================================
_______________ coverage: platform win32, python 3.14.7-final-0 _______________

Name                               Stmts   Miss  Cover   Missing
----------------------------------------------------------------
app\__init__.py                        0      0   100%
app\core\__init__.py                   0      0   100%
app\core\config.py                    14      0   100%
app\core\database.py                  24      4    83%   34-38
app\core\dependencies.py              43      2    95%   71-72
app\core\exceptions.py                44      2    95%   55, 86
app\core\security.py                  26      1    96%   58
app\models\__init__.py                 5      0   100%
app\models\base.py                    19      4    79%   15, 17, 22, 25
app\models\booking.py                 22      0   100%
app\models\event.py                   24      0   100%
app\models\user.py                    14      0   100%
app\repositories\__init__.py           0      0   100%
app\repositories\booking_repo.py      55      2    96%   88-89
app\repositories\event_repo.py        67      0   100%
app\repositories\interfaces.py         9      0   100%
app\repositories\user_repo.py         17      0   100%
app\routers\__init__.py                0      0   100%
app\routers\auth.py                   13      0   100%
app\routers\bookings.py               14      0   100%
app\routers\events.py                 46      2    96%   33-34
app\schemas\__init__.py                0      0   100%
app\schemas\auth.py                   32      1    97%   20
app\schemas\booking.py                 9      0   100%
app\schemas\common.py                 13      1    92%   21
app\schemas\event.py                  25      1    96%   26
app\services\__init__.py               0      0   100%
app\services\auth_service.py          19      0   100%
app\services\booking_service.py       39      0   100%
app\services\event_service.py         39      0   100%
----------------------------------------------------------------
TOTAL                                632     20    97%
====================== 94 passed, 1 warning in 17.68s ========================
```

### Frontend (`npm test`)

- **4 test files passed, 9 tests passed** (`AuthForm.test.jsx`, `EventCard.test.jsx`, `BookingDialog.test.jsx`, `BookingList.test.jsx`).
- `npm run build`: succeeded cleanly (`dist/` bundle generated).

### Screenshots

> _Placeholder: Add UI screenshots here (e.g., Login/Register, Events Dashboard with filters, Booking Quantity Dialog, My Bookings, and Admin Event Management)._

---

## My AI Usage

### Tools Used
- **Antigravity (Gemini)**: Used as an AI pair-programming assistant to plan the architecture, drive strict slice-by-slice TDD (`test:` -> `feat:` -> `refactor:`), generate backend/frontend code, and verify coverage and linting.

### How They Were Used
- Designed the layered FastAPI backend (`routers`, `services`, `repositories` with `Protocol` abstractions, `models`, `schemas`, `core`) and React + Tailwind frontend structure.
- Wrote failing unit and integration tests before implementing each vertical slice, verified failure output, implemented minimal passing code, and checked concurrency safety with multi-threaded SQLite file DB tests.
- Drafted Docker Compose, Alembic initial migration, admin seed script, and Vitest component test suites.

### Personal Reflection
- _[Add your personal reflection here: what worked well with AI-assisted TDD, what you reviewed or adjusted manually, and key takeaways from building and testing the system.]_

> **Note:** Raw AI chat history for this project is stored in the `prompts/` directory.

