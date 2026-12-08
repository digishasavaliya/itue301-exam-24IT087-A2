import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import ParcelCard from "../components/ParcelCard";
import { useAuth } from "../context/AuthContext";

const API = import.meta.env.VITE_API_URL;

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");

  const loadParcels = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const response = await fetch(`${API}/parcels/my`, { headers: { Authorization: `Bearer ${token}` } });
      const data = await response.json();
      if (response.status === 401) { logout(); navigate("/"); return; }
      if (!response.ok) throw new Error(data.message || "Request failed");
      setParcels(data.parcels || []);
    } catch {
      setError("Unable to load your parcels. Please try again.");
    } finally { setLoading(false); }
  }, [token, logout, navigate]);

  useEffect(() => { loadParcels(); }, [loadParcels]);

  async function cancelParcel(trackingId) {
    const parcel = parcels.find(p => p.trackingId === trackingId);
    if (!parcel) return;
    try {
      const response = await fetch(`${API}/parcels/${parcel._id}/cancel`, {
        method: "PATCH", headers: { Authorization: `Bearer ${token}` }
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Cancel failed");
      setParcels(old => old.map(p => p._id === data.parcel._id ? { ...p, ...data.parcel } : p));
    } catch (err) { alert(err.message); }
  }

  const visibleParcels = useMemo(
    () => filter === "all" ? parcels : parcels.filter(p => p.status === filter),
    [parcels, filter]
  );

  return <main className="page">
    <div className="row between wrap"><div><h1>My parcels</h1><p className="muted">Track all your courier bookings.</p></div>
      <button className="secondary" onClick={() => navigate("/book")}>+ Book parcel</button>
    </div>
    <div className="filter-row"><label>Filter by status <select value={filter} onChange={e => setFilter(e.target.value)}>
      <option value="all">All</option>
      {["booked", "in-transit", "out-for-delivery", "delivered", "cancelled"].map(s => <option key={s}>{s}</option>)}
    </select></label></div>
    {loading && <p>Loading your parcels...</p>}
    {error && <p className="notice">{error} <button className="small secondary" onClick={loadParcels}>Retry</button></p>}
    {!loading && !error && visibleParcels.length === 0 && <div className="card empty">No parcels found for this filter.</div>}
    <div className="parcel-grid">
      {visibleParcels.map(p => <ParcelCard key={p._id} trackingId={p.trackingId} destinationCity={p.destinationCity}
        weightKg={p.weightKg} serviceType={p.serviceType} status={p.status} charge={p.charge} onCancel={cancelParcel} />)}
    </div>
  </main>;
}
