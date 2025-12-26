import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
    apiKey: "AIzaSyBMaSlxSIlHGCg3yNuRR4hYo5o7G-ICMUM",
    authDomain: "farmerproduction-80e37.firebaseapp.com",
    projectId: "farmerproduction-80e37",
    storageBucket: "farmerproduction-80e37.firebasestorage.app",
    messagingSenderId: "798991530744",
    appId: "1:798991530744:web:7e6a200c5cfc70421a590d",
    measurementId: "G-V50BEZD9T6"
};

const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
export const auth = getAuth(app);
export const db = getFirestore(app);
