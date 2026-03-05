import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Firebase configuration (updated with your actual project values)
export const firebaseConfig = {
    apiKey: "AIzaSyAHRkBbHYcjXQVj52k0Lhh4s1TQ9ToNZTE",
    authDomain: "emalahleniconnect.firebaseapp.com",
    projectId: "emalahleniconnect",
    storageBucket: "emalahleniconnect.firebasestorage.app",
    messagingSenderId: "547162576827",
    appId: "1:547162576827:web:d1a4c0c91a30b503b5969e",
    measurementId: "G-SX02D9HL3C"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Export Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();