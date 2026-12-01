import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyBaNADezpGCzO7K0kC6c0iPLVARHMaIKyU",
  authDomain: "water-purifiers-e14ae.firebaseapp.com",
  projectId: "water-purifiers-e14ae",
  storageBucket: "water-purifiers-e14ae.firebasestorage.app",
  messagingSenderId: "856746150445",
  appId: "1:856746150445:web:42a7a053d48d4d610c06a4"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
