const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema({
  userId: String,
  driverId: String,
  rating: Number,
  comment: String,
  city: String
});

module.exports = mongoose.model("Review", reviewSchema);