const parcelEvents = require("../events/parcelEvents");

parcelEvents.on("parcel-booked", async (data) => {
  try {
    console.log("[NOTIFY] start", new Date().toISOString(), data.trackingId);
    await new Promise(resolve => setTimeout(resolve, 2000));
    console.log("[NOTIFY] done", new Date().toISOString(), `SMS simulated for ${data.email}`);
  } catch (error) {
    console.error("[NOTIFY] error:", error.message);
  }
});
