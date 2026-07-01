import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import firebaseConfigJson from "../firebase-applet-config.json";

export const firebaseConfig = {
  apiKey: "AIzaSyCnqVFAP_J1WyPV-PvEBeCG39i-w1eymIo",
  authDomain: "token-optimizer-fc7cf.firebaseapp.com",
  projectId: "token-optimizer-fc7cf",
  storageBucket: "token-optimizer-fc7cf.firebasestorage.app",
  messagingSenderId: "761724706586",
  appId: "1:761724706586:web:545b351b53eae386b216a3",
  measurementId: "G-3638ERS5MS"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore (unused fallback)
export const db = getFirestore(app);

// Initialize Auth
export const auth = getAuth(app);
