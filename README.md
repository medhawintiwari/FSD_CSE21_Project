# ATTENDANCE — Smart College Attendance Tracker

> *Stay present. Stay ahead.*

A full-stack **MERN** web application built to help college students track subject-wise attendance, calculate exact safe bunk limits, and determine how many consecutive classes they must attend to stay above their required threshold. Designed with a minimalist, monochromatic dark interface inspired by Linear, Vercel, and Raycast.

---

## Author

- **Name:** Medhawin Tiwari
- **Roll No:** 2500320100712
- **Class / Section:** CSE 21
- **Institution:** ABES Engineering College

---

## Tech Stack & Tools Used

### Languages
- **JavaScript (ES2022 / ESM)** — Frontend & Backend
- **HTML5 & CSS3** — Markup & Styling
- **JSON** — Configuration, API payloads, and package manifests

### Frontend (`client/`)
- **React 18** — Component-based UI library
- **Vite 6** — Fast dev server, HMR, and production bundler (with `/api` proxy)
- **React Router DOM 7** — Client-side routing & protected routes
- **Tailwind CSS 3** + **PostCSS** + **Autoprefixer** — Utility-first styling (`#090909` dark theme, `#C5A46D` champagne-gold accent)
- **Framer Motion** — Smooth page transitions, entrance animations, and micro-interactions
- **Sonner** — Minimalist frosted dark toast notifications
- **Recharts** — Responsive dark-themed bar, area, and donut charts
- **Lucide React** — Crisp, consistent iconography
- **clsx** & **tailwind-merge** — Conditional class name utility (`cn()`)

### Backend (`server/`)
- **Node.js** — JavaScript runtime
- **Express.js 5** — REST API framework
- **MongoDB** — NoSQL document database
- **Mongoose 8** — ODM, schema validation, and indexing
- **JSON Web Tokens (`jsonwebtoken`)** — Stateless Bearer authentication
- **bcryptjs** — Salted password hashing (12 rounds)
- **Zod** — Strict request body validation
- **Helmet** — Secure HTTP response headers
- **CORS** — Cross-origin request protection
- **express-rate-limit** — Rate limiting on authentication endpoints
- **dotenv** — Environment variable management

### Testing & Developer Tools
- **Node.js Built-in Test Runner (`node --test`)** — Unit & integration testing
- **Supertest** — HTTP endpoint testing
- **MongoDB Memory Server** — Ephemeral in-memory MongoDB for isolated API tests
- **npm** — Package management & workspace scripts

---

## How It Works

1. **Authentication & Security:**
   - Users register or log in via `/api/auth/register` and `/api/auth/login`.
   - Passwords are hashed using `bcryptjs` before saving to MongoDB and are never returned in API responses (`select: false` + `toJSON` transform).
   - A signed JWT is issued and stored in `localStorage`. Every protected API request sends `Authorization: Bearer <token>`, verified by `requireAuth` middleware.
   - All subject, attendance, and analytics queries are strictly scoped by `req.user._id`, ensuring complete data isolation between accounts.

2. **Server-Side Attendance Calculations** ([attendanceCalc.js](server/src/utils/attendanceCalc.js)):
   - **Conducted Classes** = `Attended + Missed` *(cancelled classes are strictly excluded)*
   - **Attendance Percentage** = `(Attended / Conducted) × 100`
   - **Safe Bunks** = `max(0, floor((Attended / r) - Conducted))` where `r = requiredPercentage / 100`
   - **Classes Required** = `ceil((r × Conducted - Attended) / (1 - r))` when below the required threshold
   - Edge cases handled: zero classes conducted, floating-point rounding boundaries, custom per-subject targets, negative bunk clamping, and unreachable `100%` targets.

3. **Logging & Real-Time Dashboard:**
   - Inside any subject card or detail page, students can log **+ Attended**, **+ Missed**, or **Cancelled** (with optional date and note).
   - Dashboard updates optimistically and re-syncs authoritative server calculations for KPI cards, circular progress ring, trend sparkline, and analytics charts.
   - Incorrect entries can be removed anytime using the **Undo** button in the attendance history list.

