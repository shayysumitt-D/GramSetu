<<<<<<< HEAD
# GramSetu 🌿

**Smart Gram Panchayat E-Governance and Citizen Service Delivery Platform**

> ⚠️ **Academic Disclaimer:** This is a prototype developed as a BCA university project. It is NOT connected to any official government database, is NOT authorized to issue actual government certificates or documents, and all data is for demonstration purposes only.

---

## 📋 Overview

GramSetu is a full-stack web application that connects rural citizens with their Gram Panchayat through a single digital interface. Citizens can submit service requests, report grievances, check application status, explore government schemes, and receive village announcements — all online.

### Key Features

| Feature | Citizen | Admin |
|---------|---------|-------|
| Dashboard with charts | ✅ | ✅ |
| Service Applications | Submit & Track | Manage & Update Status |
| Grievance Reporting | Submit & Track | Manage & Respond |
| Government Schemes | Browse | Create / Edit / Delete |
| Announcements | View | Create / Edit / Delete |
| Notifications | View real-time updates | — |
| Profile Management | Edit profile | Edit profile |
| Citizen Management | — | View / Activate / Deactivate |

---

## 🛠️ Technology Stack

| Layer | Technologies |
|-------|-------------|
| **Frontend** | React 18, Vite 5, React Router DOM v6, Axios, Lucide React, Recharts |
| **Backend** | Node.js, Express.js 4 |
| **Database** | MongoDB 7/8 with Mongoose ODM |
| **Auth** | JWT (jsonwebtoken), bcryptjs |
| **Styling** | Plain CSS with CSS Variables (no Tailwind, no Bootstrap) |

---

## 📁 Project Structure

```
GramSetu/
├── backend/
│   ├── config/db.js              # MongoDB connection
│   ├── controllers/              # Auth, Applications, Grievances, Schemes, etc.
│   ├── middleware/               # Auth, Error handling, Validation
│   ├── models/                   # User, Application, Grievance, Scheme, Announcement, Notification
│   ├── routes/                   # Express route definitions (8 route files)
│   ├── scripts/
│   │   ├── createAdmin.js        # Creates admin user
│   │   └── seedDemo.js           # Seeds demo data (schemes + announcements)
│   ├── utils/                    # Token & reference number generators
│   ├── server.js                 # Express app entry point
│   ├── .env.example              # Environment variable template
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/           # Reusable UI (Navbar, Sidebar, etc.)
│   │   ├── context/AuthContext.jsx
│   │   ├── layouts/              # Public, Citizen, Admin layouts
│   │   ├── pages/
│   │   │   ├── admin/            # 7 admin pages
│   │   │   └── citizen/          # 8 citizen pages
│   │   ├── services/             # Axios API service modules
│   │   └── utils/                # Date formatting, status config
│   ├── vite.config.js            # Vite + proxy config
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## 🚀 Prerequisites

- **Node.js** v18 or higher — [Download](https://nodejs.org)
- **MongoDB** 7 or 8 — [macOS via Homebrew](https://www.mongodb.com/docs/manual/tutorial/install-mongodb-on-os-x/) / [Windows](https://www.mongodb.com/docs/manual/tutorial/install-mongodb-on-windows/)
- **npm** (bundled with Node.js)

---

## ⚙️ Installation & Setup

### Step 1: Start MongoDB

```bash
# macOS (Apple Silicon):
brew services start mongodb-community@7.0

# macOS (manual start):
mongod --dbpath /tmp/mongodb-data --port 27017

