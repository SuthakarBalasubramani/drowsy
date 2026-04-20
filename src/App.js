import { useAuth, AuthProvider } from "./components/AuthContext";
import Login  from "./pages/Login";
import Admin  from "./pages/Admin";
import Driver from "./pages/Driver";

function AppContent() {
  const { user, userData, ready } = useAuth();

  // Still loading Firebase auth state
  if (!ready) {
    return (
      <div style={{
        minHeight:"100vh", background:"#080810",
        display:"flex", flexDirection:"column",
        alignItems:"center", justifyContent:"center", gap:"16px"
      }}>
        <div style={{
          width:"40px", height:"40px",
          border:"2px solid rgba(99,102,241,0.2)",
          borderTop:"2px solid #6366f1",
          borderRadius:"50%",
          animation:"spin 1s linear infinite"
        }}/>
        <p style={{color:"#475569", fontFamily:"monospace", fontSize:"13px"}}>
          Initializing DrowsyGuard...
        </p>
        <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      </div>
    );
  }

  // Not logged in
  if (!user) return <Login />;

  // Admin
  if (userData?.role === "admin") return <Admin />;

  // Driver
  if (userData?.role === "driver") return <Driver />;

  // Logged in but no role found — show login with error
  return <Login error="Account setup incomplete. Contact admin." />;
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
