module.exports = function validateParcel(req, res, next) {
  const { destinationCity, weightKg, serviceType, originHubId } = req.body;
  if (!originHubId || typeof destinationCity !== "string" || !destinationCity.trim()) {
    return res.status(400).json({ success: false, message: "Origin hub and destination city are required" });
  }
  if (weightKg === undefined || weightKg === null || !Number.isFinite(Number(weightKg))) {
    return res.status(400).json({ success: false, message: "weightKg must be a number" });
  }
  if (!["standard", "express"].includes(serviceType || "standard")) {
    return res.status(400).json({ success: false, message: "Invalid serviceType" });
  }
  if (Number(weightKg) < 0.1 || Number(weightKg) > 30) {
    return res.status(400).json({ success: false, message: "Weight must be between 0.1 and 30 kg" });
  }
  next();
};
