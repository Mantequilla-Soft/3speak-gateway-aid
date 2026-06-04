# 3Speak Encoding Monitor

Real-time monitoring dashboard for the 3Speak direct encoding (embed) infrastructure. Tracks encoding jobs, encoder workload, and system health for the `embed.3speak.tv` pipeline.

## Features

### Encoding Jobs (main page)
- Live job table with status, progress, encoder, and error info
- Paginated — browse full job history (30 per page, auto-refresh every 10s)
- Encoders displayed by Hive username (e.g. `@forkyishere`)
- Re-dispatch failed jobs (admin only)
- Embed service health indicator (live ping of `embed.3speak.tv/health`)
- Responsive — columns collapse gracefully on mobile

### Analytics
- Per-encoder job counts across Today / This Week / This Month
- System totals: completed, failed, avg encoding time per period
- Data sourced from `threespeak.embed-jobs` MongoDB collection

### Admin
- Lock icon in the top-right of the AppBar
- Validates against `ADMIN_PASSWORD` from your `.env`
- Unlocks the Re-dispatch button on the job table

## Architecture

```
┌─────────────────┐     ┌──────────────────┐     ┌──────────────────────┐
│  React Frontend │────▶│  Express Backend │────▶│  MongoDB             │
│   (Vite/MUI)    │     │   (Port 3005)    │     │  threespeak database  │
└─────────────────┘     └──────────────────┘     │  ├─ embed-jobs        │
                               │                  │  ├─ embed-video       │
                               │                  │  └─ embed-encoders    │
                               ▼                  └──────────────────────┘
                        ┌──────────────────┐
                        │  embed.3speak.tv │  (health check)
                        └──────────────────┘
```

**Tech Stack:**
- **Backend**: Node.js, TypeScript, Express
- **Frontend**: React, TypeScript, Material-UI, Syne + JetBrains Mono fonts
- **Database**: MongoDB (`threespeak` database)
- **Auth**: HTTP Basic Auth (backend) / password dialog (frontend)

## Quick Start

### Prerequisites

- Node.js >= 18
- npm >= 9
- MongoDB with access to the `threespeak` database

### Installation

```bash
git clone <repository-url>
cd gatewaymonitor
npm install
```

### Configuration

Create `backend/.env`:

```bash
# MongoDB
MONGODB_URI=mongodb://username:password@host:port/
DATABASE_NAME=spk-encoder-gateway

# Admin credentials (for re-dispatch)
ADMIN_USERNAME=admin
ADMIN_PASSWORD=your-secure-password

# Embed service
EMBED_ADMIN_PASSWORD=your-embed-admin-password

# Optional
PORT=3005
CORS_ORIGINS=http://localhost:3000
LOG_LEVEL=info
SQLITE_DB_PATH=./data/gateway-monitor.db
```

### Run

```bash
# Development (frontend + backend)
npm run dev

# Backend only
npm run dev:server

# Frontend only
npm run dev:client
```

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| Backend API | http://localhost:3005 |

### Production Build

```bash
npm run build
npm start
```

## API Reference

### Direct Encoding

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/api/direct-encoding/jobs?page=1&limit=30` | Paginated job list with encoder hiveAccount | No |
| GET | `/api/direct-encoding/stats` | Today's totals and encoder workload | No |
| POST | `/api/direct-encoding/jobs/:owner/:permlink/redispatch` | Re-dispatch a failed job | **Yes** |

### Health

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health/embed` | Ping `embed.3speak.tv/health` |

### Analytics

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/statistics/embed-analytics?days=30` | Daily totals + encoder distribution |

### Gateway Aid (Fallback System)

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/aid/v1/health` | Health check | No |
| POST | `/aid/v1/claim-job` | Atomically claim a job | DID header |
| POST | `/aid/v1/update-job` | Heartbeat / progress update | DID header |
| POST | `/aid/v1/complete-job` | Mark job complete | DID header |

## Project Structure

```
gatewaymonitor/
├── backend/
│   └── src/
│       ├── config/           # Environment config
│       ├── routes/
│       │   ├── direct-encoding.ts  # Embed job endpoints
│       │   ├── encoders.ts         # Auth check + encoder ops
│       │   ├── health.ts           # Embed service health ping
│       │   ├── statistics.ts       # Analytics endpoints
│       │   └── aid.ts              # Gateway Aid fallback API
│       ├── services/
│       │   ├── mongodb.ts          # DB connector + embed-job queries
│       │   ├── sqlite.ts           # Local cache
│       │   ├── encoder-lookup.ts   # DID → hiveAccount mapping
│       │   ├── aid-timeout-monitor.ts
│       │   ├── video-healer.ts
│       │   └── websocket.ts
│       └── utils/
│           ├── auth.ts             # HTTP Basic Auth middleware
│           └── logger.ts
├── frontend/
│   └── src/
│       ├── components/
│       │   ├── Layout.tsx            # App shell + login dialog
│       │   └── GatewayHealthLED.tsx  # Embed service health indicator
│       ├── pages/
│       │   ├── DirectEncoding.tsx    # Main page — job table
│       │   └── Analytics.tsx         # Per-period stats
│       ├── contexts/
│       │   └── AuthContext.tsx       # Admin auth state
│       └── theme.ts                  # MUI dark theme
└── package.json
```

## Security

Protected endpoints require HTTP Basic Auth (`ADMIN_USERNAME` / `ADMIN_PASSWORD` from `.env`).

In the UI, click the lock icon (top-right of the AppBar) and enter the admin password. The session is in-memory — re-login is required after a page refresh. Clicking the green lock logs you out.

## Authors

- @menobass

---

*Built for the 3Speak community*
