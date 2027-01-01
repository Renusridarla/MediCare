# MediCare REST API Documentation

**Base URL:** `http://localhost:5000/api`  
**Authentication:** Bearer JWT in `Authorization: Bearer <token>` header for protected endpoints.

---

## Health Check

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | Public | Verify API server status |

---

## 1. Authentication (`/api/auth`)

### Register Patient
`POST /api/auth/register` — Public

**Request Body:**
```json
{
  "name": "Aarav Patel",
  "email": "aarav.new@example.com",
  "password": "Password123!",
  "phone": "+91 91234 56780",
  "dateOfBirth": "1994-06-15",
  "gender": "male",
  "bloodGroup": "O+",
  "address": "Bengaluru"
}
```
**Response (`201`):** `{ message, token, user }`

### Login
`POST /api/auth/login` — Public

**Request Body:**
```json
{
  "email": "admin@medicare.com",
  "password": "Password123!"
}
```
**Response (`200`):** `{ message, token, user }`

### Get Current User
`GET /api/auth/me` — Authenticated  
**Response (`200`):** `{ user }`

### Logout
`POST /api/auth/logout` — Authenticated  
**Response (`200`):** `{ message: "Logged out successfully." }`

---

## 2. Doctors (`/api/doctors`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/doctors?department=&search=&includeInactive=` | Public | List active doctors (or all for admin when `includeInactive=true`) |
| `GET` | `/doctors/:id` | Public | Get single doctor profile |
| `POST` | `/doctors` | Admin | Create doctor profile & login user |
| `PUT` | `/doctors/:id` | Admin / Self | Update doctor info |
| `PATCH` | `/doctors/:id/status` | Admin | Activate / deactivate doctor (`{ "isActive": false }`) |
| `DELETE` | `/doctors/:id?hard=true` | Admin | Deactivate (default) or permanently delete (`hard=true`) |

### Create Doctor Body (`POST /api/doctors`)
```json
{
  "name": "Dr. Meera Kulkarni",
  "email": "meera.kulkarni@medicare.com",
  "password": "Password123!",
  "phone": "+91 98765 00001",
  "department": "Neurology",
  "specialization": "Clinical Neurologist",
  "qualifications": "MBBS, MD, DM (Neurology)",
  "experienceYears": 11,
  "consultationFee": 900,
  "bio": "Specializes in headache, epilepsy, and nerve disorders.",
  "availability": {
    "days": ["Monday", "Wednesday", "Friday"],
    "startTime": "09:00 AM",
    "endTime": "05:00 PM"
  }
}
```

---

## 3. Patients (`/api/patients`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/patients/me` | Patient | Get logged-in patient's profile |
| `PUT` | `/patients/me` | Patient | Update logged-in patient's profile |
| `GET` | `/patients?search=` | Admin / Doctor | Admin sees all; doctor sees assigned patients |
| `GET` | `/patients/:id` | Admin / Assigned Doctor / Owner | View patient profile, appointments & consultations |
| `PUT` | `/patients/:id` | Admin / Owner | Update patient details |

---

## 4. Appointments (`/api/appointments`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/appointments/availability?doctorId=&date=YYYY-MM-DD` | Public | Returns available & booked time slots for a doctor and date |
| `GET` | `/appointments?status=&date=&doctorId=&patientId=` | Authenticated | Scoped by role (Admin: all, Doctor: assigned, Patient: own) |
| `GET` | `/appointments/:id` | Authorized | Appointment details + linked consultation |
| `POST` | `/appointments` | Patient / Admin | Book appointment (returns `409` on duplicate doctor/date/slot) |
| `PATCH` | `/appointments/:id/status` | Doctor / Admin | Approve, reject, or update status |
| `PATCH` | `/appointments/:id/cancel` | Patient / Admin | Cancel pending/approved appointment (frees up slot) |

### Book Appointment Body (`POST /api/appointments`)
```json
{
  "doctorId": "DOCTOR_OBJECT_ID",
  "appointmentDate": "2027-01-15",
  "appointmentTime": "11:30 AM",
  "reason": "General Consultation"
}
```

> **Duplicate Booking Prevention:**  
> Enforced both in the controller (`409 Conflict`) and via a MongoDB **partial unique compound index** on `{ doctorId, appointmentDate, appointmentTime }` for statuses `["pending", "approved", "completed"]`. Cancelled/rejected slots automatically become bookable again.

---

## 5. Consultations (`/api/consultations`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/consultations` | Authenticated | Scoped by role |
| `GET` | `/consultations/appointment/:appointmentId` | Authorized | Fetch consultation linked to an appointment |
| `POST` | `/consultations` | Doctor / Admin | Create or update consultation and mark appointment `completed` |

### Record Consultation Body (`POST /api/consultations`)
```json
{
  "appointmentId": "APPOINTMENT_OBJECT_ID",
  "diagnosis": "Seasonal Allergic Rhinitis",
  "notes": "Patient presents with sneezing and nasal congestion for 4 days.",
  "vitals": {
    "bloodPressure": "120/80 mmHg",
    "temperature": "98.4°F",
    "pulse": "72 bpm",
    "weight": "68 kg"
  },
  "prescription": [
    {
      "medicine": "Cetirizine (Demo)",
      "dosage": "10 mg",
      "frequency": "Once daily",
      "duration": "7 days",
      "instructions": "Take at night after dinner"
    }
  ],
  "followUpDate": "2027-01-29"
}
```

---

## 6. Dashboard (`/api/dashboard`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/dashboard/admin` | Admin | KPI totals, status breakdown, department stats & recent appointments |
| `GET` | `/dashboard/doctor` | Doctor | Assigned counts & upcoming schedule |
| `GET` | `/dashboard/patient` | Patient | Booking counts, upcoming visits & recent consultations |

---

## HTTP Status Codes

- `200 OK` / `201 Created` — Success
- `400 Bad Request` — Validation failure or invalid identifier
- `401 Unauthorized` — Missing, invalid, or expired JWT
- `403 Forbidden` — Insufficient role or ownership permissions
- `404 Not Found` — Resource does not exist
- `409 Conflict` — Duplicate email or duplicate appointment slot
- `500 Internal Server Error` — Unexpected server error
