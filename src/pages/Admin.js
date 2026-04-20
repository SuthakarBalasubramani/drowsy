import { useState, useEffect } from "react";
import { useAuth } from "../components/AuthContext";
import { db } from "../firebase/config";
import {
  collection, onSnapshot,
  query, orderBy, limit
} from "firebase/firestore";

const C = {
  bg:     "#080810",
  card:   "#0f0f1a",
  border: "1px solid rgba(255,255,255,0.07)",
  text:   "#f1f5f9",
  muted:  "#475569",
  dim:    "#1e1e2e",
};

function Sidebar({ tab, setTab, driverCount, alertCount, onLogout }) {
  const items = [
    { id:"dashboard", label:"Live Monitor",    icon:"M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z" },
    { id:"alerts",    label:"Alert History",   icon:"M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 0 1-3.46 0" },
    { id:"manage",    label:"Manage Drivers",  icon:"M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 7a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" },
  ];
  return (
    <aside style={{
      width:"220px", flexShrink:0,
      background:"#0a0a14", borderRight:C.border,
      display:"flex", flexDirection:"column",
      padding:"1.5rem 1rem", position:"sticky",
      top:0, height:"100vh", overflowY:"auto"
    }}>
      <div style={{display:"flex",alignItems:"center",gap:"10px",marginBottom:"2rem",padding:"0 4px"}}>
        <div style={{
          width:"36px",height:"36px",
          background:"rgba(99,102,241,0.2)",
          borderRadius:"10px",display:"flex",
          alignItems:"center",justifyContent:"center",
          fontFamily:"monospace",fontSize:"11px",
          fontWeight:"700",color:"#818cf8"
        }}>DG</div>
        <div>
          <div style={{fontFamily:"monospace",fontSize:"13px",fontWeight:"700",color:C.text}}>DrowsyGuard</div>
          <div style={{fontSize:"10px",color:C.muted}}>Admin Panel</div>
        </div>
      </div>

      <nav style={{flex:1,display:"flex",flexDirection:"column",gap:"4px"}}>
        {items.map(item => (
          <button key={item.id} onClick={() => setTab(item.id)} style={{
            display:"flex",alignItems:"center",gap:"10px",
            padding:"10px 12px",borderRadius:"8px",border:"none",
            background: tab===item.id ? "rgba(99,102,241,0.15)" : "transparent",
            color: tab===item.id ? "#818cf8" : C.muted,
            fontSize:"13px",fontFamily:"inherit",cursor:"pointer",
            textAlign:"left",transition:"all 0.15s"
          }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d={item.icon}/>
            </svg>
            {item.label}
            {item.id==="alerts" && alertCount>0 && (
              <span style={{
                marginLeft:"auto",background:"rgba(239,68,68,0.2)",
                color:"#f87171",fontSize:"10px",padding:"1px 7px",
                borderRadius:"20px"
              }}>{alertCount}</span>
            )}
          </button>
        ))}
      </nav>

      <div style={{borderTop:C.border,paddingTop:"1rem",marginTop:"1rem"}}>
        <div style={{display:"flex",alignItems:"center",gap:"10px",marginBottom:"12px",padding:"4px"}}>
          <div style={{
            width:"32px",height:"32px",background:"rgba(99,102,241,0.2)",
            borderRadius:"50%",display:"flex",alignItems:"center",
            justifyContent:"center",fontSize:"13px",fontWeight:"600",color:"#818cf8"
          }}>A</div>
          <div>
            <div style={{fontSize:"13px",fontWeight:"500",color:C.text}}>Administrator</div>
            <div style={{fontSize:"10px",color:C.muted}}>{driverCount} driver{driverCount!==1?"s":""} managed</div>
          </div>
        </div>
        <button onClick={onLogout} style={{
          width:"100%",padding:"9px",background:"transparent",
          border:C.border,borderRadius:"8px",color:C.muted,
          fontSize:"12px",fontFamily:"inherit",cursor:"pointer",transition:"all 0.15s"
        }}
          onMouseOver={e=>{e.currentTarget.style.color="#f87171";e.currentTarget.style.borderColor="rgba(239,68,68,0.3)"}}
          onMouseOut={e=>{e.currentTarget.style.color=C.muted;e.currentTarget.style.borderColor="rgba(255,255,255,0.07)"}}
        >Sign Out</button>
      </div>
    </aside>
  );
}

function StatCard({ label, value, color }) {
  return (
    <div style={{
      background:C.card,border:C.border,borderRadius:"12px",
      padding:"1rem 1.25rem"
    }}>
      <div style={{fontSize:"11px",color:C.muted,textTransform:"uppercase",letterSpacing:"0.5px",marginBottom:"8px"}}>{label}</div>
      <div style={{fontSize:"28px",fontWeight:"700",color:color||C.text,fontFamily:"monospace"}}>{value}</div>
    </div>
  );
}

function DriverCard({ d }) {
  const isDrowsy  = d.status === "DROWSY!";
  const isOnline  = d.status !== "OFFLINE";
  const statusCol = isDrowsy?"#ef4444": isOnline?"#10b981":"#6b7280";
  const statusBg  = isDrowsy?"rgba(239,68,68,0.1)": isOnline?"rgba(16,185,129,0.1)":"rgba(107,114,128,0.1)";

  function timeAgo(ts) {
    if (!ts) return "—";
    const date = ts.toDate ? ts.toDate() : new Date(ts);
    const s = Math.floor((Date.now()-date)/1000);
    if (s<60) return `${s}s ago`;
    if (s<3600) return `${Math.floor(s/60)}m ago`;
    return date.toLocaleTimeString();
  }

  return (
    <div style={{
      background:C.card,
      border: isDrowsy?"1px solid rgba(239,68,68,0.35)":C.border,
      borderRadius:"14px",padding:"1.25rem",
      animation: isDrowsy?"drowsy-pulse 2s ease-in-out infinite":"none"
    }}>
      <style>{`@keyframes drowsy-pulse{0%,100%{border-color:rgba(239,68,68,0.35)}50%{border-color:rgba(239,68,68,0.7)}}`}</style>

      <div style={{display:"flex",alignItems:"center",gap:"12px",marginBottom:"14px"}}>
        <div style={{
          width:"40px",height:"40px",
          background:"rgba(99,102,241,0.15)",
          borderRadius:"10px",display:"flex",
          alignItems:"center",justifyContent:"center",
          fontFamily:"monospace",fontSize:"12px",
          fontWeight:"700",color:"#818cf8",flexShrink:0
        }}>{d.driver_id}</div>
        <div style={{flex:1}}>
          <div style={{fontSize:"14px",fontWeight:"500",color:C.text}}>{d.name||d.driver_id}</div>
          <div style={{fontSize:"11px",color:C.muted,marginTop:"2px"}}>{d.vehicle_id}</div>
        </div>
        <div style={{
          display:"flex",alignItems:"center",gap:"6px",
          background:statusBg,color:statusCol,
          fontSize:"11px",fontWeight:"600",
          padding:"4px 12px",borderRadius:"20px"
        }}>
          {isDrowsy && <span style={{
            width:"6px",height:"6px",background:"#ef4444",
            borderRadius:"50%",animation:"dot-pulse 1s ease-in-out infinite"
          }}/>}
          <style>{`@keyframes dot-pulse{0%,100%{opacity:1}50%{opacity:0.3}}`}</style>
          {d.status||"OFFLINE"}
        </div>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:"8px",marginBottom:"12px"}}>
        {[
          ["EAR", d.ear?.toFixed(3)||"—", d.ear<0.21?"#ef4444":"#10b981"],
          ["Lip", d.lip?`${d.lip.toFixed(1)}px`:"—", d.lip>20?"#f59e0b":"#10b981"],
          ["Updated", timeAgo(d.timestamp), C.muted]
        ].map(([l,v,c])=>(
          <div key={l} style={{textAlign:"center"}}>
            <div style={{fontSize:"10px",color:C.muted,textTransform:"uppercase",letterSpacing:"0.5px",marginBottom:"3px"}}>{l}</div>
            <div style={{fontSize:"14px",fontWeight:"500",fontFamily:"monospace",color:c}}>{v}</div>
          </div>
        ))}
      </div>

      {d.reason && (
        <div style={{
          fontSize:"12px",color:"#f87171",
          background:"rgba(239,68,68,0.08)",
          borderRadius:"6px",padding:"6px 10px",marginBottom:"10px"
        }}>{d.reason}</div>
      )}

      {[["Eye",(d.ear||0)/0.35,d.ear<0.21?"#ef4444":"#10b981"],
        ["Lip",(d.lip||0)/40,d.lip>20?"#f59e0b":"#10b981"]
      ].map(([l,p,c])=>(
        <div key={l} style={{display:"flex",alignItems:"center",gap:"8px",marginBottom:"6px"}}>
          <span style={{fontSize:"10px",color:C.muted,width:"22px"}}>{l}</span>
          <div style={{flex:1,height:"4px",background:"rgba(255,255,255,0.05)",borderRadius:"2px",overflow:"hidden"}}>
            <div style={{width:`${Math.min(p*100,100)}%`,height:"100%",background:c,borderRadius:"2px",transition:"width 0.5s"}}/>
          </div>
        </div>
      ))}
    </div>
  );
}

