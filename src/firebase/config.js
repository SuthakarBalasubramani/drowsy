// ─────────────────────────────────────────────
//  REPLACE ALL VALUES WITH YOUR FIREBASE CONFIG
//  Firebase Console → Project Settings → Your Apps
// ─────────────────────────────────────────────
import { initializeApp } from "firebase/app";
import { getAuth }       from "firebase/auth";
import { getFirestore }  from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCpjy61UV2WSWFnfScWS9d-Ti8WOYXIy_c",
  authDomain: "drowsiness-detection-3eb72.firebaseapp.com",
  projectId: "drowsiness-detection-3eb72",
  storageBucket: "drowsiness-detection-3eb72.firebasestorage.app",
  messagingSenderId: "677715102945",
  appId: "1:677715102945:web:4eb5b88ab88ec6b6c8bba0",
  measurementId: "G-E1QZGVDBXZ"
};

const app    = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db   = getFirestore(app);
