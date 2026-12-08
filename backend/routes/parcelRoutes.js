const router = require("express").Router();
const mongoose = require("mongoose");
const Customer = require("../models/Customer");
const Hub = require("../models/Hub");
const Parcel = require("../models/Parcel");
const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");
const validateParcel = require("../middleware/validateParcel");
const parcelEvents = require("../events/parcelEvents");

router.use(authGuard);

router.post("/", authorize("customer"), validateParcel, async (req, res, next) => {
  try {
    const hub = await Hub.findById(req.body.originHubId);
    if (!hub || !hub.isOperational) return res.status(400).json({ success: false, message: "Origin hub does not exist or is not operational" });

    const weightKg = Number(req.body.weightKg);
    const serviceType = req.body.serviceType || "standard";
    const charge = Math.round((50 + 20 * weightKg) * (serviceType === "express" ? 1.5 : 1));
    const trackingId = `SP${Date.now()}${Math.floor(1000 + Math.random() * 9000)}`;

    const parcel = await Parcel.create({
      trackingId, customerId: req.user.id, originHubId: hub._id,
      destinationCity: req.body.destinationCity.trim(), weightKg, serviceType, charge
    });

    const customer = await Customer.findById(req.user.id).select("email");
    res.status(201).json({ success: true, message: "Parcel booked successfully", parcel });
    setImmediate(() => parcelEvents.emit("parcel-booked", {
      trackingId: parcel.trackingId, destinationCity: parcel.destinationCity,
      email: customer ? customer.email : "unknown"
    }));
  } catch (err) { next(err); }
});

router.get("/my", authorize("customer"), async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .populate("originHubId", "name city").sort({ createdAt: -1 });
    res.json({ success: true, parcels });
  } catch (err) { next(err); }
});

router.patch("/:id/cancel", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid parcel ID" });
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) return res.status(404).json({ success: false, message: "Parcel not found" });
    if (parcel.customerId.toString() !== req.user.id) return res.status(403).json({ success: false, message: "You cannot cancel another customer's parcel" });
    if (parcel.status !== "booked") return res.status(400).json({ success: false, message: "Only booked parcels can be cancelled" });
    parcel.status = "cancelled";
    await parcel.save();
    res.json({ success: true, message: "Parcel cancelled", parcel });
  } catch (err) { next(err); }
});

router.patch("/:id/status", authorize("agent"), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid parcel ID" });
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) return res.status(404).json({ success: false, message: "Parcel not found" });
    const flow = ["booked", "in-transit", "out-for-delivery", "delivered"];
    const currentIndex = flow.indexOf(parcel.status);
    const requestedIndex = flow.indexOf(req.body.status);
    if (currentIndex < 0 || requestedIndex !== currentIndex + 1) {
      return res.status(400).json({ success: false, message: "Status must move forward exactly one step" });
    }
    parcel.status = req.body.status;
    await parcel.save();
    res.json({ success: true, message: "Parcel status updated", parcel });
  } catch (err) { next(err); }
});

router.get("/agent/parcels", authorize("agent"), async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ status: { $nin: ["delivered", "cancelled"] } })
      .populate("originHubId", "name city").sort({ createdAt: -1 });
    res.json({ success: true, parcels });
  } catch (err) { next(err); }
});

module.exports = router;
