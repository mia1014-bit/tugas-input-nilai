// js/firebase-config.js
/**
 * ============================================================================
 * FIREBASE CONFIGURATION (MODULAR V11) - MANUAL CONFIG UNTUK LOKAL
 * ============================================================================
 * Menggunakan konfigurasi manual Anda untuk menghindari error "projectId" saat
 * dijalankan di lingkungan lokal (127.0.0.1).
 * ============================================================================
 */
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import { getAuth, signInAnonymously } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

// Konfigurasi Asli Anda
const firebaseConfig = {
  apiKey: "AIzaSyBEfhGRJ3qduTPd9OTQ5J-1mjYE-ZjCa00",
  authDomain: "aplikasinilairpl.firebaseapp.com",
  projectId: "aplikasinilairpl", // Nilai ini HARUS ada
  storageBucket: "aplikasinilairpl.firebasestorage.app",
  messagingSenderId: "120854345679",
  appId: "1:120854345679:web:591f578dfcb3cb79a784ba"
};

const appId = firebaseConfig.appId;

// Inisialisasi Firebase App
const app = initializeApp(firebaseConfig);

// Inisialisasi Firebase Services
const db = getFirestore(app);
const auth = getAuth(app);

/**
 * Otentikasi Anonim: Penting agar Firestore Security Rules mengizinkan akses.
 */
async function initializeAuth() {
    try {
        await signInAnonymously(auth);
        console.log("Firebase Auth: Berhasil login secara anonim.");
    } catch (error) {
        console.error("Firebase Auth: Gagal melakukan autentikasi:", error.message);
    }
}

// Inisialisasi autentikasi saat modul dimuat
initializeAuth();

// Ekspor instance Firestore dan Auth untuk digunakan di logic.js
export { db, auth, appId };