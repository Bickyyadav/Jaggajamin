# JaggaJamin Nepal — Backend API

A modular, production-oriented **FastAPI + PostgreSQL (SQLAlchemy 2.0 Async) + Alembic** backend for the JaggaJamin Nepal real estate platform.

---

## 1. Summary of Changes Made

We upgraded and restructured the backend from the initial MongoDB prototype into a clean, layered architecture powered by PostgreSQL, SQLAlchemy 2.0, and Alembic:

1. **Database Migration (MongoDB → PostgreSQL + SQLAlchemy 2.0 + Alembic)**
   - Replaced `pymongo` database setup (`app/db/database.py`, `app/db/cloudinary.py`) and old `app/routes/router.py` with a proper PostgreSQL async engine (`app/db/session.py`), declarative base (`app/db/base.py`), and Alembic migrations (`alembic.ini`, `migrations/env.py`, `migrations/versions/5d8673386759_initial_schema.py`).
   - Added `sqlalchemy[asyncio]`, `asyncpg`, `psycopg[binary]`, and `alembic` (plus `pytest`, `pytest-asyncio`, `aiosqlite` for automated testing) in `pyproject.toml`.
   - Added UUID primary keys, foreign keys, timestamps, indexes, unique constraints, and `DECIMAL(14, 2)` pricing (`NPR` default currency).

2. **Clean Layered Architecture (`backend/app/`)**
   - `core/` — Environment configuration (`config.py`), Argon2 & JWT/cookie security (`security.py`), custom HTTP exceptions (`exceptions.py`), logging (`logging.py`), and domain enums/permission catalog (`constants.py`).
   - `db/` — SQLAlchemy base/mixins (`base.py`), async session dependency (`session.py`), and idempotent database seeder (`init_db.py`).
   - `models/` — 18+ SQLAlchemy 2.0 models covering users, RBAC, real estate listings, CMS, and audit logging.
   - `schemas/` — Pydantic v2 request/response schemas with strict validation (including per-section-type `content_json` validation for homepage sections).
   - `repositories/` — All database queries isolated from routes and business logic.
   - `services/` — Business rules, validation, slug generation, image handling, and audit logging.
   - `api/v1/` — Versioned API routes split cleanly into `auth/`, `public/`, and `admin/`, protected by `api/dependencies.py`.
   - `utils/` — Slug generator, pagination helper, email notification helper, and image upload helper (Cloudinary + local `/uploads` fallback).
   - `middleware/` — Request logger (`request_logger.py`) and global JSON error handlers (`error_handler.py`).
   - `integrations/` — Cloudinary upload/cleanup (`cloudinary.py`) and optional SMTP email sender (`email_provider.py`).
   - `app/main.py` & `main.py` — FastAPI app factory with CORS for Next.js, static `/uploads` mount, and `/health` + `/health/db` endpoints.
   - `tests/` — Automated pytest suite (`conftest.py`, `test_auth.py`, `test_properties.py`, `test_homepage.py`, `test_admin.py`, `test_inquiries.py`).

---

## 2. Database Tables Created (via Alembic)

- **Users & Roles:** `users`, `roles`, `permissions`, `user_roles`, `role_permissions`
  - Roles: `admin` (single full-access administrator) and `customer`
- **Properties & Media:** `properties` (with `deleted_at` soft-delete), `property_images` (multiple images, cover/primary image, sort order)
- **Taxonomy & People:** `categories`, `locations` (hierarchical: `Province` → `District` → `Municipality` → `Area`), `agents`
- **Customer Actions:** `inquiries` (statuses: `New`, `Contacted`, `In Progress`, `Completed`, `Closed`), `favorites`
- **Dynamic Website CMS:** `homepage_sections`, `banners` (with optional start/end scheduling), `menus`, `menu_items`, `sidebar_items`, `pages`, `media`, `site_settings`
- **Audit:** `audit_logs`

---

## 3. Features Implemented

### Authentication & Authorization (`/api/v1/auth`)
- **Argon2** password hashing (`pwdlib[argon2]`).
- **JWT Access + Refresh tokens** stored in **HttpOnly cookies** (with Bearer header fallback for access token).
- Sensitive fields (`hashed_password`, refresh tokens, secrets) are **never returned** in API responses.
- Customer registration always assigns the `customer` role (no public admin registration).
- Safe single-`admin` creation via environment-configured seed command (`python -m app.db.init_db`).
- Endpoints:
  - `POST /api/v1/auth/register` — Customer registration
  - `POST /api/v1/auth/login` — Customer/User login
  - `POST /api/v1/auth/admin/login` — Admin panel login (blocks non-admin roles)
  - `POST /api/v1/auth/refresh` — Rotate access & refresh tokens
  - `POST /api/v1/auth/logout` — Clear auth cookies
  - `GET /api/v1/auth/me` — Current user profile
  - `PUT /api/v1/auth/me` — Update own profile
  - `POST /api/v1/auth/change-password` — Change password
  - `GET /api/v1/auth/me/favorites`, `POST /api/v1/auth/me/favorites/{property_id}`, `DELETE /api/v1/auth/me/favorites/{property_id}` — Save/remove favorite properties
  - `GET /api/v1/auth/me/inquiries` — View customer's submitted inquiries

