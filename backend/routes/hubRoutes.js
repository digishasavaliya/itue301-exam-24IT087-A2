const router = require("express").Router();
const NodeCache = require("node-cache");
const mongoose = require("mongoose");
const Hub = require("../models/Hub");
const authGuard = require("../middleware/authGuard");
const authorize = require("../middleware/authorize");

const cache = new NodeCache({ stdTTL: 60 });

router.get("/", async (req, res, next) => {
  try {
    const cached = cache.get("hubs:all");
    if (cached) {
      res.set("X-Cache", "HIT");
      return res.json({ success: true, hubs: cached });
    }
    const hubs = await Hub.find().sort({ city: 1 });
    cache.set("hubs:all", hubs);
    res.set("X-Cache", "MISS");
    res.json({ success: true, hubs });
  } catch (err) { next(err); }
});

router.patch("/:id", authGuard, authorize("agent"), async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: "Invalid hub ID" });
    const hub = await Hub.findById(req.params.id);
    if (!hub) return res.status(404).json({ success: false, message: "Hub not found" });
    hub.isOperational = !hub.isOperational;
    await hub.save();
    cache.del("hubs:all");
    res.json({ success: true, message: "Hub operational status toggled", hub });
  } catch (err) { next(err); }
});

module.exports = router;
