require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const requestLogger = require("./middleware/requestLogger");

const app = express();
app.use(requestLogger);
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json());

require("./listeners/notificationListener");

app.get("/", (req, res) => res.json({ success: true, message: "SwiftParcel API is running" }));
app.use("/api/v1/auth", require("./routes/authRoutes"));
app.use("/api/v1/hubs", require("./routes/hubRoutes"));
app.use("/api/v1/parcels", require("./routes/parcelRoutes"));

app.use((req, res) => res.status(404).json({ success: false, message: "Route not found" }));

app.use((err, req, res, next) => {
  console.error("API error:", err.message);
  if (err.name === "ValidationError") {
    return res.status(400).json({ success: false, message: "Validation failed", errors: Object.values(err.errors).map(e => e.message) });
  }
  if (err.code === 11000) return res.status(409).json({ success: false, message: "Duplicate value already exists" });
  if (err.name === "CastError") return res.status(400).json({ success: false, message: "Invalid ID or value" });
  res.status(err.status || 500).json({ success: false, message: err.status ? err.message : "Internal server error" });
});

const PORT = process.env.PORT || 5000;
connectDB().then(() => {
  app.listen(PORT, () => console.log(`SwiftParcel backend running at http://localhost:${PORT}`));
}).catch(err => {
  console.error("Could not start server:", err.message);
  process.exit(1);
});
