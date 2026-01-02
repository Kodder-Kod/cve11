import { initializeApp } from "firebase/app";
import { getDatabase } from "firebase/database";
import { getAuth } from "firebase/auth"; 
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyCy_GKp06qES6nNhFlrZTj0pioGelEaXFw",
  authDomain: "chisendposproduction001.firebaseapp.com",
  databaseURL: "https://chisendposproduction001-default-rtdb.firebaseio.com",
  projectId: "chisendposproduction001",
  storageBucket: "chisendposproduction001.firebasestorage.app",
  messagingSenderId: "366548973086",
  appId: "1:366548973086:web:dccfaa5ee708ee930c600f",
  measurementId: "G-WJWQJ1BR82"
};


const app = initializeApp(firebaseConfig);

// Initialize Firebase services using the modular SDK
const db = getDatabase(app);

// Initialize Firebase Auth with React Native persistence
const auth = getAuth(app);

export { db, auth };


