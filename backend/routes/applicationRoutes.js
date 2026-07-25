const express = require("express");
const Application = require("../models/Application");
const Room = require("../models/Room");
const { protect, adminOnly } = require("../middleware/auth");

const router = express.Router();

// @route POST /api/applications -> student submits application
// body: { message }
router.post("/", protect, async (req, res) => {
  try {
    if (req.user.role !== "student") {
      return res.status(403).json({ message: "Only students can apply" });
    }

    const existing = await Application.findOne({
      student: req.user.id,
      status: { $in: ["pending", "approved"] },
    });
    if (existing) {
      return res.status(400).json({ message: "You already have an active application" });
    }

    const application = await Application.create({
      student: req.user.id,
      message: req.body.message || "",
    });

    res.status(201).json(application);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// @route GET /api/applications/my -> student views own application(s)
router.get("/my", protect, async (req, res) => {
  try {
    const applications = await Application.find({ student: req.user.id })
      .populate("roomAssigned", "roomNumber block")
      .sort({ createdAt: -1 });
    res.json(applications);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// @route GET /api/applications -> admin views all applications
router.get("/", protect, adminOnly, async (req, res) => {
  try {
    const applications = await Application.find()
      .populate("student", "name email regNumber phone")
      .populate("roomAssigned", "roomNumber block")
      .sort({ createdAt: -1 });
    res.json(applications);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// @route PUT /api/applications/:id -> admin approves/rejects and allots room
// body: { status: 'approved'|'rejected', roomId, remarks }
router.put("/:id", protect, adminOnly, async (req, res) => {
  try {
    const { status, roomId, remarks } = req.body;
    const application = await Application.findById(req.params.id);

    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }

    if (status === "approved") {
      if (!roomId) {
        return res.status(400).json({ message: "Please select a room to allot" });
      }
      const room = await Room.findById(roomId);
      if (!room) {
        return res.status(404).json({ message: "Room not found" });
      }
      if (room.occupants.length >= room.capacity) {
        return res.status(400).json({ message: "Room is already full" });
      }

      room.occupants.push(application.student);
      await room.save();

      application.roomAssigned = room._id;
      application.status = "approved";
    } else if (status === "rejected") {
      application.status = "rejected";
    }

    application.remarks = remarks || application.remarks;
    await application.save();

    res.json(application);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

module.exports = router;
