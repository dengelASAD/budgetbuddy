# BudgetBuddy — Personal Finance & Goal Tracker

A full-stack **MERN** (MongoDB, Express.js, React, Node.js) personal finance application built for the **Zynvex Solutions — Batch 6 Internship Program** (**Project Code: `MERN-03`**).

BudgetBuddy helps individuals track monthly income and categorized expenses, enforce category-level spending caps with 3-tier threshold alerts, and visualize cashflow breakdowns through interactive charts.

---

## Live Deployment

- **Frontend (Vercel):** https://budgetbuddy-drab.vercel.app
- **Backend API (Render):** https://budgetbuddy-api-l2qc.onrender.com
- **API Health Check:** https://budgetbuddy-api-l2qc.onrender.com/api/health
- **GitHub Repository:** https://github.com/dengelASAD/budgetbuddy

---

## Core Features

- **JWT Authentication & Protected Routes:** Secure registration and login (`bcryptjs` password hashing + signed JWTs), persistent session hydration via `AuthContext`, global `401` session-expiry handling, and `PrivateRoute` / `PublicRoute` navigation guards.
- **Starter & Custom Categories:** Automatic seeding of 11 default categories (8 expense, 3 income) on registration, plus custom category creation with color swatches and safe deletion checks (blocks deleting defaults or categories linked to transactions/budgets).
- **Full Transaction Ledger (`CRUD` + Search/Filter/Sort):** Add, edit, and delete income or expense entries with inline validation (positive/max amount bounds, future-date blocking on expenses), debounced search (description & category name), type tabs, multi-category filtering, custom date range filtering, sorting, desktop ledger table, and stacked mobile cards.
- **Monthly Budget Caps & 3-Tier Alert Indicators:** Set, update, and remove monthly spending caps per expense category with real-time progress tracking and visual status thresholds:
  - **On track (`< 75%`)** — neutral progress track
  - **Nearing limit (`75%–99%`)** — amber warning badge, progress bar, and alert banner
  - **Over limit (`≥ 100%`)** — crimson exceeded badge, progress bar, and alert banner
- **Interactive Analytics (`Recharts`):** Code-split `/reports` view powered by MongoDB aggregation pipelines (`GET /api/reports/summary`), displaying a category expense doughnut chart, a 6-month income vs. expenses bar chart, monthly KPI summary strip, and budget standing cards.
- **UX Polish:** Loading skeletons, unified empty states, retry actions on failed requests, and toast notifications (`react-hot-toast`).

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 19 (Vite 6), React Router v7, Tailwind CSS v4, Recharts, Axios, Lucide React, React Hot Toast |
| **Backend** | Node.js, Express.js v4, REST API |
| **Database** | MongoDB Atlas (Free Tier), Mongoose ODM v8 |
| **Authentication** | JSON Web Tokens (`jsonwebtoken`), `bcryptjs` |
| **Deployment** | Render (Backend Web Service via `render.yaml`), Vercel (Frontend SPA via `client/vercel.json`) |
| **Testing & Tooling** | Node Test Runner (`node --test`), ESLint 9, Nodemon, `dotenv`, Git & GitHub |

---

## Project Structure

```text
budgetbuddy/
├── client/                         # React + Vite frontend
│   ├── src/
│   │   ├── api/                    # Axios instance & REST API helpers
│   │   ├── components/             # Sidebar/Navbar, Layout, PrivateRoute, Modals, Alerts, Skeletons
│   │   ├── context/                # AuthContext, BudgetContext
│   │   ├── pages/                  # Login, Register, Dashboard, Transactions, Budgets, Reports, NotFound
│   │   ├── utils/                  # Budget alert thresholds, currency/date formatters
│   │   ├── App.jsx                 # Route definitions & lazy-loaded Analytics route
│   │   ├── index.css               # Tailwind v4 theme tokens
│   │   └── main.jsx
│   ├── tests/                      # Frontend unit tests (node --test)
│   ├── .env.example
│   ├── package.json
│   ├── vercel.json                 # SPA rewrite rules for Vercel
│   └── vite.config.js              # Vite + manual vendor/charts chunking
├── server/                         # Node.js + Express backend
│   ├── config/                     # MongoDB connection & default starter categories
│   ├── controllers/                # Auth, Category, Transaction, Budget, Report controllers
│   ├── middleware/                 # JWT protect middleware
│   ├── models/                     # User, Category, Transaction, Budget Mongoose schemas
│   ├── routes/                     # Express routers
│   ├── tests/                      # Backend unit & live API integration tests
│   ├── utils/                      # UTC month-range & ObjectId helpers
│   ├── .env.example
│   ├── eslint.config.js
│   ├── package.json
│   └── server.js                   # Express app, security headers, CORS, error handling
├── .gitignore
├── LICENSE                         # MIT License
├── render.yaml                     # Render Web Service blueprint
└── README.md
```

---

## Local Setup

### Prerequisites
- **Node.js** `>= 18.0.0` and **npm**
- A **MongoDB Atlas** cluster (or local MongoDB instance)

### 1. Clone the Repository
```bash
git clone https://github.com/dengelASAD/budgetbuddy.git
cd budgetbuddy
```

