# Pandit Ji Consultancy — Astrologer CRM

A production-quality full-stack CRM web application for professional astrology consultancy, built with modern SaaS-style UI inspired by Stripe, Notion, Linear, and HubSpot.

## Tech Stack

| Layer | Technologies |
|-------|-------------|
| Frontend | React 18, Tailwind CSS, React Router, Axios, React Hook Form, Chart.js |
| Backend | Node.js, Express.js, PostgreSQL, Prisma ORM |
| Auth | JWT, bcrypt, Role-Based Access Control |
| Reports | PDF (PDFKit), CSV export |

## Features

- **Authentication** — Login, Register, Forgot/Reset Password, JWT, Admin & Astrologer roles
- **Dashboard** — Analytics cards, consultation & revenue trend charts, alerts
- **Client Management** — Full CRM with search, filter, CRUD, detail pages
- **Appointments** — Calendar & table views, reschedule, status management
- **Consultations** — Notes, remedies, gemstones, follow-ups, history
- **Reports** — Client, appointment, consultation reports with PDF/CSV export
- **Notifications** — Appointment alerts, follow-up reminders, dashboard notifications
- **AI Tools** — Summary generator, remedy suggestions, follow-up notes (OpenAI-ready service layer)

## Project Structure

```
astrologer-crm/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma      # PostgreSQL schema
│   │   └── seed.js            # Demo data
│   └── src/
│       ├── config/            # Database & app config
│       ├── controllers/       # Request handlers
│       ├── middleware/        # Auth, validation, error handling
│       ├── routes/            # API route definitions
│       ├── services/          # Business logic layer
│       └── utils/             # Helpers (JWT, dates)
├── frontend/
│   └── src/
│       ├── components/        # Reusable UI components
│       ├── context/           # Auth context
│       ├── pages/             # Route pages
│       ├── services/          # API client
│       └── utils/             # Constants & helpers
├── README.md
└── AI_USAGE.md
```

## Prerequisites

- Node.js 18+
- PostgreSQL 14+
- npm or yarn

## Setup Instructions

### 1. Clone & Install

```bash
cd astrologer-crm

# Backend
cd backend
npm install
cp .env.example .env
# Edit .env with your PostgreSQL credentials

# Frontend
cd ../frontend
npm install
cp .env.example .env
```

### 2. PostgreSQL Database (Local)

**pgAdmin ya psql se database banao:**

```sql
CREATE DATABASE astrologer_crm;
```

**`backend/.env` mein apna password daalo:**

```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/astrologer_crm?schema=public"
```

Phir tables aur demo data setup karo:

```bash
cd backend

# Generate Prisma client
npm run db:generate

# Push schema to database
npm run db:push

# Seed demo data
npm run db:seed
```

### 3. Run Development Servers

```bash
# Terminal 1 — Backend (port 5000)
cd backend
npm run dev

# Terminal 2 — Frontend (port 5173)
cd frontend
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

## Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@panditji.com | admin123 |
| Astrologer | astro@panditji.com | astro123 |
| Client Portal | rahul@email.com | client123 |

## API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register user |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/forgot-password` | Request password reset |
| POST | `/api/auth/reset-password` | Reset password |
| GET | `/api/auth/profile` | Get current user |
| GET | `/api/auth/astrologers` | List astrologers |

### Dashboard
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/dashboard/stats` | Dashboard analytics |

### Clients
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/clients` | List clients (search, filter, paginate) |
| GET | `/api/clients/:id` | Client detail |
| POST | `/api/clients` | Create client |
| PUT | `/api/clients/:id` | Update client |
| DELETE | `/api/clients/:id` | Delete client |

### Appointments
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/appointments` | List appointments |
| GET | `/api/appointments/calendar` | Calendar view data |
| POST | `/api/appointments` | Create appointment |
| PATCH | `/api/appointments/:id/reschedule` | Reschedule |
| PATCH | `/api/appointments/:id/status` | Update status |

### Consultations
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/consultations` | List consultations |
| GET | `/api/consultations/:id` | Consultation detail |
| POST | `/api/consultations` | Create consultation |
| PUT | `/api/consultations/:id` | Update consultation |

### Reports
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/reports/clients?format=csv\|pdf` | Client report |
| GET | `/api/reports/appointments?format=csv\|pdf` | Appointment report |
| GET | `/api/reports/consultations?format=csv\|pdf` | Consultation report |

### AI
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/ai/summary/:id` | Generate consultation summary |
| POST | `/api/ai/remedies` | Suggest remedies |
| POST | `/api/ai/follow-up` | Generate follow-up notes |
| POST | `/api/ai/gemstones` | Suggest gemstones |

### Notifications
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/notifications` | List notifications |
| GET | `/api/notifications/alerts` | Upcoming alerts |
| PATCH | `/api/notifications/:id/read` | Mark as read |

## Database Schema

Tables: `users`, `clients`, `appointments`, `consultations`, `notifications`

Key relationships:
- User (Astrologer) → Appointments, Consultations, Notifications
- Client → Appointments, Consultations
- Appointment → Consultation (1:1 optional)

See `backend/prisma/schema.prisma` for full schema with indexes and enums.

## UI Theme

| Token | Value |
|-------|-------|
| Primary | `#D97706` |
| Secondary | `#F59E0B` |
| Accent | `#FBBF24` |
| Background | `#0F172A` |
| Cards | `#1E293B` |
| Font | Inter |

## Environment Variables

### Backend (`backend/.env`)
```
DATABASE_URL=postgresql://user:password@localhost:5432/astrologer_crm
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d
PORT=5000
FRONTEND_URL=http://localhost:5173
```

### Frontend (`frontend/.env`)
```
VITE_API_URL=http://localhost:5000/api
```

## Production Build

```bash
# Frontend
cd frontend
npm run build

# Backend
cd backend
npm start
```

## License

MIT — Built for Pandit Ji Consultancy
