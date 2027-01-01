# MediCare — Mini Clinic Management System

A full-stack **MERN** web application where a clinic can manage **doctors**, **patients**, **appointments**, and **consultations** with JWT authentication, bcrypt password hashing, and role-based access control (**Admin**, **Doctor**, **Patient**).

---

## User Roles

| Role | Responsibilities |
| :--- | :--- |
| **Admin** | Manage doctors, view patient records, oversee appointments, monitor clinic dashboard KPIs |
| **Doctor** | View assigned appointments, approve/reject bookings, view assigned patients, record consultations & demo prescriptions |
| **Patient** | Register, browse available doctors, book/cancel appointments, view consultation notes, manage profile |

---

## Features & Modules

1. **Module 01 – Authentication**
   - Patient self-registration, login, and logout.
   - Stateless JWT authentication with `bcryptjs` password hashing.
   - Role-based authorization middleware (`admin`, `doctor`, `patient`) and protected React routes.

2. **Module 02 – Doctor Management**
   - Admin can add, edit, activate/deactivate, or permanently delete doctors.
   - Public doctor directory with live search, department filter, profile modal, consultation fees, and availability.

3. **Module 03 – Patient Management**
   - Patient registration and self-service profile editing (contact, DOB, gender, blood group, address, emergency contact, medical history).
   - Authorized patient records viewing (Admin sees all; Doctor sees assigned patients only).

4. **Module 04 – Appointment Management**
   - Real-time slot availability checker and appointment booking.
   - **Duplicate booking prevention** enforced at both the API layer (`409 Conflict`) and database layer (MongoDB partial unique compound index).
   - Patients can view appointment history and cancel bookings; doctors can approve or reject requests.

5. **Module 05 – Doctor Consultation**
   - Doctors view assigned appointments alongside patient medical info.
   - Record vitals, diagnosis, clinical notes, follow-up date, and demo prescription items (automatically marks appointment `completed`).

6. **Module 06 – Admin Dashboard**
   - Live KPIs: total registered patients, total/active doctors, total appointments, pending, and completed counts.
   - Appointment status breakdown, active doctors by department, and recent appointment list.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 18, Vite, Tailwind CSS, React Router v6, Axios, Lucide Icons, React Hot Toast |
| **Backend** | Node.js, Express.js, `express-validator`, Morgan, CORS |
| **Database** | MongoDB with Mongoose |
| **Security** | JWT (`jsonwebtoken`), Password Hashing (`bcryptjs`) |
| **API Testing & Docs** | REST API docs (`docs/API_DOCS.md`) + Postman Collection v2.1 |
| **Version Control** | Git & GitHub |

---

## MongoDB Collections

All 5 required collections are explicitly defined in Mongoose schemas:
1. `users`
2. `doctors`
3. `patients`
4. `appointments`
5. `consultations`

Example `appointments` document:
```json
{
  "patientId": "PATIENT_OBJECT_ID",
  "doctorId": "DOCTOR_OBJECT_ID",
  "appointmentDate": "2026-12-25",
  "appointmentTime": "11:30 AM",
  "reason": "General Consultation",
  "status": "pending"
}
```

---

## Project Structure

```text
MediCare/
├── backend/
│   ├── config/db.js
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── seed/seed.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── api/axios.js
│   │   ├── components/
│   │   ├── context/AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── admin/
│   │   │   ├── doctor/
│   │   │   └── patient/
│   │   ├── utils/formatters.js
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   └── vite.config.js
├── docs/
│   ├── API_DOCS.md
│   └── MediCare_Clinic_API.postman_collection.json
├── .gitignore
├── package.json
└── README.md
```

---

## Local Setup & Installation

### Prerequisites
- **Node.js** v18+
- **MongoDB** running locally (`mongodb://127.0.0.1:27017`) or a **MongoDB Atlas** connection URI

### 1. Clone the Repository
```bash
git clone https://github.com/Renusridarla/MediCare.git
cd MediCare
```

### 2. Install Dependencies
```bash
npm run install:all
```

### 3. Configure Environment Variables
Copy `backend/.env.example` to `backend/.env` and update values as needed:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/medicare_clinic
JWT_SECRET=replace_with_a_strong_random_secret_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

### 4. Seed Demo Data
Populate sample admin, 5 doctors, 4 patients, appointments, and consultations:
```bash
npm run seed
```

### 5. Run the Application
Open two terminals in the project root:
```bash
# Terminal 1 — Backend API (http://localhost:5000)
npm run dev:backend

# Terminal 2 — Frontend App (http://localhost:5173)
npm run dev:frontend
```

---

## Demo Login Accounts

All seeded accounts use password: **`Password123!`**

| Role | Email |
| :--- | :--- |
| **Admin** | `admin@medicare.com` |
| **Doctor** (Cardiology) | `ananya.sharma@medicare.com` |
| **Doctor** (General Medicine) | `rohan.mehta@medicare.com` |
| **Doctor** (Pediatrics) | `priya.nair@medicare.com` |
| **Doctor** (Dermatology) | `vikram.rao@medicare.com` |
| **Doctor** (Orthopedics) | `kavita.iyer@medicare.com` |
| **Patient** | `aarav.patel@example.com` |
| **Patient** | `sneha.reddy@example.com` |

---

## API Documentation & Postman

- **REST API Reference:** [docs/API_DOCS.md](docs/API_DOCS.md)
- **Postman Collection:** [docs/MediCare_Clinic_API.postman_collection.json](docs/MediCare_Clinic_API.postman_collection.json)
  - Import the JSON file in Postman.
  - Run **01 - Authentication → Login (Admin / Doctor / Patient)** to auto-populate the `{{token}}` variable.

---

## Deployment (Vercel + Render/Railway)

### 1. Database — MongoDB Atlas
1. Create a free cluster on [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Add your database user and allow network access (`0.0.0.0/0` for testing or your host's IP).
3. Copy your connection string (`MONGO_URI`).

### 2. Backend — Render / Railway
- **Root Directory:** `backend`
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Environment Variables:** `PORT`, `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN=7d`, `CLIENT_URL=https://your-app.vercel.app`
- Run `npm run seed` once against your Atlas URI if you want demo accounts in production.

### 3. Frontend — Vercel
- Import `https://github.com/Renusridarla/MediCare` in [Vercel](https://vercel.com/).
- **Root Directory:** `frontend`
- **Framework Preset:** Vite
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Environment Variable:** `VITE_API_URL=https://your-backend-url.onrender.com/api`
- `frontend/vercel.json` is already configured for React Router SPA rewrites.

---

## Submission Checklist

- [x] Complete React + Tailwind frontend source code
- [x] Complete Node.js + Express backend source code
- [x] MongoDB Mongoose schemas (`users`, `doctors`, `patients`, `appointments`, `consultations`)
- [x] REST API documentation (`docs/API_DOCS.md`)
- [x] Postman collection (`docs/MediCare_Clinic_API.postman_collection.json`)
- [x] Seed script with demo accounts (`backend/seed/seed.js`)
- [x] GitHub repository ([Renusridarla/MediCare](https://github.com/Renusridarla/MediCare))
- [x] `README.md` with installation instructions
- [ ] Screenshots of the completed application
- [ ] Deployed application URL (optional)
