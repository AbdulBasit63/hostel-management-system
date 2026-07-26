const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

mongoose.set("bufferTimeoutMS", 30000);

const authRoutes = require("./routes/authRoutes");
const roomRoutes = require("./routes/roomRoutes");
const applicationRoutes = require("./routes/applicationRoutes");

const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/applications", applicationRoutes);

app.get("/api", (req, res) => {
  res.send("Hostel Management System API is running...");
});

// ---- MongoDB connection (cached for serverless environments like Vercel) ----
let isConnected = false;

async function connectDB() {
  if (isConnected) return;
  await mongoose.connect(process.env.MONGO_URI, {
    serverSelectionTimeoutMS: 30000,
  });
  isConnected = true;
  console.log("MongoDB connected");
}

// Connect on every incoming request (safe/cached) before handling it
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    console.error("MongoDB connection error:", err.message);
    res.status(500).json({ message: "Database connection failed" });
  }
});

// ---- Local development only: start a normal server with app.listen ----
// On Vercel, this file is imported as a serverless function instead,
// so app.listen is skipped there (Vercel sets process.env.VERCEL = "1").
if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 5000;
  connectDB()
    .then(() => {
      app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
    })
    .catch((err) => console.error("MongoDB connection error:", err.message));
}

module.exports = app;