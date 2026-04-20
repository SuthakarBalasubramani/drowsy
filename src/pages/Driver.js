import { useEffect, useState } from "react";
import { useAuth } from "../components/AuthContext";
import { db } from "../firebase/config";
import { doc, onSnapshot, collection, query, where, orderBy, limit } from "firebase/firestore";

const C = {
  bg:    "#080810",
  card:  "#0f0f1a",
  border:"1px solid rgba(255,255,255,0.07)",
  text:  "#f1f5f9",
  muted: "#475569",
};

function timeAgo(ts) {
  if (!ts) return "—";
  const d = ts.toDate ? ts.toDate() : new Date(ts);
  const s = Math.floor((Date.now()-d)/1000);
  if (s<60) return `${s}s ago`;
  if (s<3600) return `${Math.floor(s/60)}m ago`;
  return d.toLocaleTimeString();
}

export default function Driver() {
  const { userData, logout } = useAuth();
  const [status, setStatus] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const driverId = userData?.driver_id;

  useEffect(() => {
    if (!driverId) return;
    return onSnapshot(doc(db,"driver_status",driverId), snap => {
      if (snap.exists()) setStatus(snap.data());
    });
  }, [driverId]);

  useEffect(() => {
    if (!driverId) return;
    const q = query(
      collection(db,"alerts"),
      where("driver_id","==",driverId),
      orderBy("timestamp","desc"),
      limit(10)
    );
    return onSnapshot(q, snap =>
      setAlerts(snap.docs.map(d=>({id:d.id,...d.data()}))));
  }, [driverId]);

  const isDrowsy  = status?.status === "DROWSY!";
  const isOnline  = status?.status === "ALERT";
  const statusCol = isDrowsy?"#ef4444":isOnline?"#10b981":"#6b7280";

  return (
    <div style={{minHeight:"100vh",background:C.bg,fontFamily:"'DM Sans',system-ui,sans-serif",color:C.text}}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=Space+Mono:wght@700&display=swap');@keyframes spin{to{transform:rotate(360deg)}}@keyframes pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:0.5;transform:scale(0.9)}}`}</style>

      {/* Header */}
      <header style={{
        display:"flex",alignItems:"center",justifyContent:"space-between",
        padding:"1rem 2rem",background:"#0a0a14",
        borderBottom:C.border,position:"sticky",top:0,zIndex:10
      }}>
        <div style={{display:"flex",alignItems:"center",gap:"12px"}}>
          <div style={{
            width:"38px",height:"38px",
            background:"rgba(16,185,129,0.15)",
            borderRadius:"10px",display:"flex",
            alignItems:"center",justifyContent:"center",
            fontFamily:"monospace",fontSize:"11px",
            fontWeight:"700",color:"#34d399"
          }}>DG</div>
          <div>
            <div style={{fontSize:"14px",fontWeight:"500",color:C.text}}>{userData?.name||"Driver"}</div>
            <div style={{fontSize:"11px",color:C.muted,fontFamily:"monospace"}}>{driverId} · {userData?.vehicle_id}</div>
          </div>
        </div>
        <button onClick={logout} style={{
          background:"transparent",border:C.border,
          borderRadius:"8px",padding:"7px 14px",
          color:C.muted,fontSize:"12px",fontFamily:"inherit",cursor:"pointer"
        }}>Sign Out</button>
      </header>

      <div style={{maxWidth:"760px",margin:"0 auto",padding:"2rem",display:"flex",flexDirection:"column",gap:"16px"}}>

        {/* Main Status Card */}
        <div style={{
          background:C.card,
          border: isDrowsy?"1px solid rgba(239,68,68,0.4)":isOnline?"1px solid rgba(16,185,129,0.2)":C.border,
          borderRadius:"16px",padding:"1.75rem",
          display:"flex",alignItems:"center",gap:"20px",
          position:"relative",overflow:"hidden"
        }}>
          {/* Background glow */}
          <div style={{
            position:"absolute",top:0,left:0,right:0,bottom:0,
            background: isDrowsy
              ? "radial-gradient(ellipse at 80% 50%, rgba(239,68,68,0.06) 0%, transparent 70%)"
              : isOnline
              ? "radial-gradient(ellipse at 80% 50%, rgba(16,185,129,0.05) 0%, transparent 70%)"
              : "none",
            pointerEvents:"none"
          }}/>

          <div style={{
            width:"64px",height:"64px",
            background: isDrowsy?"rgba(239,68,68,0.12)":isOnline?"rgba(16,185,129,0.12)":"rgba(107,114,128,0.12)",
            borderRadius:"16px",display:"flex",
            alignItems:"center",justifyContent:"center",flexShrink:0
          }}>
            {isDrowsy ? (
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="1.8">
                <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
              </svg>
            ) : (
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke={isOnline?"#34d399":"#6b7280"} strokeWidth="1.8">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
                <circle cx="12" cy="12" r="3"/>
              </svg>
            )}
          </div>

          <div style={{flex:1}}>
            <div style={{fontSize:"12px",color:C.muted,textTransform:"uppercase",letterSpacing:"0.8px",marginBottom:"6px"}}>Current Status</div>
            <div style={{fontSize:"32px",fontWeight:"700",fontFamily:"monospace",color:statusCol,lineHeight:1}}>
              {status?.status||"OFFLINE"}
            </div>
            {status?.reason && (
              <div style={{fontSize:"13px",color:"#f87171",marginTop:"6px"}}>{status.reason}</div>
            )}
          </div>

          {isDrowsy && (
            <div style={{
              width:"14px",height:"14px",background:"#ef4444",
              borderRadius:"50%",animation:"pulse 1.5s ease-in-out infinite",
              flexShrink:0
            }}/>
          )}
        </div>

        {/* Metrics Grid */}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"12px"}}>
          {/* EAR */}
          <div style={{background:C.card,border:C.border,borderRadius:"14px",padding:"1.25rem"}}>
            <div style={{fontSize:"11px",color:C.muted,textTransform:"uppercase",letterSpacing:"0.8px",marginBottom:"10px"}}>Eye Aspect Ratio</div>
            <div style={{
              fontSize:"36px",fontWeight:"700",fontFamily:"monospace",
              color:status?.ear<0.21?"#ef4444":"#10b981",marginBottom:"4px"
            }}>{status?.ear?.toFixed(3)||"—"}</div>
            <div style={{fontSize:"11px",color:C.muted,marginBottom:"12px"}}>threshold &lt; 0.21 = eyes closed</div>
            <div style={{height:"4px",background:"rgba(255,255,255,0.05)",borderRadius:"2px",overflow:"hidden"}}>
              <div style={{
                width:`${Math.min((status?.ear||0)/0.35*100,100)}%`,
                height:"100%",borderRadius:"2px",
                background:status?.ear<0.21?"#ef4444":"#10b981",
                transition:"width 0.5s,background 0.3s"
              }}/>
            </div>
          </div>

          {/* LIP */}
          <div style={{background:C.card,border:C.border,borderRadius:"14px",padding:"1.25rem"}}>
            <div style={{fontSize:"11px",color:C.muted,textTransform:"uppercase",letterSpacing:"0.8px",marginBottom:"10px"}}>Lip Distance</div>
            <div style={{
              fontSize:"36px",fontWeight:"700",fontFamily:"monospace",
              color:status?.lip>20?"#f59e0b":"#10b981",marginBottom:"4px"
            }}>
              {status?.lip?.toFixed(1)||"—"}
              <span style={{fontSize:"16px",color:C.muted,fontWeight:"400"}}> px</span>
            </div>
            <div style={{fontSize:"11px",color:C.muted,marginBottom:"12px"}}>threshold &gt; 20px = yawning</div>
            <div style={{height:"4px",background:"rgba(255,255,255,0.05)",borderRadius:"2px",overflow:"hidden"}}>
              <div style={{
                width:`${Math.min((status?.lip||0)/40*100,100)}%`,
                height:"100%",borderRadius:"2px",
                background:status?.lip>20?"#f59e0b":"#10b981",
                transition:"width 0.5s,background 0.3s"
              }}/>
            </div>
          </div>

          {/* Total Alerts */}
          <div style={{background:C.card,border:C.border,borderRadius:"14px",padding:"1.25rem"}}>
            <div style={{fontSize:"11px",color:C.muted,textTransform:"uppercase",letterSpacing:"0.8px",marginBottom:"10px"}}>Total Alerts</div>
            <div style={{fontSize:"36px",fontWeight:"700",fontFamily:"monospace",color:"#f59e0b"}}>{alerts.length}</div>
            <div style={{fontSize:"11px",color:C.muted,marginTop:"4px"}}>in this session</div>
          </div>

          {/* Last Update */}
          <div style={{background:C.card,border:C.border,borderRadius:"14px",padding:"1.25rem"}}>
            <div style={{fontSize:"11px",color:C.muted,textTransform:"uppercase",letterSpacing:"0.8px",marginBottom:"10px"}}>Last Updated</div>
            <div style={{fontSize:"22px",fontWeight:"600",fontFamily:"monospace",color:C.text}}>{timeAgo(status?.timestamp)}</div>
            <div style={{fontSize:"11px",color:C.muted,marginTop:"4px"}}>from detection system</div>
          </div>
        </div>

        {/* How to start */}
        <div style={{background:C.card,border:C.border,borderRadius:"14px",padding:"1.25rem"}}>
          <div style={{fontSize:"13px",fontWeight:"500",color:"#94a3b8",marginBottom:"10px"}}>How to start detection</div>
          {[
            ["1","Open terminal in your project folder"],
            ["2","Activate virtual environment: drowsy\\Scripts\\activate"],
            ["3","Run: python app.py"],
            ["4","Your status updates here automatically"]
          ].map(([n,t])=>(
            <div key={n} style={{display:"flex",alignItems:"center",gap:"12px",padding:"8px 0",borderBottom:"1px solid rgba(255,255,255,0.03)"}}>
              <div style={{
                width:"22px",height:"22px",background:"rgba(99,102,241,0.15)",
                borderRadius:"50%",display:"flex",alignItems:"center",
                justifyContent:"center",fontSize:"11px",fontWeight:"600",
                color:"#818cf8",flexShrink:0
              }}>{n}</div>
              <span style={{fontSize:"13px",color:C.muted}}>{t}</span>
            </div>
          ))}
        </div>

        {/* Alert History */}
        {alerts.length>0 && (
          <div style={{background:C.card,border:C.border,borderRadius:"14px",padding:"1.25rem"}}>
            <div style={{fontSize:"13px",fontWeight:"500",color:"#94a3b8",marginBottom:"12px"}}>Recent Alerts</div>
            {alerts.map(a=>(
              <div key={a.id} style={{
                display:"flex",alignItems:"center",gap:"12px",
                padding:"10px 0",
                borderBottom:"1px solid rgba(255,255,255,0.03)"
              }}>
                <div style={{
                  width:"8px",height:"8px",borderRadius:"50%",flexShrink:0,
                  background:a.reason?.includes("Yawn")?"#f59e0b":"#ef4444"
                }}/>
                <div style={{flex:1}}>
                  <div style={{fontSize:"13px",fontWeight:"500",color:C.text}}>{a.reason}</div>
                  <div style={{fontSize:"11px",color:C.muted,marginTop:"2px"}}>EAR:{a.ear?.toFixed(3)} · Lip:{a.lip?.toFixed(1)}px</div>
                </div>
                <span style={{fontSize:"11px",color:C.muted,whiteSpace:"nowrap"}}>{timeAgo(a.timestamp)}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
