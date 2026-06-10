const mongoose = require("mongoose");

const driverSchema = new mongoose.Schema({
  name: String,
  vehicle: String,
  city: String,
  status: {
    type: String,
    default: "available"
  },
  location: {
    type: {
      type: String,
      enum: ["Point"],
      default: "Point"
    },
    coordinates: {
      type: [Number], // [lng, lat]
      required: true
    }
  }
});

driverSchema.index({ location: "2dsphere" });

module.exports = mongoose.model("Driver", driverSchema);