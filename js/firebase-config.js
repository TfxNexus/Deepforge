// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyArGgwlvX86ejusuGp9ECQx8FWqwSK3UQs",
  authDomain: "deepforge-4f5bf.firebaseapp.com",
  projectId: "deepforge-4f5bf",
  storageBucket: "deepforge-4f5bf.firebasestorage.app",
  messagingSenderId: "331425267848",
  appId: "1:331425267848:web:51884d676c0c4781b6df3d",
  measurementId: "G-WTW3G28V83"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);