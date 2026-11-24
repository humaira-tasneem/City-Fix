# 🏙️ CityFix – Community Issue Reporting System

CityFix is a full-stack web app that lets citizens report local civic issues (like garbage, road damage, or broken lights) with photos and location, and lets workers and admins resolve them. Citizens track their reports, workers update progress on assigned tasks, and admins manage everything from one dashboard.

## 📑 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [User Roles and Flows](#-user-roles-and-flows)
- [API Reference](#-api-reference)
- [Database Schema](#-database-schema)
- [Security](#-security)
- [Deployment](#-deployment)
- [Development](#-development)
- [Troubleshooting](#-troubleshooting)

## 🎨 Features

### For Users
- **Citizens:** register, submit reports with photos and location, and track status
- **Workers:** view assigned tasks, update progress, and upload progress photos
- **Admins:** manage all reports, assign workers, manage worker accounts, view analytics, and export data

### App Features
- Role-based dashboards and route protection
- Photo upload for reports
- Interactive Andhra Pradesh map showing reports and worker coverage
- Live status tracking (submitted → in-progress → completed)
- Analytics and performance reports
- Dark / light theme toggle
- Responsive design for desktop and mobile
- Glass morphism and gradient (aurora) styling

## 🧰 Tech Stack

**Frontend:** React, Vite, Axios, Bootstrap, custom CSS (theme variables)

**Backend:** Node.js, SQLite, JWT authentication, bcrypt, file uploads

## 📁 Project Structure

```
CityFix/
├── backend/
│   ├── server.js              # Main server file (routes + logic)
│   ├── package.json
│   ├── .env.example           # Environment variables template
│   ├── cityfix.db             # SQLite database (auto-created)
│   └── uploads/               # Uploaded photos (auto-created)
│
└── client/
    ├── public/
    ├── src/
    │   ├── components/        # AdminDashboard, CitizenDashboard, WorkerDashboard,
    │   │                      # Login, Register, Navbar, UserTypeSelection,
    │   │                      # WorkerManagement, ThemeToggle
    │   ├── context/           # AuthContext, ThemeContext
    │   ├── pages/             # Home, Dashboard
    │   ├── assets/            # Static assets
    │   ├── App.jsx            # Main app component and routing
    │   ├── App.css
    │   ├── index.css          # Global styles
    │   └── main.jsx           # App entry point
    ├── package.json
    └── vite.config.js
```

## 🚀 Getting Started

### Prerequisites
- Node.js v18 or higher
- npm

### 1. Clone the repository

```bash
git clone <your-repo-url>
cd CityFix
```

### 2. Start the backend

```bash
cd backend
npm install
cp .env.example .env     # then edit .env (see Environment Variables)
npm run dev
```

The API runs on **http://localhost:5000**. The database and `uploads/` folder are created automatically on first run.

### 3. Start the frontend

Open a second terminal:

```bash
cd client
npm install
npm run dev
```

The app runs on **http://localhost:3000** and proxies API calls to the backend at port 5000.

### 4. Log in as admin

A default admin account is created automatically:

| Email | Password |
|-------|----------|
| admin@cityfix.com | admin123 |

> ⚠️ **Change this password before deploying to production.**

## 🔧 Environment Variables

### Backend (`backend/.env`)

| Variable | Description |
|----------|-------------|
| `NODE_ENV` | `development` or `production` |
| `PORT` | Server port (default: `5000`) |
| `JWT_SECRET` | Secret key used to sign JWT tokens. Use a long, random value |
| `ALLOWED_ORIGINS` | Allowed CORS origins, e.g. `http://localhost:3000` |

### Frontend (`client/.env`)

```env
VITE_API_URL=http://localhost:5000
VITE_APP_NAME=CityFix
```

## 👥 User Roles and Flows

### Citizen
1. Visit the homepage and click **Get Started**
2. Select **Citizen**, then register or log in
3. Submit reports with a photo and location
4. Track report status and updates

### Worker
1. Visit the homepage and click **Get Started**
2. Select **Worker** and log in (accounts are created by an admin)
3. View assigned tasks
4. Update task status and upload progress photos

### Admin
1. Visit the homepage and click **Get Started**
2. Select **Admin** and log in
3. View all reports and analytics
4. Assign workers to reports
5. Manage worker accounts
6. Export data and performance reports

## 📡 API Reference

Protected routes need an `Authorization: Bearer <token>` header.

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/api/register` | Register a new user | Public |
| POST | `/api/login` | Log in and receive a JWT | Public |
| GET | `/api/reports` | Get reports (filtered by user role) | Logged in |
| POST | `/api/reports` | Create a report (with photo upload) | Logged in |
| PUT | `/api/reports/:id/status` | Update report status | Logged in |
| GET | `/api/workers` | Get all workers | Admin |
| POST | `/api/workers` | Create a new worker | Admin |
| GET | `/api/workers/nearby` | Get nearby workers | Admin |

### Example Requests

**Register**

```javascript
POST /api/register
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "citizen"
}
```

**Login**

```javascript
POST /api/login
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Create Report** (sent as `FormData`)

```javascript
POST /api/reports
Headers: { Authorization: "Bearer <token>" }
FormData: {
  "category": "garbage",
  "location": "Main Street",
  "latitude": "17.6868",
  "longitude": "83.2185",
  "description": "Overflowing garbage bins",
  "photo": <file>
}
```

## 🗄️ Database Schema

### Users

| Column | Description |
|--------|-------------|
| `id` | Primary key |
| `name` | Full name |
| `email` | Unique email address |
| `password` | Hashed password |
| `role` | `citizen`, `worker`, or `admin` |
| `location` | Location name |
| `latitude` | GPS latitude |
| `longitude` | GPS longitude |
| `created_at` | Creation timestamp |

### Reports

| Column | Description |
|--------|-------------|
| `id` | Primary key |
| `user_id` | Foreign key to users |
| `category` | Issue category |
| `photo` | Uploaded photo filename |
| `location` | Issue location |
| `latitude` | GPS latitude |
| `longitude` | GPS longitude |
| `description` | Issue description |
| `status` | `submitted`, `in-progress`, or `completed` |
| `assigned_worker_id` | Assigned worker's ID |
| `admin_notes` | Notes from admin |
| `created_at` | Creation timestamp |
| `updated_at` | Last update timestamp |

## 🔒 Security

- Passwords hashed with bcrypt
- JWT-based authentication with role-based route protection
- JWT stored in `sessionStorage` (session ends when the browser closes)
- File upload validation
- CORS protection
- Parameterized queries to prevent SQL injection
- XSS protection through React's default escaping

## 🚀 Deployment

### Backend (Railway / Render / Heroku)

1. Push the project to GitHub
2. Connect the repository to your hosting platform and set the `backend` folder as the root
3. Set the environment variables (`NODE_ENV`, `PORT`, `JWT_SECRET`, `ALLOWED_ORIGINS`)
4. Build command: `npm install`, start command: `npm start`

> **Note:** The SQLite database and `uploads/` folder live on disk. On platforms with temporary storage, attach a persistent volume or the data will be lost on redeploy.

### Frontend (Netlify / Vercel)

```bash
cd client
npm run build
```

- **Netlify:** drag and drop the `dist` folder at netlify.com
- **Vercel:** run `npm i -g vercel`, then `vercel --prod`
- **Manual:** upload the `dist` folder to any web server

Set `VITE_API_URL` to your deployed backend URL, and add your frontend URL to the backend's `ALLOWED_ORIGINS`.

## 🛠️ Development

### Backend scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start dev server with nodemon |
| `npm start` | Start production server |
| `npm test` | Run tests (not implemented yet) |

### Frontend scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint |

### Adding a new feature

1. **Backend:** add routes in `server.js`, update the database schema if needed, and test with Postman
2. **Frontend:** create a component in `src/components/`, add routing in `App.jsx`, update context if needed, and style with the CSS theme variables
3. Test on different screen sizes
4. Update this README

## 🩺 Troubleshooting

1. Check the browser console and the backend logs for errors
2. Make sure the backend is running on port 5000
3. Check the browser's Network tab for failed API calls
4. Verify the environment variables in both `.env` files
5. Check that `ALLOWED_ORIGINS` includes your frontend URL (CORS errors)
6. Make sure all dependencies are installed (`npm install` in both folders)
7. Clear the browser cache if the UI looks outdated
