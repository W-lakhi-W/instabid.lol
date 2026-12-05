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
| `RAZORPAY_KEY_ID` | Backend | Razorpay key ID for server-side API requests |
| `RAZORPAY_KEY_SECRET` | Backend | Server-side Razorpay secret |
| `RAZORPAY_WEBHOOK_SECRET` | Backend | Razorpay webhook secret |
| `REDIS_URL` | Backend/Celery | Redis broker and result-backend URL |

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
python -m playwright install chromium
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

## Before deploying

The checked-in Django settings are intended for local development: they use a
development-only hard-coded `SECRET_KEY` and enable `DEBUG`. Before deploying,
update the settings to load a private `SECRET_KEY` from your hosting provider's
secret manager, set `DEBUG` to `False`, configure `ALLOWED_HOSTS`, restrict CORS
origins, use production database and Redis services, and provide live payment
credentials through the secret manager. Never expose Razorpay secret keys in
frontend variables.
