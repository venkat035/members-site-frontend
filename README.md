# Krest Victory Members Community - Frontend

React + Vite frontend for the Krest Victory members community.

## Tech Stack

- React 18
- Vite 6
- Bootstrap 5.3
- Vitest (testing)

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

The dev server proxies `/api` requests to `http://localhost:8080` by default. Override with `VITE_DEV_API_PROXY` env var.

### Build

```bash
npm run build
```

Output goes to `dist/`.

### Preview

```bash
npm run preview
```

### Test

```bash
npm test
```

## Environment

Copy `.env.example` to `.env` and set `VITE_API_BASE_URL` to your backend URL.

## Deployment (Render Static Site)

Build command: `npm ci && npm run build`
Publish path: `./dist`
Set `VITE_API_BASE_URL` in Render environment variables (fromService: backend web service).