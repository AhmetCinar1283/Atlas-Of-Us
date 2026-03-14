// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore"
import { getStorage } from "firebase/storage";
import { getFunctions } from "firebase/functions";;
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
    apiKey: "AIzaSyDwRevVcVfpWWwD8UNHJGe6bTgsaM8R0Hg",
    authDomain: "kokcekimmm.firebaseapp.com",
    projectId: "kokcekimmm",
    storageBucket: "kokcekimmm.firebasestorage.app",
    messagingSenderId: "283390617987",
    appId: "1:283390617987:web:9c9575d278fbcb1c04aeb6",
    measurementId: "G-231QGY072J"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const storage = getStorage(app);
export const functions = getFunctions(app, 'europe-west3');