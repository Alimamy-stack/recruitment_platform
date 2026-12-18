# ThinkGreen Afrika recruitment platform

> **Read before deploying:** This branch records the known production setup and a reviewed starting point for source reconciliation. It is not an approved production release branch yet. Do not deploy `main` directly: it does not yet represent every verified live change.

## What runs today

- Independent public site on Cloudflare Pages. Recruitment is a separate application at [ThinkGreen Recruitment](https://www.thinkgreenafrikasl.org/login).
- Browser application: React and TypeScript, built with Vite and Tailwind in `Application-analyzer/`. Nginx serves the built assets and single-page entry point.
- Recruitment API: Django REST Framework and JWT, served by Gunicorn on Google Cloud. The deployment checked on 18 December 2026 used **SQLite**, not PostgreSQL. Celery background services are separate; verify effective service configuration before changing them.
- The CV Coach source and isolated tests are in [the coach runbook](docs/cv-coach.md). The live coach offers seven searchable tracks and custom role requirements. It uses a job seeker's own saved CV after opt-in. The reviewed role-picker changes are on [the feature branch](https://github.com/Alimamy-stack/recruitment_platform/tree/tga/cv-coach-role-picker); this deployment guide does not replace the source reconciliation checks.

## Start locally

1. Use a clean, authorized source-only checkout. Do not use checked-in data, live credentials or real CVs to build or test.
2. Use the supported Python 3.12 toolchain, create a local virtual environment and install `requirements.txt`. Set your own development secret, use a fresh local SQLite database and a test-only mail backend. Run `python manage.py migrate` against that local database; then run `python manage.py runserver`.
3. In `Application-analyzer/`, use the reviewed Node toolchain and lockfile, run `npm ci`, and set `VITE_API_BASE_URL` to your local or staging API. Run `npm run dev` for development and `npm run build` for a candidate. A Node 24 toolchain built the verified coach release. The API URL is baked into the frontend artifact.

## Reconcile and review before the next release

1. Pin the exact currently deployed source, frontend entry-point checksum, dependency lockfiles, and migration list. Inventory configuration names only; never copy live secrets, media, or databases into Git.
2. Compare that snapshot with this branch and port only reviewed differences. Keep mobile profile layout, avatar updates, application activity, auth redirects, and email behavior intact. Verify missing differences before moving the production source of truth to Git.
3. Run the backend ownership tests, coach rule tests, synthetic file tests, and mobile and desktop regression checks. Verify status-email changes in isolated mail first.
4. Approve a clean candidate. Back up the previous frontend build and any changed backend files. For backend changes, verify the API and access controls before publishing the frontend; then verify the served assets and critical routes. Roll back the frontend first, then affected backend code if necessary. Do not restore a database for a frontend-only rollback.

Only store reviewed code, clean templates, and synthetic test fixtures in this repository. The private operating guide is maintained separately by the owner.