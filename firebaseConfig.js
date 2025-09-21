
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";


const firebaseConfig = {
  apiKey: "AIzaSyDzY8J7DZwZHQ391iRVSGuoctUE63s30lQ",
  authDomain: "jmm-goals.firebaseapp.com",
  projectId: "jmm-goals",
  storageBucket: "jmm-goals.firebasestorage.app",
  messagingSenderId: "372777120365",
  appId: "1:372777120365:web:a70cff84e4207185258564"
};


const app = initializeApp(firebaseConfig);
export const db = getFirestore(app)
export const auth = getAuth(app)