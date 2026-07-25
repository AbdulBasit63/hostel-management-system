const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
  {
    student: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    roomAssigned: { type: mongoose.Schema.Types.ObjectId, ref: "Room", default: null },
    remarks: { type: String, default: "" },
    message: { type: String, default: "" }, // student's request message
  },
  { timestamps: true }
);

module.exports = mongoose.model("Application", applicationSchema);
