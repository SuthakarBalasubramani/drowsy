import { createContext, useContext, useEffect, useState } from "react";
import { auth, db } from "../firebase/config";
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  createUserWithEmailAndPassword
} from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";

const AuthContext = createContext(null);

// Convert username → fake email for Firebase Auth
const toEmail = (u) => `${u.trim().toLowerCase()}@drowsy.app`;

export function AuthProvider({ children }) {
  const [state, setState] = useState({
    user:     undefined,  // undefined = loading, null = logged out
    userData: null,
    ready:    false
  });

  // ── Login ──
  async function login(username, password) {
    const cred = await signInWithEmailAndPassword(auth, toEmail(username), password);
    const snap = await getDoc(doc(db, "users", cred.user.uid));
    if (!snap.exists()) throw new Error("User profile not found in database");
    const data = snap.data();
    setState({ user: cred.user, userData: data, ready: true });
    return data;
  }

  // ── Logout ──
  async function logout() {
    await signOut(auth);
    setState({ user: null, userData: null, ready: true });
  }

  // ── Create Driver (called by admin) ──
  // Uses secondary app instance to avoid signing in as new user
  async function createDriver({ username, password, name, driverId, vehicleId }) {
    const { initializeApp } = await import("firebase/app");
    const { getAuth: getAuth2, createUserWithEmailAndPassword: createUser2 }
                                         = await import("firebase/auth");
    const { getFirestore: getFS2, doc: doc2, setDoc: setDoc2 }
                                         = await import("firebase/firestore");

    // Create secondary Firebase app so we don't log out current admin
    const secondaryApp = initializeApp(auth.app.options, "secondary_" + Date.now());
    const auth2 = getAuth2(secondaryApp);
    const db2   = getFS2(secondaryApp);

    const cred = await createUser2(auth2, toEmail(username), password);
    await setDoc2(doc2(db2, "users", cred.user.uid), {
      username,
      name,
      role:"driver",
      driver_id:  driverId,
      vehicle_id: vehicleId,
      created_at: new Date().toISOString()
    });
    await setDoc2(doc2(db2, "driver_status", driverId), {
      driver_id:  driverId,
      vehicle_id: vehicleId,
      name,
      status:     "OFFLINE",
      ear:        0,
      lip:        0,
      reason:     "",
      timestamp:  new Date().toISOString()
    });
    await auth2.signOut();
    return true;
  }

  // ── Listen for auth state changes (on page refresh) ──
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const snap = await getDoc(doc(db, "users", firebaseUser.uid));
          setState({
            user:     firebaseUser,
            userData: snap.exists() ? snap.data() : null,
            ready:    true
          });
        } catch (e) {
          setState({ user: firebaseUser, userData: null, ready: true });
        }
      } else {
        setState({ user: null, userData: null, ready: true });
      }
    });
    return unsub;
  }, []);

  return (
    <AuthContext.Provider value={{ ...state, login, logout, createDriver }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
