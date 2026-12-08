require("dotenv").config();
const mongoose = require("mongoose");
const Hub = require("./models/Hub");

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    await Hub.deleteMany({});
    await Hub.insertMany([
      { name: "Ahmedabad Central Hub", city: "Ahmedabad", pincode: "380001", isOperational: true },
      { name: "Surat Distribution Hub", city: "Surat", pincode: "395003", isOperational: true },
      { name: "Vadodara Regional Hub", city: "Vadodara", pincode: "390001", isOperational: false }
    ]);
    console.log("Seeded 3 hubs successfully");
  } catch (err) {
    console.error("Seed failed:", err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}
seed();