# Windows: Start MongoDB service from Services panel
# OR: mongod --dbpath "C:\data\db"
```

Verify MongoDB is running:
```bash
mongosh --eval "db.adminCommand('ping')"
# Expected output: { ok: 1 }
```

### Step 2: Backend Setup

```bash
cd GramSetu/backend
npm install
cp .env.example .env
# Edit .env if needed (default values work for local development)
```

### Step 3: Create Admin User

```bash
cd GramSetu/backend
npm run create-admin
# Creates: admin@gramsetu.local / Admin@123456
```

### Step 4: Seed Demo Data (Optional but Recommended)

```bash
cd GramSetu/backend
npm run seed-demo
# Seeds 6 demo schemes and 5 demo announcements
```

### Step 5: Frontend Setup

```bash
cd GramSetu/frontend
npm install
```

---

## ▶️ Running the Application

**Open two terminal windows:**

**Terminal 1 — Backend:**
```bash
cd GramSetu/backend
npm run dev      # Uses nodemon (auto-restart on changes)
# OR
node server.js   # Direct start
```
> Backend runs at: `http://localhost:5001`

**Terminal 2 — Frontend:**
```bash
cd GramSetu/frontend
npm run dev
```
> Frontend runs at: `http://localhost:5173`

Open your browser and go to **[http://localhost:5173](http://localhost:5173)**

---

## 🔑 Login Credentials

### Admin Account (created by `npm run create-admin`)
| Field | Value |
|-------|-------|
| Email | `admin@gramsetu.local` |
| Password | `Admin@123456` |

### Citizen Account
Register at `http://localhost:5173/register`

---

## 🔧 Environment Variables (`backend/.env`)

```env
PORT=5001
MONGODB_URI=mongodb://127.0.0.1:27017/gramsetu
JWT_SECRET=gramsetu_super_secret_jwt_key_change_in_production_2026
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173

ADMIN_NAME=GramSetu Administrator
ADMIN_EMAIL=admin@gramsetu.local
ADMIN_PASSWORD=Admin@123456
```

> ⚠️ Change `JWT_SECRET` and `ADMIN_PASSWORD` before any public deployment.

---

## 📡 API Endpoints Summary

| Module | Endpoint | Auth |
|--------|----------|------|
| Health | `GET /api/health` | Public |
| Auth | `POST /api/auth/register` | Public |
| Auth | `POST /api/auth/login` | Public |
| Auth | `GET /api/auth/me` | Token |
| Applications | `POST /api/applications` | Citizen |
| Applications | `GET /api/applications/my` | Citizen |
| Applications | `GET /api/applications` | Admin |
| Applications | `PUT /api/applications/:id/status` | Admin |
| Grievances | `POST /api/grievances` | Citizen |
| Grievances | `GET /api/grievances/my` | Citizen |
| Grievances | `GET /api/grievances` | Admin |
| Schemes | `GET /api/schemes` | Public |
| Announcements | `GET /api/announcements` | Public |
| Dashboard | `GET /api/dashboard/citizen` | Citizen |
| Dashboard | `GET /api/dashboard/admin` | Admin |
| Notifications | `GET /api/notifications` | Token |

---

## 🎨 Design System

| Variable | Color | Usage |
|----------|-------|-------|
| `--primary` | `#1a5c38` | Forest Green — primary actions, sidebar |
| `--accent` | `#e8821e` | Saffron Orange — highlights, CTAs |
| `--bg-main` | `#f8f9f5` | Ivory — page background |
| `--success` | `#15803d` | Success states |
| `--danger` | `#dc2626` | Error/danger states |

---

## 🔒 Security

- Admin accounts **only** created via `npm run create-admin` script — never through public registration
- Passwords hashed with `bcryptjs` (12 salt rounds)
- JWT tokens expire after 7 days
- Role-based access control on both frontend (ProtectedRoute) and backend (authorize middleware)

---

## 🐞 Known Issues & Notes

- **Demo Data**: All seeded schemes/announcements are marked with `[DEMO]` prefix — not real government data
- **No File Upload**: Document upload is a text field (URL) only — file storage not implemented
- **Port 5000 Conflict (macOS)**: macOS AirPlay uses port 5000 — backend runs on port 5001

---

## 📝 License

Developed for educational purposes as a BCA Final Year / University Project.
Not for commercial use. Not an official government service.

---

*Built with ❤️ as a BCA University Project — GramSetu*
=======
# GramSetu
An E-Governance site for Rural and Remote areas .
>>>>>>> d0f59b6a1fec674193767227ffeed6dbdcdf8bdd
