import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
const firebaseConfig = {
  apiKey: "AIzaSyAuvywaYZCLLd746v-IB-l1LtsF5DG97gM",
  authDomain: "supriya-tea-corner.firebaseapp.com",
  projectId: "supriya-tea-corner",
  storageBucket: "supriya-tea-corner.firebasestorage.app",
  messagingSenderId: "562728631512",
  appId: "1:562728631512:web:9e666f5ec3138347306bad",
  measurementId: "G-BP6LMJF45E"
};
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
