const express = require("express");
const Room = require("../models/Room");
const { protect, adminOnly } = require("../middleware/auth");

const router = express.Router();

// @route GET /api/rooms  -> list all rooms (available seats info included)
router.get("/", protect, async (req, res) => {
  try {
    const rooms = await Room.find().populate("occupants", "name email regNumber");
    res.json(rooms);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// @route POST /api/rooms  -> admin adds a new room
// body: { roomNumber, block, capacity }
router.post("/", protect, adminOnly, async (req, res) => {
  try {
    const { roomNumber, block, capacity } = req.body;

    const existing = await Room.findOne({ roomNumber });
    if (existing) {
      return res.status(400).json({ message: "Room number already exists" });
    }

    const room = await Room.create({ roomNumber, block, capacity });
    res.status(201).json(room);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// @route DELETE /api/rooms/:id -> admin deletes a room
router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {
    await Room.findByIdAndDelete(req.params.id);
    res.json({ message: "Room deleted" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

module.exports = router;
