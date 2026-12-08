const colors = {
  booked: "blue", "in-transit": "orange", "out-for-delivery": "purple",
  delivered: "green", cancelled: "gray"
};

export default function ParcelCard({ trackingId, destinationCity, weightKg, serviceType, status, charge, onCancel }) {
  return <article className="parcel card">
    <div className="row between">
      <strong>{trackingId}</strong>
      <span className={`badge ${colors[status] || "gray"}`}>{status}</span>
    </div>
    <h3>{destinationCity}</h3>
    <p>Weight: {weightKg} kg</p>
    <p>Service: {serviceType} {serviceType === "express" && <span className="express">EXPRESS</span>}</p>
    <p className="price">₹{charge}</p>
    {status === "booked" && <button className="danger small" onClick={() => onCancel?.(trackingId)}>Cancel parcel</button>}
  </article>;
}
