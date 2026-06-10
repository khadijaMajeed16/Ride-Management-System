const express = require("express");
const router = express.Router();

const User = require("../models/User");
const Driver = require("../models/Driver");
const Ride = require("../models/Ride");

// ================= ADMIN DASHBOARD STATS =================
router.get("/stats", async (req, res) => {
  try {

    const totalUsers = await User.countDocuments();
    const totalDrivers = await Driver.countDocuments();
    const availableDrivers = await Driver.countDocuments({ status: "available" });
    const busyDrivers = await Driver.countDocuments({ status: "busy" });

    const totalRides = await Ride.countDocuments();
    const completedRides = await Ride.countDocuments({ status: "completed" });
    const ongoingRides = await Ride.countDocuments({ status: "ongoing" });
    const cancelledRides = await Ride.countDocuments({ status: "cancelled" });

    const revenueResult = await Ride.aggregate([
      { $match: { status: "completed" } },
      { $group: { _id: null, totalRevenue: { $sum: "$fare" } } }
    ]);

    const revenue = revenueResult.length ? revenueResult[0].totalRevenue : 0;

    res.json({
      totalUsers,
      totalDrivers,
      availableDrivers,
      busyDrivers,
      totalRides,
      completedRides,
      ongoingRides,
      cancelledRides,
      revenue
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ================= GET ALL DATA =================
router.get("/drivers", async (req, res) => {
  const data = await Driver.find();
  res.json(data);
});

router.get("/rides", async (req, res) => {
  const data = await Ride.find().populate("driverId");
  res.json(data);
});

router.get("/users", async (req, res) => {
  const data = await User.find();
  res.json(data);
});

module.exports = router;