function AddDriverForm({ onClose, createDriver }) {
  const [form,setForm] = useState({username:"",password:"",name:"",driver_id:"",vehicle_id:""});
  const [err, setErr]  = useState("");
  const [load,setLoad] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setErr(""); setLoad(true);
    try {
      await createDriver(form);
      onClose();
    } catch(e) {
      setErr(e.message);
    }
    setLoad(false);
  }

  const fields = [
    {key:"name",       label:"Full Name",   ph:"e.g. Sethumadhavan B"},
    {key:"username",   label:"Username",    ph:"e.g. driver1"},
    {key:"password",   label:"Password",    ph:"Min 6 characters", type:"password"},
    {key:"driver_id",  label:"Driver ID",   ph:"e.g. D1"},
    {key:"vehicle_id", label:"Vehicle ID",  ph:"e.g. V001"},
  ];

  return (
    <div style={{
      background:C.card,border:C.border,
      borderRadius:"14px",padding:"1.5rem",marginBottom:"1.5rem"
    }}>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:"1.25rem"}}>
        <div style={{fontSize:"14px",fontWeight:"500",color:"#94a3b8"}}>Create Driver Account</div>
        <button onClick={onClose} style={{
          background:"transparent",border:"none",color:C.muted,
          fontSize:"18px",cursor:"pointer",lineHeight:1
        }}>×</button>
      </div>
      <form onSubmit={submit}>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:"12px"}}>
          {fields.map(f=>(
            <div key={f.key}>
              <label style={{
                display:"block",fontSize:"11px",fontWeight:"500",
                color:C.muted,textTransform:"uppercase",
                letterSpacing:"0.5px",marginBottom:"6px"
              }}>{f.label}</label>
              <input
                type={f.type||"text"}
                placeholder={f.ph}
                required
                value={form[f.key]}
                onChange={e=>setForm({...form,[f.key]:e.target.value})}
                style={{
                  width:"100%",background:"#080810",
                  border:"1px solid rgba(255,255,255,0.08)",
                  borderRadius:"8px",padding:"10px 12px",
                  color:C.text,fontSize:"13px",fontFamily:"inherit",outline:"none"
                }}
              />
            </div>
          ))}
        </div>
        {err && <div style={{
          marginTop:"12px",padding:"10px",fontSize:"13px",
          color:"#f87171",background:"rgba(239,68,68,0.1)",borderRadius:"8px"
        }}>{err}</div>}
        <button type="submit" disabled={load} style={{
          marginTop:"1rem",background:"#6366f1",border:"none",
          borderRadius:"8px",padding:"10px 20px",color:"#fff",
          fontSize:"13px",fontWeight:"600",fontFamily:"inherit",
          cursor:load?"not-allowed":"pointer",opacity:load?0.6:1
        }}>{load?"Creating...":"Create Driver Account"}</button>
      </form>
    </div>
  );
}

