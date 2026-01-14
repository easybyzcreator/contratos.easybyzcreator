
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBNRzXv9q1bs9FhcaZOvpcN3BY61AAo8-8",
  authDomain: "app-contratos-easybyz.firebaseapp.com",
  projectId: "app-contratos-easybyz",
  storageBucket: "app-contratos-easybyz.firebasestorage.app",
  messagingSenderId: "1027524445865",
  appId: "1:1027524445865:web:32ef9098a315bafa2a8bb8",
  measurementId: "G-DMZ5S16JYS"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