4. **UI / UX Highlights:**
   - Monochromatic dark aesthetic (`#090909`, `#111111`, `#161616`, `#262626`, `#F5F5F5`, `#929292`, `#C5A46D`, `#70C99A`, `#E47777`)
   - Subtle ambient radial glow, fine background grid, and frosted glass surfaces
   - Smooth route transitions (`AnimatePresence`), skeleton loading states, confirmation modals, empty states, and responsive mobile drawer navigation

---

## Folder Structure

```text
fsdproject/
├── .env.example
├── package.json
├── README.md
├── server/
│   ├── package.json
│   ├── src/
│   │   ├── config/db.js
│   │   ├── middleware/{auth.js,errorHandler.js}
│   │   ├── models/{User.js,Subject.js}
│   │   ├── routes/{auth.js,subjects.js,analytics.js}
│   │   ├── utils/attendanceCalc.js
│   │   ├── app.js
│   │   └── index.js
│   └── tests/{attendanceCalc.test.js,api.test.js}
└── client/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    └── src/
        ├── api/client.js
        ├── lib/utils.js
        ├── components/
        │   ├── CircularProgress.jsx
        │   ├── ConfirmModal.jsx
        │   ├── Layout.jsx
        │   ├── Motion.jsx
        │   ├── Skeletons.jsx
        │   ├── SubjectCard.jsx
        │   └── SubjectModal.jsx
        ├── context/{AuthContext.jsx,ToastContext.jsx}
        ├── pages/{Landing,Auth,Dashboard,Subjects,SubjectDetail,Analytics,Settings}.jsx
        ├── App.jsx
        ├── main.jsx
        └── index.css
```

---

## REST API Reference

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/api/health` | Public | Server health check |
| `POST` | `/api/auth/register` | Public | Create account (bcrypt hash + JWT) |
| `POST` | `/api/auth/login` | Public | Authenticate & issue JWT |
| `GET` | `/api/auth/me` | Bearer | Fetch current user profile |
| `PUT` | `/api/auth/me` | Bearer | Update name or default required % |
| `PUT` | `/api/auth/password` | Bearer | Change account password |
| `GET` | `/api/subjects` | Bearer | List user's subjects with computed stats |
| `POST` | `/api/subjects` | Bearer | Create subject (with optional initial counts) |
| `GET` | `/api/subjects/:id` | Bearer | Subject details & sorted attendance history |
| `PUT` | `/api/subjects/:id` | Bearer | Update subject name, code, or required % |
| `DELETE` | `/api/subjects/:id` | Bearer | Delete subject & its attendance records |
| `POST` | `/api/subjects/:id/attendance` | Bearer | Log `attended`, `missed`, or `cancelled` |
| `GET` | `/api/subjects/:id/attendance` | Bearer | Fetch attendance history |
| `DELETE` | `/api/subjects/:id/attendance/:recordId` | Bearer | Undo an attendance entry |
| `GET` | `/api/analytics/overview` | Bearer | Dashboard KPIs, trend, recent activity |
| `GET` | `/api/analytics/subjects` | Bearer | Comparisons, at-risk subjects, totals |

---

## Setup & Installation

### 1. Prerequisites
- **Node.js 18+**
- **MongoDB** (local instance or MongoDB Atlas connection string)

### 2. Environment Variables
Copy `.env.example` to `.env` in the project root:

```powershell
Copy-Item .env.example .env
```

Update `.env` with your MongoDB URI and a strong JWT secret:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/attendance
JWT_SECRET=your-long-random-secret-key
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=http://localhost:5173
```

### 3. Install Dependencies

```powershell
npm run install:all
```

### 4. Run Locally
Open two terminals from the project root:

```powershell
# Terminal 1 — Backend API (http://localhost:5000)
npm run dev:server

# Terminal 2 — Frontend Vite dev server (http://localhost:5173)
npm run dev:client
```

### 5. Run Tests

```powershell
npm test
```

Runs **9 unit tests** for attendance math edge cases and **6 integration tests** covering JWT auth, CRUD, cancelled exclusion, undo, analytics, and strict user data isolation.

### 6. Production Build

```powershell
npm run build
```

---

*Built by Medhawin Tiwari (2500320100712) · CSE 21 · ABES Engineering College*
