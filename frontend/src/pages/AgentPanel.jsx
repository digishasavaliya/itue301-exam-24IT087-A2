import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";

const API = import.meta.env.VITE_API_URL;

export default function AgentPanel() {
  const { token } = useAuth();
  const [parcels, setParcels] = useState([]);
  const [hubs, setHubs] = useState([]);
  const [message, setMessage] = useState("");

  async function load() {
    const [h, p] = await Promise.all([
      fetch(`${API}/hubs`).then(r => r.json()),
      fetch(`${API}/parcels/agent/parcels`, { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json())
    ]);
    setHubs(h.hubs || []); setParcels(p.parcels || []);
  }

  useEffect(() => { load().catch(() => setMessage("Unable to load agent data")); }, []);

  async function updateStatus(parcel) {
    const flow = ["booked", "in-transit", "out-for-delivery", "delivered"];
    const next = flow[flow.indexOf(parcel.status) + 1];
    if (!next) return;
    const r = await fetch(`${API}/parcels/${parcel._id}/status`, {
      method: "PATCH", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ status: next })
    });
    const d = await r.json();
    if (!r.ok) return setMessage(d.message);
    setParcels(old => old.map(p => p._id === parcel._id ? d.parcel : p));
  }

  async function toggleHub(id) {
    const r = await fetch(`${API}/hubs/${id}`, { method: "PATCH", headers: { Authorization: `Bearer ${token}` } });
    const d = await r.json();
    if (!r.ok) return setMessage(d.message);
    setHubs(old => old.map(h => h._id === id ? d.hub : h));
  }

  return <main className="page">
    <h1>Agent panel</h1>
    <p className="muted">Manage parcel movement and hub operations.</p>
    {message && <p className="notice">{message}</p>}
    <h2>Parcel status updates</h2>
    {parcels.length === 0 && <p>No parcels available for processing.</p>}
    <div className="parcel-grid">{parcels.map(p => <article className="card" key={p._id}>
      <strong>{p.trackingId}</strong><p>{p.destinationCity}</p><p>Status: {p.status}</p>
      {p.status !== "delivered" && p.status !== "cancelled" && <button className="small" onClick={() => updateStatus(p)}>Move to next status</button>}
    </article>)}</div>
    <h2>Hub operations</h2>
    <div className="parcel-grid">{hubs.map(h => <article className="card" key={h._id}>
      <strong>{h.name}</strong><p>{h.city} · {h.pincode}</p><p>{h.isOperational ? "Operational" : "Not operational"}</p>
      <button className="small secondary" onClick={() => toggleHub(h._id)}>Toggle operation</button>
    </article>)}</div>
  </main>;
}
