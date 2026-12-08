import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const API = import.meta.env.VITE_API_URL;

export default function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [hubs, setHubs] = useState([]);
  const [form, setForm] = useState({ originHubId: "", destinationCity: "", weightKg: "", serviceType: "standard" });
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const estimate = form.weightKg && Number(form.weightKg) >= 0.1
    ? Math.round((50 + 20 * Number(form.weightKg)) * (form.serviceType === "express" ? 1.5 : 1)) : 0;

  useEffect(() => {
    fetch(`${API}/hubs`).then(r => r.json()).then(d => setHubs(d.hubs || [])).catch(() => setMessage("Unable to load hubs"));
  }, []);

  async function submit(e) {
    e.preventDefault(); setLoading(true); setMessage("");
    try {
      const response = await fetch(`${API}/parcels`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(form)
      });
      const data = await response.json();
      if (response.status === 401) { logout(); navigate("/"); return; }
      if (!response.ok) throw new Error(data.message || "Booking failed");
      setMessage(`Parcel booked! Tracking ID: ${data.parcel.trackingId}`);
      setForm({ originHubId: "", destinationCity: "", weightKg: "", serviceType: "standard" });
    } catch (err) { setMessage(err.message); }
    finally { setLoading(false); }
  }

  return <main className="page narrow">
    <h1>Book a parcel</h1>
    <p className="muted">Choose an operational hub and enter your parcel details.</p>
    <form className="card form-card" onSubmit={submit}>
      <label>Origin hub<select required value={form.originHubId} onChange={e => setForm({ ...form, originHubId: e.target.value })}>
        <option value="">Select hub</option>
        {hubs.map(h => <option key={h._id} value={h._id} disabled={!h.isOperational}>{h.name} ({h.city}) {!h.isOperational ? "- Not operational" : ""}</option>)}
      </select></label>
      <label>Destination city<input required value={form.destinationCity} onChange={e => setForm({ ...form, destinationCity: e.target.value })} /></label>
      <label>Weight (kg)<input type="number" min="0.1" max="30" step="0.1" required value={form.weightKg} onChange={e => setForm({ ...form, weightKg: e.target.value })} /></label>
      <label>Service type<select value={form.serviceType} onChange={e => setForm({ ...form, serviceType: e.target.value })}>
        <option value="standard">Standard</option><option value="express">Express</option>
      </select></label>
      <div className="estimate">Estimated charge: ₹{estimate}</div>
      {message && <p className="notice">{message}</p>}
      <button disabled={loading}>{loading ? "Booking..." : "Book parcel"}</button>
    </form>
  </main>;
}
