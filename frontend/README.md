# Instabid.lol Frontend

This directory contains the React + Vite frontend for Instabid.lol.

**Live demo:** https://instabidlol.vercel.app/

For the complete project overview, architecture, backend setup, API routes,
environment variables, and deployment instructions, see the
[root README](../README.md).

## Stack

- React 19
- Vite 8
- React Router 7
- Tailwind CSS 4
- Axios
- Lucide React

## Pages

- `/` - All-time and daily rankings
- `/daily` - Rankings grouped by day
- `/categories` - Category leaderboards
- `/about` - About the project
- `/rules` - Ranking and claim rules
- `/terms` - Terms of use
- `/privacy` - Privacy information

## Local Development

Install dependencies and start the Vite development server:

```powershell
npm ci
npm run dev
```

The frontend reads the following variables from the repository-root `.env`:

| Variable | Purpose |
| --- | --- |
| `VITE_API_URL` | Django API base URL, such as `http://localhost:8000/api` |
| `VITE_RAZORPAY_KEY_ID` | Public Razorpay key used for checkout |

Vite bundles `VITE_*` variables into browser code. Never place API secrets,
database credentials, or Razorpay private keys in these variables.

## Commands

```powershell
npm run dev
npm run lint
npm run build
npm run preview
```

## Vercel Deployment

Set the Vercel project **Root Directory** to `frontend`, add the frontend
environment variables above, and deploy with the Vite preset. The included
`vercel.json` rewrites SPA routes to `index.html`.
