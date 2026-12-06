# Instabid.lol (AccountRanker)

Instabid.lol is a React and Django application for browsing Instagram account
rankings by category and claiming a rank through Razorpay.

## Stack

- Frontend: React, Vite, Tailwind CSS, and Axios
- Backend: Django REST Framework
- Background jobs: Celery and Redis
- Profile lookup: Playwright with Chromium
- Payments: Razorpay

## Requirements

- Node.js 20.19+ or 22.12+, with npm
- Python 3.12 or newer
- Redis running locally or reachable through `REDIS_URL`
- Razorpay test credentials for payment flows

## Configuration

Copy the root environment template to `.env` and set your local values:

```powershell
Copy-Item .env.example .env
```

The root `.env` is read by both Vite and Django. Vite only exposes variables
prefixed with `VITE_` to browser code. Those values are public, so never put
secrets in a `VITE_` variable. Keep Razorpay secret credentials server-side.

| Variable | Used by | Purpose |
| --- | --- | --- |
| `VITE_API_URL` | Frontend | Backend API base URL; local default is `http://localhost:8000/api` |
| `VITE_RAZORPAY_KEY_ID` | Frontend | Public Razorpay key ID used to initialize checkout |
| `DJANGO_DEBUG` | Backend | Set to `False` in production |
| `DJANGO_SECRET_KEY` | Backend | Private Django signing key |
| `DJANGO_ALLOWED_HOSTS` | Backend | Comma-separated backend hostnames, without URL schemes |
| `CORS_ALLOWED_ORIGINS` | Backend | Comma-separated frontend origins, including `https://` |
| `CSRF_TRUSTED_ORIGINS` | Backend | Optional comma-separated trusted origins |
| `MAIL_BACKEND` | Backend | Optional mail backend; production defaults to SMTP |
| `DATABASE_URL` | Backend | Persistent PostgreSQL connection URL |
| `RAZORPAY_KEY_ID` | Backend | Razorpay key ID for server-side API requests |
| `RAZORPAY_KEY_SECRET` | Backend | Server-side Razorpay secret |
| `RAZORPAY_WEBHOOK_SECRET` | Backend | Razorpay webhook secret |
| `REDIS_URL` | Backend/Celery | Redis broker and result-backend URL |
| `INSTAGRAM_ACCESS_TOKEN` | Backend/Celery | Meta Graph API access token for Instagram business discovery |
| `INSTAGRAM_USER_ID` | Backend/Celery | Instagram Professional account ID used as the discovery user |
| `INSTAGRAM_API_VERSION` | Backend/Celery | Optional Graph API version; defaults to `v24.0` |

Use Razorpay test keys for local development. Do not commit `.env` or real
credentials.

## Local development

### 1. Install backend dependencies

From the repository root, create and activate a virtual environment, then
install the backend packages:

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r myapp\requirements.txt
```

### 2. Prepare and run the backend

In a terminal with the virtual environment activated:

```powershell
Set-Location myapp
python manage.py migrate
python manage.py loaddata categories
python manage.py runserver 8000
```

The category fixture can be loaded on a fresh database. If you have already
loaded it, skip `loaddata categories`.

### 3. Start Redis and the Celery worker

Make sure Redis is running at the address configured in `REDIS_URL`. In another
terminal, activate the virtual environment and run:

```powershell
Set-Location myapp
celery -A myapp worker --loglevel=info --pool=solo
```

The `solo` pool is suitable for local development on Windows.

### 4. Install and run the frontend

In another terminal:

```powershell
Set-Location frontend
npm ci
npm run dev
```

Vite prints the local frontend URL when the development server starts.

## Useful commands

Run these from the `frontend` directory:

```powershell
npm run lint
npm run build
```

Run backend tests from the `myapp` directory:

```powershell
python manage.py test
```

## Deploying

### Frontend on Vercel

1. Import the GitHub repository into Vercel and set **Root Directory** to
   `frontend`.
2. Select the Vite preset. Use `npm run build` as the build command and `dist`
   as the output directory.
3. Add `VITE_API_URL` with the deployed backend URL ending in `/api`, and
   `VITE_RAZORPAY_KEY_ID` with the public Razorpay key ID. Set them for
   Production and Preview as appropriate.
4. The included `frontend/vercel.json` rewrites SPA routes to `index.html`, so
   pages such as `/categories` work when opened directly.

Vite embeds `VITE_` variables in browser code. Do not put secret keys in them.
Environment changes take effect after a new deployment.

### Django API

Run the API on a host that supports persistent PostgreSQL. Configure the
environment variables in the table above on that host. `DJANGO_ALLOWED_HOSTS`
should contain the API hostname; `CORS_ALLOWED_ORIGINS` should contain the
Vercel site origin, such as `https://your-site.vercel.app`.

Install dependencies from `myapp/requirements.txt`, configure the Instagram
Graph API credentials above, and run these once per deployment/database as
appropriate:

```sh
python manage.py migrate
python manage.py collectstatic --noinput
```

For a new database, load the category fixture once with
`python manage.py loaddata categories`. Do not repeatedly load it into a
production database that already contains category data.

Production settings reject missing secret key, allowed hosts, CORS origins,
Redis, or persistent database configuration when `DJANGO_DEBUG=False`. Use a
unique private `DJANGO_SECRET_KEY`, disable debug, and use Razorpay live keys
only when ready. Never expose backend secrets to the frontend or commit them to
GitHub. Use a separate Redis instance accessible to both the API and worker.

### Celery worker on Vercel

Vercel does not run the `worker` process from a Procfile. The
`myapp/vercel.json` configuration deploys the Celery worker as a Vercel Daemon,
packaged with `myapp/Dockerfile`. Create a separate Vercel project for the
worker and set its **Root Directory** to `myapp`. The existing frontend project
can keep its `frontend` root directory.

Configure the worker project's environment variables from the table above,
including the same `REDIS_URL` and `DATABASE_URL` used by the API, and set
`DJANGO_DEBUG=False`. The worker project also needs the Django settings
requirements: `DJANGO_SECRET_KEY`, `DJANGO_ALLOWED_HOSTS`, and
`CORS_ALLOWED_ORIGINS`. The daemon is configured for one instance in Vercel's
`iad1` region; change that region in `myapp/vercel.json` to suit your
deployment. Before starting Celery, the daemon applies pending Django
migrations and loads the categories fixture only when the database has no
categories. The Docker image uses the Instagram Graph API and does not require
a browser runtime.

The `myapp/Procfile` remains useful on hosts that support Procfile-based
processes; it is not used by Vercel.
