import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function NavBar() {
  const { customer, token, role, logout } = useAuth();
  const navigate = useNavigate();
  if (!token) return null;
  function handleLogout() { logout(); navigate("/"); }
  return <nav className="nav">
    <Link className="brand" to="/my-parcels">SwiftParcel</Link>
    <div className="navlinks">
      <Link to="/book">Book Parcel</Link>
      <Link to="/my-parcels">My Parcels</Link>
      {role === "agent" && <Link to="/agent">Agent Panel</Link>}
      <span className="muted">{customer?.name}</span>
      <button className="small secondary" onClick={handleLogout}>Logout</button>
    </div>
  </nav>;
}
