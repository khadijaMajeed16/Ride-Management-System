const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();

const Ride = require("../models/Ride");
const Driver = require("../models/Driver");


// ======================================
// 🚖 BOOK RIDE (AUTO DRIVER ASSIGNMENT)
// ======================================
router.post("/", async (req, res) => {

  const session = await mongoose.startSession();

  try {

    let createdRide;

    await session.withTransaction(async () => {

      const { userId, pickupCoordinates, dropCity, fare, paymentMethod, paymentStatus } = req.body;

      // ===============================
      // STEP 1: FIND NEAREST DRIVER
      // ===============================
      const nearestDriver = await Driver.aggregate([
        {
          $geoNear: {
            near: {
              type: "Point",
              coordinates: pickupCoordinates   // [longitude, latitude]
            },
            distanceField: "distance",
            spherical: true,
            query: { status: "available" }
          }
        },
        { $limit: 1 }
      ]);

      if (!nearestDriver.length) {
        throw new Error("No available drivers nearby");
      }

      const driver = nearestDriver[0];

      // ===============================
      // STEP 2: CREATE RIDE
      // ===============================
      const ride = await Ride.create([{
        userId,
        driverId: driver._id,
        pickupCity: "Auto-detected",
        dropCity,
        fare,
        status: "ongoing",
        paymentMethod: paymentMethod || "cash",
        paymentStatus: paymentStatus || "unpaid"
      }], { session });

      createdRide = ride[0];

      // ===============================
      // STEP 3: UPDATE DRIVER STATUS
      // ===============================
      await Driver.updateOne(
        { _id: driver._id },
        { $set: { status: "busy" } },
        { session }
      );

    });

    res.json({
      success: true,
      message: "Ride booked successfully with nearest driver",
      ride: createdRide
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      error: err.message
    });

  } finally {
    session.endSession();
  }
});


// ======================================
// 📦 GET ALL RIDES
// ======================================
router.get("/", async (req, res) => {
  try {
    const rides = await Ride.find();
    res.json(rides);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// ======================================
// 🚀 COMPLETE RIDE (TRANSACTION)
// ======================================
router.post("/complete", async (req, res) => {

  const session = await mongoose.startSession();

  try {

    await session.withTransaction(async () => {

      const { rideId, driverId } = req.body;

      // 1. complete ride
      await Ride.updateOne(
        { _id: rideId },
        { $set: { status: "completed" } },
        { session }
      );

      // 2. free driver
      await Driver.updateOne(
        { _id: driverId },
        { $set: { status: "available" } },
        { session }
      );

    });

    res.json({ success: true, message: "Ride completed" });

  } catch (err) {
    res.status(500).json({ success: false, error: err.message });

  } finally {
    session.endSession();
  }
});


// ======================================
// ❌ CANCEL RIDE (TRANSACTION)
// ======================================
router.post("/cancel", async (req, res) => {

  const session = await mongoose.startSession();

  try {

    await session.withTransaction(async () => {

      const { rideId, driverId } = req.body;

      // 1. cancel ride
      await Ride.updateOne(
        { _id: rideId },
        { $set: { status: "cancelled", fare: 0 } },
        { session }
      );

      // 2. free driver
      await Driver.updateOne(
        { _id: driverId },
        { $set: { status: "available" } },
        { session }
      );

    });

    res.json({ success: true, message: "Ride cancelled" });

  } catch (err) {
    res.status(500).json({ success: false, error: err.message });

  } finally {
    session.endSession();
  }
});

module.exports = router;
// GET ALL RIDES (with driver info)
router.get("/all", async (req, res) => {
  try {
    const rides = await Ride.find().populate("driverId");
    res.json(rides);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});