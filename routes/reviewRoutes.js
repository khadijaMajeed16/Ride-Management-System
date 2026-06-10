const express = require("express");
const router = express.Router();
const Review = require("../models/Review");

// add review
router.post("/", async (req, res) => {
  const review = await Review.create(req.body);
  res.json(review);
});

// get reviews
router.get("/", async (req, res) => {
  const reviews = await Review.find();
  res.json(reviews);
});

// average rating
router.get("/rating", async (req, res) => {
  const result = await Review.aggregate([
    {
      $group: {
        _id: "$driverId",
        avgRating: { $avg: "$rating" }
      }
    }
  ]);

  res.json(result);
});

module.exports = router;