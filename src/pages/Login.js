import { useState } from "react";
import { useAuth } from "../components/AuthContext";

const S = {
  bg: {
    minHeight:"100vh", background:"#080810",
    display:"flex", alignItems:"center", justifyContent:"center",
    fontFamily:"'DM Sans',system-ui,sans-serif",
    backgroundImage:"radial-gradient(ellipse at 30% 40%, rgba(99,102,241,0.07) 0%, transparent 60%), radial-gradient(ellipse at 70% 80%, rgba(16,185,129,0.05) 0%, transparent 50%)"
  },
  card: {
    background:"#0f0f1a", border:"1px solid rgba(255,255,255,0.07)",
    borderRadius:"20px", padding:"2.5rem", width:"100%", maxWidth:"400px"
  },
  logo: {
    display:"flex", alignItems:"center", gap:"14px", marginBottom:"2.5rem"
  },
  logoIcon: {
    width:"52px", height:"52px",
    background:"linear-gradient(135deg, rgba(99,102,241,0.3), rgba(99,102,241,0.1))",
    border:"1px solid rgba(99,102,241,0.3)", borderRadius:"14px",
    display:"flex", alignItems:"center", justifyContent:"center"
  },
  title: {
    fontSize:"22px", fontWeight:"700", color:"#f1f5f9",
    fontFamily:"'Space Mono',monospace", letterSpacing:"-0.5px"
  },
  sub:   { fontSize:"12px", color:"#475569", marginTop:"3px" },
  label: {
    display:"block", fontSize:"11px", fontWeight:"500",
    color:"#64748b", textTransform:"uppercase",
    letterSpacing:"0.8px", marginBottom:"7px"
  },
  input: {
    width:"100%", background:"#080810",
    border:"1px solid rgba(255,255,255,0.08)", borderRadius:"10px",
    padding:"12px 14px", color:"#f1f5f9", fontSize:"14px",
    fontFamily:"inherit", outline:"none", transition:"border-color 0.2s"
  },
  btn: {
    width:"100%", background:"#6366f1", border:"none",
    borderRadius:"10px", padding:"13px", color:"#fff",
    fontSize:"14px", fontWeight:"600", fontFamily:"inherit",
    cursor:"pointer", marginTop:"8px", transition:"background 0.2s, transform 0.1s"
  },
  err: {
    background:"rgba(239,68,68,0.1)", border:"1px solid rgba(239,68,68,0.25)",
    borderRadius:"8px", padding:"10px 14px",
    fontSize:"13px", color:"#f87171", marginBottom:"12px"
  },
  footer: {
    marginTop:"1.5rem", paddingTop:"1.5rem",
    borderTop:"1px solid rgba(255,255,255,0.05)",
    display:"flex", alignItems:"center", gap:"8px", flexWrap:"wrap"
  },
  badge: { fontSize:"11px", fontWeight:"500", padding:"3px 10px", borderRadius:"20px" }
};

export default function Login({ error: propError }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error,    setError]    = useState(propError || "");
  const [loading,  setLoading]  = useState(false);
  const { login } = useAuth();

  async function handleSubmit(e) {
    e.preventDefault();
    setError(""); setLoading(true);
    try {
      await login(username, password);
      // App.js will automatically show correct dashboard
    } catch (err) {
      console.error("Login error:", err.code, err.message);
      if (err.code === "auth/user-not-found" || err.code === "auth/invalid-credential" || err.code === "auth/wrong-password") {
        setError("Invalid username or password");
      } else if (err.code === "auth/too-many-requests") {
        setError("Too many attempts. Please wait a few minutes.");
      } else {
        setError(err.message || "Login failed");
      }
    }
    setLoading(false);
  }

  return (
    <div style={S.bg}>
      <div style={S.card}>
        <div style={S.logo}>
          <div style={S.logoIcon}>
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#818cf8" strokeWidth="1.8">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
              <circle cx="12" cy="12" r="3"/>
              <path d="M12 5v2M12 17v2M5 12H3M21 12h-2" strokeWidth="1.5" opacity="0.5"/>
            </svg>
          </div>
          <div>
            <div style={S.title}>DrowsyGuard</div>
            <div style={S.sub}>Driver Monitoring System · VIT</div>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div style={{marginBottom:"16px"}}>
            <label style={S.label}>Username</label>
            <input
              style={S.input}
              placeholder="Enter your username"
              value={username}
              onChange={e => setUsername(e.target.value)}
              onFocus={e => e.target.style.borderColor = "rgba(99,102,241,0.5)"}
              onBlur={e  => e.target.style.borderColor = "rgba(255,255,255,0.08)"}
              required autoFocus
            />
          </div>
          <div style={{marginBottom:"20px"}}>
            <label style={S.label}>Password</label>
            <input
              style={S.input}
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              onFocus={e => e.target.style.borderColor = "rgba(99,102,241,0.5)"}
              onBlur={e  => e.target.style.borderColor = "rgba(255,255,255,0.08)"}
              required
            />
          </div>

          {error && <div style={S.err}>{error}</div>}

          <button
            type="submit" style={S.btn}
            disabled={loading}
            onMouseOver={e => !loading && (e.target.style.background = "#4f46e5")}
            onMouseOut={e  => !loading && (e.target.style.background = "#6366f1")}
          >
            {loading ? "Signing in..." : "Sign In →"}
          </button>
        </form>

        <div style={S.footer}>
          <span style={{...S.badge, background:"rgba(99,102,241,0.15)", color:"#818cf8"}}>Admin</span>
          <span style={{...S.badge, background:"rgba(16,185,129,0.12)", color:"#34d399"}}>Driver</span>
          <span style={{fontSize:"11px", color:"#374151", width:"100%", marginTop:"4px"}}>
            Driver accounts are created by administrator
          </span>
        </div>
      </div>
    </div>
  );
}
