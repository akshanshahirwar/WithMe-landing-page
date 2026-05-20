// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCnbLWhGOgprhsL95SYhFoUtzdOva5WFu0",
  authDomain: "withme-not-alone.firebaseapp.com",
  projectId: "withme-not-alone",
  storageBucket: "withme-not-alone.firebasestorage.app",
  messagingSenderId: "555804113865",
  appId: "1:555804113865:web:8cd0a5c1602e92088e4618",
  measurementId: "G-0EZPEF55P2"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);