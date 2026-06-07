# GYMKHANA — College Gym Management System
### MERN Stack (MongoDB · Express · React · Node.js)

---

## 📁 Project Structure

```
gymkhana/
├── package.json          ← root (runs both with concurrently)
├── server/               ← Express + MongoDB backend
│   ├── index.js          ← Entry point
│   ├── .env              ← Environment variables
│   ├── models/           ← Mongoose schemas
│   │   ├── User.js
│   │   ├── Attendance.js
│   │   └── Schedule.js
│   ├── routes/           ← API route handlers
│   │   ├── auth.js
│   │   ├── members.js
│   │   ├── trainers.js
│   │   ├── attendance.js
│   │   ├── schedules.js
│   │   └── admin.js
│   └── middleware/
│       └── auth.js       ← JWT protect + role guard
└── client/               ← React + Vite frontend
    ├── index.html
    ├── vite.config.js
    └── src/
        ├── App.jsx        ← Router + Protected routes
        ├── main.jsx
        ├── index.css
        ├── context/
        │   └── AuthContext.jsx
        ├── utils/
        │   └── api.js     ← Axios with auto token
        ├── components/
        │   ├── UI.jsx     ← Btn, Card, Badge, Table...
        │   ├── Sidebar.jsx
        │   └── PageHeader.jsx
        └── pages/
            ├── Landing.jsx
            ├── Login.jsx
            ├── AdminDashboard.jsx
            ├── MemberDashboard.jsx
            └── TrainerDashboard.jsx
```

---

## ⚙️ Prerequisites

Install these before starting:

| Tool      | Version  | Download |
|-----------|----------|----------|
| Node.js   | 18+      | https://nodejs.org |
| MongoDB   | 6+       | https://www.mongodb.com/try/download/community |
| Git       | any      | https://git-scm.com |

---

## 🚀 Step-by-Step Setup

### Step 1 — Start MongoDB

**Windows:**
```bash
# If installed as a service, it may already be running.
# Otherwise open Command Prompt as Admin and run:
net start MongoDB

# Or start manually:
"C:\Program Files\MongoDB\Server\6.0\bin\mongod.exe"
```

**macOS:**
```bash
brew services start mongodb-community
# or
mongod --config /usr/local/etc/mongod.conf
```

**Linux:**
```bash
sudo systemctl start mongod
sudo systemctl enable mongod   # auto-start on boot
```

Verify MongoDB is running:
```bash
mongosh
# You should see a prompt. Type: exit
```

---

### Step 2 — Clone / Open the Project

```bash
# If you downloaded the zip, just unzip and cd in:
cd gymkhana

# Or if using git:
git init
git add .
```

---

### Step 3 — Install All Dependencies

```bash
# From the root gymkhana/ folder:
npm run install-all
```

This installs:
- Root dev deps (concurrently)
- `server/node_modules`
- `client/node_modules`

---

### Step 4 — Configure Environment

The file `server/.env` is already created with defaults:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/gymkhana
JWT_SECRET=gymkhana_super_secret_key_2025
JWT_EXPIRE=7d
NODE_ENV=development
```

> ✅ No changes needed for local development.

---

### Step 5 — Seed the Database

After starting the server (next step), seed demo data once:

```bash
curl -X POST http://localhost:5000/api/auth/seed
```

Or open in browser: `http://localhost:5000/api/auth/seed`

This creates:
| Role    | Email                     | Password  |
|---------|---------------------------|-----------|
| Admin   | admin@college.edu         | admin123  |
| Trainer | trainer1@college.edu      | train123  |
| Trainer | trainer2@college.edu      | train456  |
| Trainer | trainer3@college.edu      | train789  |
| Student | student1@college.edu      | stu123    |
| Student | student2@college.edu      | stu456    |
| Student | student3@college.edu      | stu789    |

---

### Step 6 — Run the Project

```bash
# From root gymkhana/ folder — runs both server and client:
npm run dev
```

Or run separately:

```bash
# Terminal 1 — Backend
cd server && npm run dev

# Terminal 2 — Frontend  
cd client && npm run dev
```

---

### Step 7 — Open in Browser

| URL                         | What it is        |
|-----------------------------|-------------------|
| http://localhost:5173       | React frontend    |
| http://localhost:5000/api   | Express API       |

---

## 🔗 API Endpoints Reference

### Auth
| Method | Endpoint          | Description     | Auth |
|--------|-------------------|-----------------|------|
| POST   | /api/auth/login   | Login           | ✗    |
| GET    | /api/auth/me      | Get own profile | ✓    |
| POST   | /api/auth/seed    | Seed demo data  | ✗    |

### Members (Admin only)
| Method | Endpoint                    | Description        |
|--------|-----------------------------|---------------------|
| GET    | /api/members                | List all members    |
| POST   | /api/members                | Add member          |
| PATCH  | /api/members/:id/plan       | Assign plan         |
| DELETE | /api/members/:id            | Remove member       |
| GET    | /api/members/validate/:id   | Validate by roll no |

### Trainers
| Method | Endpoint                  | Description              |
|--------|---------------------------|--------------------------|
| GET    | /api/trainers             | List all trainers        |
| POST   | /api/trainers             | Add trainer (admin)      |
| PATCH  | /api/trainers/availability| Toggle own availability  |
| DELETE | /api/trainers/:id         | Remove trainer (admin)   |

### Attendance
| Method | Endpoint               | Description              |
|--------|------------------------|--------------------------|
| POST   | /api/attendance/checkin| Check in (member/trainer)|
| GET    | /api/attendance/me     | Own history              |
| GET    | /api/attendance/today  | Today's log (admin)      |
| GET    | /api/attendance/all    | Full log (admin)         |
| GET    | /api/attendance/stats  | Stats (admin)            |

### Schedules
| Method | Endpoint             | Description               |
|--------|----------------------|---------------------------|
| GET    | /api/schedules       | All sessions              |
| GET    | /api/schedules/mine  | Own sessions (trainer)    |
| POST   | /api/schedules       | Create session (trainer)  |
| PATCH  | /api/schedules/:id   | Update session            |
| DELETE | /api/schedules/:id   | Delete session            |

### Admin
| Method | Endpoint              | Description          |
|--------|-----------------------|----------------------|
| GET    | /api/admin/dashboard  | All stats + charts   |

---

## 🏗️ Build for Production

```bash
# Build React app
cd client && npm run build

# Serve static files from Express (add to server/index.js):
# app.use(express.static(path.join(__dirname, '../client/dist')));
```

---

## 🐛 Common Issues

**MongoDB not connecting:**
- Make sure MongoDB service is running
- Check `MONGO_URI` in `.env`

**Port already in use:**
- Change `PORT=5001` in `.env`
- Change `proxy target` in `client/vite.config.js`

**CORS error:**
- Make sure you're accessing via `http://localhost:5173` (not 5174 or 3000)

**Token errors:**
- Clear browser localStorage and login again

---

## 👥 Demo Credentials

```
Admin:   admin@college.edu    /  admin123
Trainer: trainer1@college.edu /  train123
Student: student1@college.edu /  stu123
```

---

*Built with ❤️ for college fitness management — MERN Stack*
