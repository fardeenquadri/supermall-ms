import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { getDatabase } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js";

const firebaseConfig = {
  apiKey: "AIzaSyAG0dzDhWkYjUqk0SiDWB32JMnA44j_qdM",
  authDomain: "supermall-ms.firebaseapp.com",
  projectId: "supermall-ms",
  databaseURL: "https://supermall-ms-default-rtdb.asia-southeast1.firebasedatabase.app",
  storageBucket: "supermall-ms.firebasestorage.app",
  messagingSenderId: "800519683342",
  appId: "1:800519683342:web:e69a2bcfa557bf2aea2b5f",
  measurementId: "G-5DDVFR0SV8"
};


export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const rtdb = getDatabase(app);
