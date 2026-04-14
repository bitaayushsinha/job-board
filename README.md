# 🚀 JobBoard — Full-Stack Job Portal

A modern full-stack job board application where employers can post job openings and job seekers can search and apply for jobs.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18, Vite, React Router v6 |
| **Styling** | Vanilla CSS (Premium Dark Theme) |
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB + Mongoose |
| **Auth** | JWT + bcryptjs |
| **File Upload** | Multer |
| **Email** | Nodemailer |
| **Icons** | Lucide React |

## Features

- ✅ **Home Page** — Hero section, featured jobs, category browse, search
- ✅ **Job Listings** — Search, filter by category/type, pagination
- ✅ **Job Detail** — Full description, company info, apply button
- ✅ **User Authentication** — Register/Login with JWT, role-based access
- ✅ **Employer Dashboard** — Post jobs, manage listings, view/manage applications
- ✅ **Candidate Dashboard** — Profile management, application tracking
- ✅ **Job Application** — Resume upload (PDF/DOC), cover letter
- ✅ **Email Notifications** — Application confirmation, status updates
- ✅ **Search Functionality** — Keyword search, filters (type, category, location)
- ✅ **Mobile Responsive** — Fully responsive design for all devices

## Project Structure

```
job-board/
├── client/                  # React Frontend
│   ├── src/
│   │   ├── components/      # Reusable components (Navbar, Footer, JobCard, etc.)
│   │   ├── context/         # React Context (Auth)
│   │   ├── pages/           # Page components
│   │   ├── services/        # API service (Axios)
│   │   └── styles/          # CSS
│   └── ...
│
├── server/                  # Node.js Backend
│   ├── config/              # Database config
│   ├── middleware/           # Auth & Upload middleware
│   ├── models/              # Mongoose schemas
│   ├── routes/              # Express routes
│   ├── utils/               # Email utility
│   └── server.js            # Entry point
│
└── README.md
```

## Prerequisites

- **Node.js** v16+ installed
- **MongoDB** installed & running (or use [MongoDB Atlas](https://www.mongodb.com/cloud/atlas))

## Getting Started

### 1. Clone / Open the project

Open the `job-board` folder in your code editor.

### 2. Setup the Backend

```bash
cd server
npm install
```

Edit `.env` file if needed (MongoDB URI, email config, etc.):

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/jobboard
JWT_SECRET=your_secret_key
```

Start the server:

```bash
npm run dev
```

The API will be running at `http://localhost:5000`

### 3. Setup the Frontend

Open a new terminal:

```bash
cd client
npm install
npm run dev
```

The app will be running at `http://localhost:3000`

### 4. Use the Application

1. **Register** as an **Employer** → Post jobs from the dashboard
2. **Register** as a **Candidate** → Browse jobs, apply with resume
3. View applications in your dashboard
4. Employers can update application statuses

## API Endpoints

### Auth
- `POST /api/auth/register` — Register user
- `POST /api/auth/login` — Login
- `GET /api/auth/me` — Get profile
- `PUT /api/auth/profile` — Update profile

### Jobs
- `GET /api/jobs` — List jobs (search, filter, paginate)
- `GET /api/jobs/featured` — Featured jobs
- `GET /api/jobs/:id` — Job details
- `POST /api/jobs` — Create job (employer)
- `PUT /api/jobs/:id` — Update job (employer)
- `DELETE /api/jobs/:id` — Delete job (employer)

### Applications
- `POST /api/applications/:jobId` — Apply (with resume)
- `GET /api/applications/my-applications` — My applications (candidate)
- `GET /api/applications/job/:jobId` — Job applications (employer)
- `PUT /api/applications/:id/status` — Update status (employer)

## License

MIT
