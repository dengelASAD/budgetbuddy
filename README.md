# BudgetBuddy — Personal Finance & Goal Tracker

A full-stack **MERN** (MongoDB, Express.js, React, Node.js) personal finance application built for the **Zynvex Solutions — Batch 6 Internship Program** (**Project Code: `MERN-03`**).

BudgetBuddy enables users to securely register and log in, record income and categorized expenses, manage custom categories, set monthly spending caps per category, and monitor their monthly financial summary from a unified dashboard.

---

## Features

### Implemented (Modules 1 & 2)
- **Authentication & Security:** JWT-based registration and login with `bcryptjs` password hashing, protected API routes, and persistent sessions via `AuthContext` + `PrivateRoute`.
- **Starter & Custom Categories:** Automatic seeding of 11 starter categories (8 expense, 3 income) upon registration, plus custom category creation with color swatches and safe deletion of unused custom categories.
- **Full Transaction CRUD:** Add, view, edit, and delete income and expense entries with category validation, amount formatting, and confirmation dialogs.
- **Monthly Budget Caps:** Set, update, and remove monthly spending limits per expense category with real-time spent vs. limit progress bars.
- **Dashboard Summary & Recent Activity:** Live monthly totals (**Monthly Income**, **Monthly Expenses**, **Net Balance**, **Transactions / Caps**), month/year switcher, **Recent Transactions** widget (latest 5 entries), and **Monthly Budget Caps** overview.

### Planned (Modules 3 & 4)
- Visual category breakdown doughnut and 6-month trend bar charts (`Recharts`)
- 3-tier budget alert indicators (Safe `< 75%`, Warning `75%–99%`, Exceeded `≥ 100%`)
- Transaction filtering, search, form validation polish, and live Render + Vercel deployment

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 19 (Vite 6), React Router v7, Tailwind CSS v4, Axios, Lucide React |
| **Backend** | Node.js, Express.js v4, REST API |
| **Database** | MongoDB Atlas, Mongoose ODM v8 |
| **Authentication** | JSON Web Tokens (`jsonwebtoken`), `bcryptjs` |
| **Tooling** | ESLint, Nodemon, `dotenv`, Git & GitHub |

---

## Project Structure

```text
budgetbuddy/
├── client/                     # React + Vite frontend
│   ├── src/
│   │   ├── api/                # Axios instance & REST API helpers
│   │   ├── components/         # Navbar, Layout, PrivateRoute, Modals, MonthYearSelector
│   │   ├── context/            # AuthContext, BudgetContext
│   │   ├── pages/              # Login, Register, Dashboard, Transactions, Budgets, Reports, NotFound
│   │   ├── utils/              # Currency/date formatters & constants
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
├── server/                     # Node.js + Express backend
│   ├── config/                 # MongoDB connection & default categories
│   ├── controllers/            # Auth, Category, Transaction, Budget controllers
│   ├── middleware/             # JWT authMiddleware (protect)
│   ├── models/                 # User, Category, Transaction, Budget Mongoose schemas
│   ├── routes/                 # Express routers
│   ├── utils/                  # Date range & ObjectId helpers
│   ├── .env.example
│   ├── eslint.config.js
│   ├── package.json
│   └── server.js
├── .gitignore
└── README.md
```

---

## Local Setup

### Prerequisites
- **Node.js** (v18+ recommended) and **npm**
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

Create a `server/.env` file (see `server/.env.example`):
```env
PORT=5000
NODE_ENV=development
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_random_jwt_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

Start the backend server:
```bash
npm run dev
```
The API will run at `http://localhost:5000`.

### 3. Configure & Start the Frontend (`client/`)
Open a second terminal:
```bash
cd client
npm install
```

Create a `client/.env` file (see `client/.env.example`):
```env
VITE_API_BASE_URL=http://localhost:5000/api
```

Start the Vite dev server:
```bash
npm run dev
```
Open **`http://localhost:5173`** in your browser.

---

## MongoDB Schema Overview

- **User:** `name`, `email`, `passwordHash`, `createdAt`, `updatedAt`
- **Category:** `userId` (ref `User`), `name`, `icon`, `color`, `type` (`income` | `expense`), `isDefault`
- **Transaction:** `userId` (ref `User`), `categoryId` (ref `Category`), `type` (`income` | `expense`), `amount`, `description`, `date`
- **Budget:** `userId` (ref `User`), `categoryId` (ref `Category`), `monthlyLimit`, `month`, `year` (unique per user/category/month/year)

---

## API Reference

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/health` | No | API health check |
| `POST` | `/api/auth/register` | No | Register user & seed 11 starter categories |
| `POST` | `/api/auth/login` | No | Authenticate user & return JWT |
| `GET` | `/api/auth/me` | Yes | Get current authenticated user |
| `GET` | `/api/categories` | Yes | List user categories (`?type=income\|expense`) |
| `POST` | `/api/categories` | Yes | Create a custom category |
| `DELETE` | `/api/categories/:id` | Yes | Delete an unused custom category |
| `GET` | `/api/transactions` | Yes | List transactions (`?type=&categoryId=&month=&year=&limit=`) |
| `GET` | `/api/transactions/summary` | Yes | Monthly income, expenses, net balance & 5 recent entries |
| `GET` | `/api/transactions/:id` | Yes | Get single transaction |
| `POST` | `/api/transactions` | Yes | Create income or expense transaction |
| `PUT` | `/api/transactions/:id` | Yes | Update an existing transaction |
| `DELETE` | `/api/transactions/:id` | Yes | Delete a transaction |
| `GET` | `/api/budgets` | Yes | List monthly caps with spent & remaining totals |
| `POST` | `/api/budgets` | Yes | Create or update a category monthly cap |
| `PUT` | `/api/budgets/:id` | Yes | Update an existing budget cap |
| `DELETE` | `/api/budgets/:id` | Yes | Remove a budget cap |
