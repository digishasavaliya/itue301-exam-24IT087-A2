const router = require("express").Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Customer = require("../models/Customer");

router.post("/register", async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;
    if (!name || !email || !password) return res.status(400).json({ success: false, message: "Name, email and password are required" });
    if (String(password).length < 6) return res.status(400).json({ success: false, message: "Password must be at least 6 characters" });
    const existing = await Customer.findOne({ email: String(email).toLowerCase() });
    if (existing) return res.status(409).json({ success: false, message: "Email already registered" });
    const hashed = await bcrypt.hash(password, 10);
    const customer = await Customer.create({ name, email, password: hashed, phone, role: "customer" });
    res.status(201).json({ success: true, message: "Registration successful", customer: { id: customer._id, name: customer.name, email: customer.email, role: customer.role } });
  } catch (err) { next(err); }
});

router.post("/login", async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const customer = await Customer.findOne({ email: String(email || "").toLowerCase() }).select("+password");
    if (!customer || !(await bcrypt.compare(password || "", customer.password))) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }
    const token = jwt.sign({ id: customer._id.toString(), role: customer.role }, process.env.JWT_SECRET, { expiresIn: "1h" });
    res.json({
      success: true, token,
      customer: { id: customer._id, name: customer.name, email: customer.email, role: customer.role }
    });
  } catch (err) { next(err); }
});

module.exports = router;