### Public Website APIs (`/api/v1/public`)
Only returns **published, active, and visible** content:
- `GET /api/v1/public/homepage` — Aggregated active banners, enabled homepage sections, featured properties, latest properties, popular locations, categories, featured agents, active menus, and site settings
- `GET /api/v1/public/banners` — Active & scheduled banners
- `GET /api/v1/public/menus` — Active navigation menus & visible items
- `GET /api/v1/public/sidebar` — Visible sidebar widgets
- `GET /api/v1/public/site-settings` — Website name, logo, favicon, contact info, social links, footer & SEO defaults
- `GET /api/v1/public/properties` & `GET /api/v1/public/properties/search` — Search & filter by keyword, property type, listing type (`For Sale`/`For Rent`/`For Lease`), province, district, municipality, category slug, location slug, agent, min/max price, bedrooms, bathrooms, min/max area, featured status, sorting, and pagination
- `GET /api/v1/public/properties/featured` & `GET /api/v1/public/properties/latest`
- `GET /api/v1/public/properties/{slug}` — Published property details + gallery + agent
- `GET /api/v1/public/categories` & `GET /api/v1/public/categories/{slug}`
- `GET /api/v1/public/locations`, `GET /api/v1/public/locations/tree`, `GET /api/v1/public/locations/{slug}`
- `GET /api/v1/public/agents` & `GET /api/v1/public/agents/{slug}`
- `GET /api/v1/public/pages/{slug}` — Published CMS pages (About, Terms, etc.)
- `POST /api/v1/public/inquiries` — Submit property/general/agent inquiries (links logged-in user automatically if signed in)

### Admin Dashboard APIs (`/api/v1/admin`)
Every admin endpoint is restricted to the single `admin` role (`require_permission(...)` / `require_admin_panel`) with full access across all modules:
- **Dashboard:** `GET /api/v1/admin/dashboard` (counts, recent properties/inquiries, property type & listing stats)
- **Properties:** Full CRUD (`GET`, `POST`, `GET /{id}`, `PUT /{id}`, `DELETE /{id}`), status workflow (`PATCH /{id}/status`), featured toggle (`PATCH /{id}/featured`), and image management (`POST /{id}/images/upload`, `POST /{id}/images`, `PATCH /{id}/images/reorder`, `PATCH /{id}/images/{image_id}`, `DELETE /{id}/images/{image_id}`)
- **Categories:** `GET`, `POST`, `PUT /{id}`, `DELETE /{id}`
- **Locations:** `GET`, `GET /tree`, `POST`, `PUT /{id}`, `DELETE /{id}`
- **Agents:** `GET`, `POST`, `PUT /{id}`, `DELETE /{id}`
- **Inquiries:** `GET`, `GET /{id}`, `PATCH /{id}/status`, `PATCH /{id}/assign`
- **Homepage Sections:** `GET /sections`, `POST /sections`, `PUT /sections/{id}`, `DELETE /sections/{id}`, `PATCH /sections/reorder` (with `content_json` validation per `section_type`)
- **Banners:** `GET`, `POST`, `PUT /{id}`, `DELETE /{id}`
- **Menus & Sidebar & Pages:** Full CRUD for `/menus`, `/sidebar`, and `/pages`
- **Media Library:** `GET /media`, `POST /media/upload`, `DELETE /media/{id}`
- **Website Settings:** `GET /settings`, `PUT /settings`
- **Users:** `GET/POST/PUT /users`, `PATCH /users/{id}/roles` (single-admin policy enforced: additional users can only be `customer`)

---

## 4. What You Have To Do Next (Step by Step)

### Step 1: Configure `backend/.env`
Copy values from `.env.example` into `backend/.env` and set your PostgreSQL connection and secrets:

```env
DATABASE_URL="postgresql+asyncpg://postgres:YOUR_PASSWORD@localhost:5432/jaggajaminnepal"
JWT_SECRET_KEY="put-a-long-random-32-plus-character-secret-here"
JWT_REFRESH_SECRET_KEY="put-a-different-long-random-secret-here"
CORS_ORIGINS="http://localhost:3000,http://127.0.0.1:3000"

ADMIN_EMAIL="admin@jaggajaminnepal.com"
ADMIN_PASSWORD="YourStrongPassword123!"
ADMIN_FULL_NAME="Admin"
ADMIN_PHONE="+977-9800000000"
```

*(Optional)* Add your `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` if you want uploads stored in Cloudinary; otherwise uploads automatically save locally in `backend/uploads/`.

### Step 2: Create the PostgreSQL Database & Run Alembic Migrations
Make sure PostgreSQL is running and create the database `jaggajaminnepal`, then run:

```powershell
cd backend
.venv\Scripts\alembic.exe upgrade head
```

### Step 3: Seed Initial Roles, Permissions, Default Settings & Super Admin
Run the safe database initializer:

```powershell
cd backend
.venv\Scripts\python.exe -m app.db.init_db
```

### Step 4: Start the FastAPI Server
```powershell
cd backend
.venv\Scripts\uvicorn.exe app.main:app --reload --host 127.0.0.1 --port 8000
```
- Interactive API Docs (Swagger UI): `http://127.0.0.1:8000/docs`
- Health check: `http://127.0.0.1:8000/health` and `http://127.0.0.1:8000/health/db`

### Step 5: Run Automated Tests
```powershell
cd backend
.venv\Scripts\pytest.exe -v
```

### Step 6: Build the Next.js Frontend
Once you verify the backend runs and Swagger `/docs` loads cleanly, tell me to proceed with building the **Next.js frontend** (Public website + Admin dashboard connected to `/api/v1`).
