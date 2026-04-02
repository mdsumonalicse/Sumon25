import { initializeApp } from "firebase/app";
import { initializeFirestore, persistentLocalCache } from "firebase/firestore";
import { getAnalytics } from "firebase/analytics";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDxcOweu85peJA9VDjvZTnoSiZwav-pHxY",
  authDomain: "sinha-hatbari.firebaseapp.com",
  projectId: "sinha-hatbari",
  storageBucket: "sinha-hatbari.firebasestorage.app",
  messagingSenderId: "1005708500914",
  appId: "1:1005708500914:web:2e2e88c0075d7074470eab",
  measurementId: "G-W0Z9QHRE1K"
};

// Initialize Firebase (Modular SDK)
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);

// Initialize Services
// Update: Used initializeFirestore with settings to fix connection timeouts
// 1. persistentLocalCache: Enables offline support so the app works even if network is flaky
// 2. experimentalForceLongPolling: Forces a more robust connection method than WebSockets (fixes 10s timeout error)
export const db = initializeFirestore(app, {
  localCache: persistentLocalCache(),
  experimentalForceLongPolling: true,
});

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();