# Instabid.lol

<div align="center">

**A live Instagram account ranking and rank-claim platform**

[Live Demo](https://instabidlol.vercel.app/) · [Features](#features) · [Tech Stack](#tech-stack) · [Local Setup](#local-development) · [Deployment](#deployment)

</div>

---

## Live Demo

Try the deployed application:

- **Website:** https://instabidlol.vercel.app/
- **Frontend:** React + Vite on Vercel
- **Backend:** Django REST API

## Overview

Instabid.lol lets users browse Instagram accounts ranked by their category and
by the amount paid to claim a position. Users can switch between all-time and
daily rankings, explore category leaderboards, verify an Instagram handle,
and complete a Razorpay payment to claim or improve a rank.

## Features

- All-time and daily account rankings
- Category-based leaderboards
- Paginated ranked account listings
- Instagram handle search
- Instagram profile verification through the Meta Graph API
- Razorpay checkout and server-side payment verification
- Automatic active-user count
- Responsive, light/dark interface
- Direct Instagram profile links
- Legal, rules, about, and privacy pages

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, Vite 8, React Router 7 |
| UI | Tailwind CSS 4, custom UI components, Lucide icons |
| API client | Axios |
| Backend | Django 5.2+, Django REST Framework |
| Database | SQLite for local development, PostgreSQL in production |
| Payments | Razorpay |
| Instagram data | Meta Instagram Graph API |
| Background jobs | Celery 5 and Redis |
| Deployment | Vercel, Gunicorn, Docker |

## Project Structure

```text
AccountRanker/
├── frontend/                  # React + Vite web application
│   ├── public/
│   ├── src/
│   │   ├── Components/
│   │   ├── Layout/
│   │   ├── Pages/
│   │   ├── services/
│   │   └── Ui/
│   ├── package.json
│   └── vercel.json
├── myapp/                     # Django REST API and Celery worker
│   ├── myapp/                 # Django project settings and URLs
│   ├── sundari/               # Accounts, categories, payments, and API views
│   ├── manage.py
│   ├── requirements.txt
│   ├── Dockerfile
│   └── vercel.json
├── .env.example
└── README.md
```

## How Ranking Works

1. The backend retrieves the account's public Instagram profile data.
2. The user selects a category and proposes a claim amount.
3. Django creates a Razorpay order.
4. Razorpay returns a payment signature after checkout.
5. The backend verifies the signature before confirming the payment.
6. Paid accounts are ranked by amount, with category and daily views derived
   from confirmed payments.

## Local Development

### Prerequisites

- Node.js 20.19+ or 22.12+
- npm
- Python 3.12+
- Redis
- Razorpay test credentials
- Meta Instagram Graph API credentials
- PostgreSQL only if testing the production database configuration

### 1. Configure environment variables

From the repository root:

```powershell
Copy-Item .env.example .env
```

Update the values in `.env`. Vite variables prefixed with `VITE_` are included
in browser code and must never contain secrets.

### 2. Install backend dependencies

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r myapp\requirements.txt
```

### 3. Prepare and start Django

```powershell
Set-Location myapp
python manage.py migrate
python manage.py loaddata categories
python manage.py runserver 8000
```

The API will run at `http://localhost:8000/api/`.

### 4. Start Redis and Celery

In a second terminal:

```powershell
.\.venv\Scripts\Activate.ps1
Set-Location myapp
celery -A myapp worker --loglevel=info --pool=solo
```

The `solo` pool is appropriate for local development on Windows.

### 5. Start the frontend

In a third terminal:

```powershell
Set-Location frontend
npm ci
npm run dev
```

Vite normally starts the site at `http://localhost:5173`.

## Environment Variables

| Variable | Required for | Description |
| --- | --- | --- |
| `VITE_API_URL` | Frontend | Backend API URL, including `/api` |
| `VITE_RAZORPAY_KEY_ID` | Frontend | Public Razorpay key used by checkout |
| `DJANGO_DEBUG` | Backend | `True` locally; `False` in production |
| `DJANGO_SECRET_KEY` | Backend | Django signing secret |
| `DJANGO_ALLOWED_HOSTS` | Backend | Comma-separated production hostnames |
| `CORS_ALLOWED_ORIGINS` | Backend | Comma-separated allowed frontend origins |
| `CSRF_TRUSTED_ORIGINS` | Backend | Optional comma-separated trusted origins |
| `DATABASE_URL` | Backend production | PostgreSQL connection URL |
| `RAZORPAY_KEY_ID` | Backend | Razorpay server API key |
| `RAZORPAY_KEY_SECRET` | Backend | Private Razorpay server key |
| `RAZORPAY_WEBHOOK_SECRET` | Backend | Razorpay webhook secret |
| `REDIS_URL` | Backend/Celery | Redis broker and result backend URL |
| `INSTAGRAM_ACCESS_TOKEN` | Backend/Celery | Meta Graph API access token |
| `INSTAGRAM_USER_ID` | Backend/Celery | Instagram Professional account ID |
| `INSTAGRAM_API_VERSION` | Backend/Celery | Graph API version, defaulting to `v24.0` |

Keep `RAZORPAY_KEY_SECRET`, Django secrets, database credentials, Redis URLs,
and Meta API credentials on the backend only.

## API Routes

Base path: `/api/`

| Method | Route | Purpose |
| --- | --- | --- |
| `GET` | `/categories/` | List available categories |
| `GET` | `/category-rankings/` | Get top accounts in each category |
| `GET` | `/sundaris/` | Get paginated all-time or daily rankings |
| `GET` | `/daily-rankings/` | Get rankings grouped by day |
| `GET` | `/search/?instagram_handle=` | Search ranked Instagram handles |
| `POST` | `/active-users/` | Register/refresh an active visitor |
| `GET` | `/insta_user/<username>/` | Start Instagram profile verification |
| `GET` | `/insta_user/status/<task_id>/` | Check profile verification status |
| `POST` | `/sundari/<instagram_handle>/` | Create a Razorpay payment order |
| `POST` | `/verify-payment/<order_id>/` | Verify a completed payment |

## Available Commands

### Frontend

Run from `frontend/`:

```powershell
npm run dev
npm run lint
npm run build
npm run preview
```

### Backend

Run from `myapp/`:

```powershell
python manage.py migrate
python manage.py loaddata categories
python manage.py test
python manage.py runserver 8000
celery -A myapp worker --loglevel=info --pool=solo
```

## Deployment

### Frontend on Vercel

1. Import the repository into Vercel.
2. Set the project **Root Directory** to `frontend`.
3. Use the Vite framework preset.
4. Set `VITE_API_URL` to the deployed Django API URL ending in `/api`.
5. Set `VITE_RAZORPAY_KEY_ID` to the public Razorpay key.
6. Deploy.

The included `frontend/vercel.json` rewrites application routes to
`index.html`, allowing direct visits to routes such as `/daily` and
`/categories`.

### Django API

Deploy `myapp/` to a host that supports persistent PostgreSQL. Configure
production environment variables, run migrations and collect static files, and
use Gunicorn with the existing `Procfile` or hosting configuration:

```sh
python manage.py migrate
python manage.py collectstatic --noinput
gunicorn myapp.wsgi:application
```

Set `DJANGO_DEBUG=False` in production and provide a unique
`DJANGO_SECRET_KEY`, allowed Django hosts, CORS origins, PostgreSQL database,
Redis URL, and Razorpay credentials.

### Celery Worker

The Celery worker is configured as a Vercel Daemon in `myapp/vercel.json`.
Create a separate Vercel project for the worker with `myapp` as its root
directory. Deploy it with `myapp/Dockerfile` and provide the same Redis,
PostgreSQL, Django, Razorpay, and Meta Graph API environment variables used by
the API.

## Security Notes

- Never commit `.env`, API tokens, database URLs, or payment secrets.
- Use Razorpay test keys during development.
- Switch to live Razorpay keys only after production verification is complete.
- Server-side payment signatures must always be validated before confirming a
  rank.
- Keep CORS restricted to the deployed frontend origin.

## Contributing

Contributions are welcome. Please open an issue before submitting significant
changes, keep changes focused, and include tests for new backend behavior.

## License

Add a license file before publishing or distributing this project for general
use.
