# Hostel Management System (MERN Stack)

A simple, efficient semester project designed for hostel administration, allowing seamless management for both Students and Admins/Wardens.

## Features

### Student
- **Registration/Login**: Secure access using JWT.
- **Application Portal**: Submit requests for hostel rooms.
- **Dashboard**: Track application status (Pending, Approved, Rejected) and view allotted room details.

### Admin/Warden
- **Registration/Login**: Secure administrative access.
- **Room Management**: Add or delete hostel rooms (Room Number, Block, Capacity).
- **Application Oversight**: View, approve, or reject student applications.
- **Room Allotment**: Assign specific rooms during the approval process.

## Tech Stack
- **Database**: MongoDB (Local)
- **Backend**: Node.js, Express.js
- **Frontend**: React.js
- **Security**: JWT Authentication, bcrypt password hashing

## Setup Instructions

### 1. Prerequisites
Ensure you have [Node.js](https://nodejs.org/) and [MongoDB](https://www.mongodb.com/) installed on your machine.

### 2. Database
Start your local MongoDB instance:
```bash
mongod
3. Backend Setup
Bash
cd backend
npm install
# Ensure your .env file is configured with the correct MONGO_URI
npm run dev
The backend will run at http://localhost:5000.

4. Frontend Setup
In a separate terminal:

Bash
cd frontend
npm install
npm start
The application will be accessible at http://localhost:3000.

How to Use
Admin Setup: Register an account and select "Admin/Warden" as the role.

Configure Rooms: Log in as Admin to add available rooms to the system.

Student Application: Register as a Student, log in, and submit a room application.

Processing: The Admin reviews the application in the dashboard, selects a room, and approves or rejects the request.

Status Tracking: The Student can log in at any time to check their current application status.

Folder Structure
Plaintext
hostel-management-system/
├── backend/
│   ├── models/        # Mongoose schemas (User, Room, Application)
│   ├── routes/        # API endpoints
│   ├── middleware/    # Authentication logic
│   ├── server.js      # Entry point
│   └── .env           # Environment variables
└── frontend/
    ├── src/
    │   ├── pages/     # UI Pages
    │   ├── context/   # Global Auth State
    │   └── api.js     # API service helpers
    └── public/