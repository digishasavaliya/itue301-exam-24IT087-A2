import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const API = import.meta.env.VITE_API_URL;

export default function LoginPage() {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "" });
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  function change(e) { setForm({ ...form, [e.target.name]: e.target.value }); }

  async function submit(e) {
    e.preventDefault(); setMessage(""); setBusy(true);
    try {
      if (mode === "register") {
        const r = await fetch(`${API}/auth/register`, {
          method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form)
        });
        const d = await r.json();
        if (!r.ok) throw new Error(d.message || "Registration failed");
        setMessage("Registration successful. Please log in.");
        setMode("login");
      } else {
        const r = await fetch(`${API}/auth/login`, {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: form.email, password: form.password })
        });
        const d = await r.json();
        if (!r.ok) throw new Error(d.message || "Login failed");
        login(d);
        navigate(d.customer.role === "agent" ? "/agent" : "/my-parcels");
      }
    } catch (err) { setMessage(err.message); }
    finally { setBusy(false); }
  }

  return <main className="auth-wrap">
    <form className="card auth-card" onSubmit={submit}>
      <p className="eyebrow">COURIER BOOKING & TRACKING</p>
      <h1>{mode === "login" ? "Welcome back" : "Create account"}</h1>
      <p className="muted">Manage your deliveries with SwiftParcel.</p>
      {mode === "register" && <>
        <label>Full name<input name="name" value={form.name} onChange={change} required /></label>
        <label>Phone<input name="phone" value={form.phone} onChange={change} /></label>
      </>}
      <label>Email<input type="email" name="email" value={form.email} onChange={change} required /></label>
      <label>Password<input type="password" name="password" value={form.password} onChange={change} minLength="6" required /></label>
      {message && <p className="notice">{message}</p>}
      <button disabled={busy}>{busy ? "Please wait..." : mode === "login" ? "Login" : "Register"}</button>
      <p className="switch">{mode === "login" ? "New customer?" : "Already registered?"} <button type="button" className="link-button" onClick={() => { setMode(mode === "login" ? "register" : "login"); setMessage(""); }}>{mode === "login" ? "Create account" : "Login"}</button></p>
    </form>
  </main>;
}
