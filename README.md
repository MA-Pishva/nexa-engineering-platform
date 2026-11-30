# Nexa Engineering Platform

A bilingual corporate engineering platform for presenting services and project work, managing office information, and collecting service and contact requests.

## Features

- **English and Persian:** locale-prefixed `/en` and `/fa` routes with LTR/RTL layouts and localized content.
- **Service requests:** a guided four-step wizard for contact details, company/location, service selection, and project scope.
- **Project case studies:** service catalog, project portfolio, and detailed project pages.
- **Company information:** company profile, team, and office directory.
- **Contact:** localized contact form and inquiry submission.

## Tech Stack

- **Frontend:** Next.js App Router, TypeScript, Tailwind CSS, TanStack Query, next-intl, pnpm.
- **Backend:** Python 3.13, Django 5.2, Django REST Framework, django-parler.
- **Database and runtime:** MySQL 9.2, Docker Compose.

## Project Structure

```text
.
├── backend/
│   ├── config/       # Django settings, routing, and pagination
│   ├── core/         # Shared company content and slideshow API
│   ├── company/      # Locations, companies, and offices
│   ├── services/     # Services and service requests
│   ├── projects/     # Project case studies
│   ├── team/         # Team profiles
│   └── contact/      # Contact submissions
├── frontend/
│   ├── app/[locale]/ # Localized pages
│   ├── components/   # Shared UI, API client, and query hooks
│   ├── i18n/         # Locale routing and configuration
│   └── messages/     # English and Persian translations
└── docker-compose.yml
```

## Quickstart

Docker Compose expects local `.env.backend.dev`, `.env.frontend.dev`, and `.env.db.dev` files. Create these with your local configuration before starting the stack; environment files are ignored by Git and must not be committed.

- Set `MYSQL_DATABASE` and `MYSQL_ROOT_PASSWORD` in `.env.db.dev`.
- Set `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST=db`, and `DB_PORT=3306` in `.env.backend.dev`.
- Set `NEXT_PUBLIC_API_BASE_URL` and `NEXT_PUBLIC_API_URL` to `http://backend:8000` in `.env.frontend.dev`.

### Docker Compose

```bash
docker compose up --build -d
docker compose exec backend python manage.py seed_services
docker compose exec backend python manage.py import_projects
docker compose exec backend python manage.py import_locations
```

The backend runs migrations on startup. The frontend is available at `http://localhost:3000`; the API is at `http://localhost:8000`.

### Run the frontend locally

```bash
cd frontend
pnpm install --frozen-lockfile
pnpm dev
```

### Run the backend locally

Install the backend dependencies with Pipenv and configure the database connection in the local backend environment. To use the Compose database, start it first and point Django to its published port:

```bash
docker compose up -d db
cd backend
pipenv install --dev
export DB_HOST=127.0.0.1
export DB_PORT=3307
pipenv run python manage.py migrate
pipenv run python manage.py runserver
```

Run the seed/import commands from `backend/` with `pipenv run python manage.py <command>`; available commands are `seed_services`, `import_projects`, and `import_locations`.
