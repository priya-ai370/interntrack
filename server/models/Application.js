const mongoose = require("mongoose");

const STATUSES = ["Applied", "Online Test", "Interview", "Offer", "Rejected"];

const applicationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    company: { type: String, required: true, trim: true },
    role: { type: String, required: true, trim: true },
    status: { type: String, enum: STATUSES, default: "Applied" },
    appliedDate: { type: Date, default: Date.now },
    deadline: { type: Date },
    link: { type: String, trim: true },
    location: { type: String, trim: true },
    statusHistory: [
      {
        status: { type: String, enum: STATUSES },
        changedAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

applicationSchema.index({ user: 1, status: 1 });

module.exports = mongoose.model("Application", applicationSchema);
module.exports.STATUSES = STATUSES;