const mongoose = require("mongoose");

const rideSchema = new mongoose.Schema(
{
  userId: String,

  driverId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Driver"
  },

  pickupCity: String,

  dropCity: String,

  fare: {
    type: Number,
    default: 0
  },

  status: {
    type: String,
    enum: [
      "pending",
      "ongoing",
      "completed",
      "cancelled"
    ],
    default: "pending"
  },

  paymentMethod: {
    type: String,
    enum: ["card", "easypaisa", "jazzcash", "wallet", "cash"],
    default: "cash"
  },

  paymentStatus: {
    type: String,
    enum: ["unpaid", "paid"],
    default: "unpaid"
  }
},
{
  timestamps: true
}
);

module.exports = mongoose.model("Ride", rideSchema);