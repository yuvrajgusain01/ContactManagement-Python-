import { useState } from "react";
import { ArrowRight, BookUser, Check, ShieldCheck, Users, Zap } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function AuthPage() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  function update(e) {
    setForm((old) => ({ ...old, [e.target.name]: e.target.value }));
  }

  async function submit(e) {
    e.preventDefault();
    setError("");
    setNotice("");
    setBusy(true);
    try {
      if (mode === "register") {
        await register(form.username.trim(), form.email.trim(), form.password);
        setNotice("Account created. You can now sign in.");
        setMode("login");
        setForm((old) => ({ ...old, password: "" }));
      } else {
        await login(form.email.trim(), form.password);
      }
    } catch (err) {
      const detail = err.response?.data?.detail;
      setError(Array.isArray(detail) ? detail.map((x) => x.msg).join(", ") : (detail || "Something went wrong. Check the API and try again."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="auth-shell">
      <section className="auth-visual">
        <div className="brand brand-light"><span className="brand-icon"><BookUser size={20}/></span> contactly</div>
        <div className="visual-copy">
          <span className="eyebrow">YOUR PEOPLE, IN ONE PLACE</span>
          <h1>Make every<br/>connection <em>count.</em></h1>
          <p>A calmer, clearer way to keep the people who matter close at hand.</p>
          <div className="visual-points">
            <div><span><Check size={15}/></span> Your contacts, always organized</div>
            <div><span><ShieldCheck size={15}/></span> Private access with secure sign-in</div>
            <div><span><Zap size={15}/></span> Fast search and simple updates</div>
          </div>
        </div>
        <div className="visual-footer">A little more organized. A lot more connected.</div>
        <div className="orb orb-one"/><div className="orb orb-two"/>
      </section>

      <section className="auth-panel">
        <div className="auth-card">
          <div className="mobile-brand brand"><span className="brand-icon"><BookUser size={20}/></span> contactly</div>
          <div className="auth-heading">
            <span className="eyebrow">{mode === "login" ? "WELCOME BACK" : "GET STARTED"}</span>
            <h2>{mode === "login" ? "Sign in to your space" : "Create your account"}</h2>
            <p>{mode === "login" ? "Your contacts are just a moment away." : "Set up your personal contact space in seconds."}</p>
          </div>
          <div className="auth-tabs">
            <button className={mode === "login" ? "active" : ""} onClick={() => {setMode("login");setError("");setNotice("");}}>Sign in</button>
            <button className={mode === "register" ? "active" : ""} onClick={() => {setMode("register");setError("");setNotice("");}}>Create account</button>
          </div>
          <form onSubmit={submit} className="auth-form">
            {mode === "register" && <label>Your name<input name="username" value={form.username} onChange={update} placeholder="e.g. Yuvraj" minLength="3" maxLength="20" required /></label>}
            <label>Email address<input type="email" name="email" value={form.email} onChange={update} placeholder="you@example.com" required /></label>
            <label>Password<input type="password" name="password" value={form.password} onChange={update} placeholder={mode === "register" ? "At least 8 characters" : "Enter your password"} minLength={mode === "register" ? 8 : 1} maxLength="20" required /></label>
            {error && <div className="alert error">{error}</div>}
            {notice && <div className="alert success">{notice}</div>}
            <button className="primary-btn full-btn" disabled={busy}>{busy ? "Please wait..." : mode === "login" ? "Sign in" : "Create account"} <ArrowRight size={17}/></button>
          </form>
          <p className="auth-terms">By continuing, you agree to keep your account credentials private.</p>
        </div>
        <div className="auth-bottom"><Users size={15}/> Made for keeping good connections close.</div>
      </section>
    </main>
  );
}