### 2. Configure & Start the Backend (`server/`)
```bash
cd server
npm install
```

Create `server/.env` based on `server/.env.example`:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_random_jwt_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

Start the API server:
```bash
npm run dev
```
Backend runs at `http://localhost:5000` (health check: `GET /api/health`).

### 3. Configure & Start the Frontend (`client/`)
Open a second terminal:
```bash
cd client
npm install
```

Create `client/.env` based on `client/.env.example`:
```env
VITE_API_BASE_URL=http://localhost:5000/api
```

Start Vite:
```bash
npm run dev
```
Open **`http://localhost:5173`** in your browser.

---

## Testing & Verification

### Backend Lint & Tests (`server/`)
```bash
cd server
npm run lint    # ESLint static analysis
npm test        # Unit tests + live API integration suite (requires MONGO_URI in server/.env)
```

### Frontend Tests & Production Build (`client/`)
```bash
cd client
npm test        # Unit tests for budget threshold logic & formatters
npm run build   # Production bundle in client/dist/
```

---

## Deployment (Free-Tier Stack)

### 1. Backend on Render
This repository includes [`render.yaml`](./render.yaml) configured with `rootDir: server`, `buildCommand: npm install`, `startCommand: npm start`, and `/api/health` health checks.
1. Create a new **Web Service** (or **Blueprint**) on [Render](https://render.com) connected to `dengelASAD/budgetbuddy`.
2. Set environment variables in Render:
   - `NODE_ENV=production`
   - `MONGO_URI` — your MongoDB Atlas connection string (ensure Atlas Network Access permits Render outbound IPs / `0.0.0.0/0`)
   - `JWT_SECRET` — strong random secret
   - `JWT_EXPIRES_IN=7d`
   - `CLIENT_URL` — your deployed Vercel URL (comma-separated if multiple origins)

### 2. Frontend on Vercel
[`client/vercel.json`](./client/vercel.json) configures SPA fallback rewrites so direct route refreshes (`/dashboard`, `/transactions`, `/budgets`, `/reports`) resolve cleanly.
1. Import `dengelASAD/budgetbuddy` on [Vercel](https://vercel.com) with **Root Directory** set to `client` and **Framework Preset** set to **Vite**.
2. Set environment variable in Vercel:
   - `VITE_API_BASE_URL=https://<your-render-service>.onrender.com/api`
3. Deploy — Vercel runs `npm run build` and serves `dist/`.

---

## MongoDB Schema Overview

- **User:** `name`, `email` (unique, lowercase), `passwordHash`, `createdAt`, `updatedAt`
- **Category:** `userId` (ref `User`), `name`, `icon`, `color`, `type` (`income` | `expense`), `isDefault`
- **Transaction:** `userId` (ref `User`), `categoryId` (ref `Category`), `type` (`income` | `expense`), `amount`, `description`, `date`
- **Budget:** `userId` (ref `User`), `categoryId` (ref `Category`), `monthlyLimit`, `month`, `year` (unique compound index per user/category/month/year)

---

## API Endpoint Reference

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/health` | No | API health check |
| `POST` | `/api/auth/register` | No | Register user & seed 11 starter categories |
| `POST` | `/api/auth/login` | No | Authenticate user & return JWT |
| `GET` | `/api/auth/me` | Yes | Get current authenticated user |
| `GET` | `/api/categories` | Yes | List user categories (`?type=income\|expense`) |
| `POST` | `/api/categories` | Yes | Create a custom category |
| `DELETE` | `/api/categories/:id` | Yes | Delete an unused custom category |
| `GET` | `/api/transactions` | Yes | List transactions (`?type=&categoryId=&month=&year=&startDate=&endDate=&search=&sortBy=&limit=`) |
| `GET` | `/api/transactions/summary` | Yes | Monthly income, expenses, net balance, active caps count & 5 recent entries |
| `GET` | `/api/transactions/:id` | Yes | Get single transaction |
| `POST` | `/api/transactions` | Yes | Create income or expense transaction |
| `PUT` | `/api/transactions/:id` | Yes | Update an existing transaction |
| `DELETE` | `/api/transactions/:id` | Yes | Delete a transaction |
| `GET` | `/api/budgets` | Yes | List monthly caps with spent & remaining totals |
| `POST` | `/api/budgets` | Yes | Create or update a category monthly cap |
| `PUT` | `/api/budgets/:id` | Yes | Update an existing budget cap |
| `DELETE` | `/api/budgets/:id` | Yes | Remove a budget cap |
| `GET` | `/api/reports/summary` | Yes | Expense category breakdown & 6-month income vs. expense trend |

---

## Known Limitations & Future Enhancements

- **Single Currency (`USD`):** Amounts currently format as USD; multi-currency preference per user is a planned enhancement.
- **Render Free-Tier Cold Start:** On the Render free plan, the first API request after inactivity may take 20–40 seconds while the container wakes.
- **Future Additions:** CSV/PDF statement export, recurring/scheduled transactions, and dedicated savings goal milestones.

---

## Author & License

- **Author:** Asadullah Tahir (`Zynvex Solutions — Batch 6 · MERN-03`)
- **License:** [MIT License](./LICENSE)
