const express = require("express");
const router = express.Router();
const Driver = require("../models/Driver");


// ======================================
// GET ALL DRIVERS
// ======================================
router.get("/", async (req, res) => {
  try {
    const drivers = await Driver.find();
    res.json(drivers);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// ======================================
// 🚖 GET NEARBY DRIVERS (FIXED)
// ======================================
router.get("/nearby", async (req, res) => {
  try {

    const { lat, lng, maxDistance = 5000 } = req.query;

    if (!lat || !lng) {
      return res.status(400).json({
        error: "lat & lng required"
      });
    }

    const drivers = await Driver.aggregate([
      {
        $geoNear: {
          near: {
            type: "Point",
            coordinates: [parseFloat(lng), parseFloat(lat)]
          },
          distanceField: "distance",
          maxDistance: parseInt(maxDistance), // meters
          spherical: true,
          query: { status: "available" }
        }
      }
    ]);

    res.json(drivers);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// ======================================
// DRIVER DETAILS
// ======================================
router.get("/:id", async (req, res) => {
  try {
    const driver = await Driver.findById(req.params.id);
    res.json(driver);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// ======================================
// UPDATE STATUS
// ======================================
router.put("/:id/status", async (req, res) => {
  try {
    const driver = await Driver.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );

    res.json(driver);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;