export default function Admin() {
  const { logout, createDriver } = useAuth();
  const [tab,      setTab]      = useState("dashboard");
  const [drivers,  setDrivers]  = useState([]);
  const [alerts,   setAlerts]   = useState([]);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    return onSnapshot(collection(db,"driver_status"), snap =>
      setDrivers(snap.docs.map(d=>({id:d.id,...d.data()}))));
  }, []);

  useEffect(() => {
    const q = query(collection(db,"alerts"),orderBy("timestamp","desc"),limit(50));
    return onSnapshot(q, snap =>
      setAlerts(snap.docs.map(d=>({id:d.id,...d.data()}))));
  }, []);

  function timeAgo(ts) {
    if (!ts) return "—";
    const date = ts.toDate ? ts.toDate() : new Date(ts);
    const s = Math.floor((Date.now()-date)/1000);
    if (s<60) return `${s}s ago`;
    if (s<3600) return `${Math.floor(s/60)}m ago`;
    return date.toLocaleTimeString();
  }

  const drowsy  = drivers.filter(d=>d.status==="DROWSY!").length;
  const active  = drivers.filter(d=>d.status==="ALERT").length;
  const offline = drivers.filter(d=>d.status==="OFFLINE").length;

  return (
    <div style={{display:"flex",minHeight:"100vh",background:C.bg,fontFamily:"'DM Sans',system-ui,sans-serif",color:C.text}}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=Space+Mono:wght@700&display=swap');`}</style>
      <Sidebar tab={tab} setTab={setTab} driverCount={drivers.length} alertCount={alerts.length} onLogout={logout}/>

      <main style={{flex:1,padding:"2rem",overflowY:"auto"}}>
        {/* Stats */}
        <div style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:"12px",marginBottom:"2rem"}}>
          <StatCard label="Total Drivers" value={drivers.length}/>
          <StatCard label="Drowsy Now"    value={drowsy}  color={drowsy>0?"#ef4444":C.text}/>
          <StatCard label="Active"        value={active}  color="#10b981"/>
          <StatCard label="Offline"       value={offline} color={C.muted}/>
          <StatCard label="Alerts Today"  value={alerts.length} color="#f59e0b"/>
        </div>

        {/* Live Monitor */}
        {tab==="dashboard" && (
          <>
            <div style={{fontSize:"13px",color:C.muted,marginBottom:"1rem",fontWeight:"500",textTransform:"uppercase",letterSpacing:"0.5px"}}>Live Driver Monitor</div>
            {drivers.length===0
              ? <div style={{textAlign:"center",padding:"4rem",color:"#374151",fontSize:"14px"}}>No drivers yet. Go to Manage Drivers to add drivers.</div>
              : <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(300px,1fr))",gap:"14px"}}>
                  {drivers.map(d=><DriverCard key={d.id} d={d}/>)}
                </div>
            }
          </>
        )}

        {/* Alerts */}
        {tab==="alerts" && (
          <>
            <div style={{fontSize:"13px",color:C.muted,marginBottom:"1rem",fontWeight:"500",textTransform:"uppercase",letterSpacing:"0.5px"}}>Alert History</div>
            {alerts.length===0
              ? <div style={{textAlign:"center",padding:"4rem",color:"#374151",fontSize:"14px"}}>No alerts recorded yet.</div>
              : <div style={{display:"flex",flexDirection:"column",gap:"8px"}}>
                  {alerts.map(a=>(
                    <div key={a.id} style={{
                      display:"flex",alignItems:"center",gap:"12px",
                      background:C.card,border:C.border,
                      borderRadius:"10px",padding:"12px 16px"
                    }}>
                      <div style={{
                        width:"8px",height:"8px",borderRadius:"50%",flexShrink:0,
                        background:a.reason?.includes("Yawn")?"#f59e0b":"#ef4444"
                      }}/>
                      <div style={{flex:1}}>
                        <div style={{fontSize:"13px",fontWeight:"500",color:C.text}}>{a.reason}</div>
                        <div style={{fontSize:"11px",color:C.muted,marginTop:"2px"}}>
                          {a.driver_id} · {a.vehicle_id} · EAR:{a.ear?.toFixed(3)} · Lip:{a.lip?.toFixed(1)}px
                        </div>
                      </div>
                      <div style={{fontSize:"11px",color:C.muted,whiteSpace:"nowrap"}}>{timeAgo(a.timestamp)}</div>
                    </div>
                  ))}
                </div>
            }
          </>
        )}

        {/* Manage */}
        {tab==="manage" && (
          <>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:"1rem"}}>
              <div style={{fontSize:"13px",color:C.muted,fontWeight:"500",textTransform:"uppercase",letterSpacing:"0.5px"}}>Manage Drivers</div>
              <button onClick={()=>setShowForm(!showForm)} style={{
                background:"#6366f1",border:"none",borderRadius:"8px",
                padding:"8px 16px",color:"#fff",fontSize:"13px",
                fontWeight:"600",fontFamily:"inherit",cursor:"pointer"
              }}>{showForm?"Cancel":"+ Add Driver"}</button>
            </div>

            {showForm && <AddDriverForm onClose={()=>setShowForm(false)} createDriver={createDriver}/>}

            <div style={{background:C.card,border:C.border,borderRadius:"14px",overflow:"hidden"}}>
              {drivers.length===0
                ? <div style={{textAlign:"center",padding:"3rem",color:"#374151",fontSize:"14px"}}>No drivers yet. Add your first driver above.</div>
                : <table style={{width:"100%",borderCollapse:"collapse"}}>
                    <thead>
                      <tr style={{borderBottom:C.border}}>
                        {["Name","Driver ID","Vehicle","Status","Last Active"].map(h=>(
                          <th key={h} style={{
                            padding:"12px 16px",fontSize:"11px",fontWeight:"500",
                            color:C.muted,textTransform:"uppercase",
                            letterSpacing:"0.5px",textAlign:"left"
                          }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {drivers.map(d=>(
                        <tr key={d.id} style={{borderBottom:"1px solid rgba(255,255,255,0.03)"}}>
                          <td style={{padding:"14px 16px",fontSize:"13px",color:"#94a3b8"}}>{d.name||"—"}</td>
                          <td style={{padding:"14px 16px"}}><span style={{fontFamily:"monospace",fontSize:"12px",color:C.text}}>{d.driver_id}</span></td>
                          <td style={{padding:"14px 16px"}}><span style={{fontFamily:"monospace",fontSize:"12px",color:C.text}}>{d.vehicle_id}</span></td>
                          <td style={{padding:"14px 16px"}}>
                            <span style={{
                              fontSize:"11px",fontWeight:"500",padding:"3px 10px",borderRadius:"20px",
                              background:d.status==="DROWSY!"?"rgba(239,68,68,0.1)":d.status==="ALERT"?"rgba(16,185,129,0.1)":"rgba(107,114,128,0.1)",
                              color:d.status==="DROWSY!"?"#ef4444":d.status==="ALERT"?"#10b981":"#6b7280"
                            }}>{d.status||"OFFLINE"}</span>
                          </td>
                          <td style={{padding:"14px 16px",fontSize:"12px",color:C.muted}}>{timeAgo(d.timestamp)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
              }
            </div>
          </>
        )}
      </main>
    </div>
  );
}
