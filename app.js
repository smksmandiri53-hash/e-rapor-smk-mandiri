import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import { getAuth, signInWithEmailAndPassword, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
import { getFirestore, doc, getDoc } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyBwvrMJ8wQ74afQAMBsqm4rt-YWwysNuoo",
  authDomain: "e-rapor-smk-mandiri.firebaseapp.com",
  projectId: "e-rapor-smk-mandiri",
  storageBucket: "e-rapor-smk-mandiri.firebasestorage.app",
  messagingSenderId: "1098771259876",
  appId: "1:1098771259876:web:db0291c31992daaaf0e7f1"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const loginForm = document.querySelector("#login-form");
const loginButton = document.querySelector("#login-button");
const message = document.querySelector("#login-message");
const loginPage = document.querySelector(".page");
const dashboard = document.querySelector("#dashboard");
const teacherName = document.querySelector("#teacher-name");

document.querySelector("#year").textContent = new Date().getFullYear();

function showMessage(text, type = "error") {
  message.textContent = text;
  message.className = type === "success" ? "message success" : "message";
}

function showDashboard(profile) {
  teacherName.textContent = profile.nama || profile.name || profile.namaGuru || profile.email || "Guru";
  loginPage.classList.add("hidden");
  dashboard.classList.remove("hidden");
}

function showLogin() {
  dashboard.classList.add("hidden");
  loginPage.classList.remove("hidden");
}

async function verifyTeacher(user) {
  // Nama koleksi Firestore bersifat case-sensitive: gunakan Users/{UID}.
  const profileRef = doc(db, "Users", user.uid);
  const profileSnap = await getDoc(profileRef);

  if (!profileSnap.exists()) {
    throw new Error("Profil guru tidak ditemukan pada Users/" + user.uid + ". Hubungi administrator sekolah.");
  }

  const profile = profileSnap.data();
  if (profile.role !== "guru" || profile.status !== "active") {
    throw new Error("Akun belum memiliki hak akses guru aktif. Hubungi administrator sekolah.");
  }

  return profile;
}

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const email = document.querySelector("#email").value.trim();
  const password = document.querySelector("#password").value;
  loginButton.disabled = true;
  loginButton.textContent = "Memeriksa akun...";
  showMessage("");

  try {
    const credential = await signInWithEmailAndPassword(auth, email, password);
    const profile = await verifyTeacher(credential.user);
    showMessage("Login berhasil.", "success");
    showDashboard(profile);
  } catch (error) {
    if (auth.currentUser) await signOut(auth).catch(() => {});
    const messages = {
      "auth/invalid-credential": "Email atau kata sandi salah.",
      "auth/user-not-found": "Akun tidak ditemukan.",
      "auth/wrong-password": "Kata sandi salah.",
      "auth/too-many-requests": "Terlalu banyak percobaan. Coba lagi beberapa saat.",
      "auth/network-request-failed": "Koneksi internet bermasalah. Periksa jaringan Anda.",
      "permission-denied": "Firestore menolak akses profil. Periksa Security Rules untuk koleksi Users."
    };
    showMessage(messages[error.code] || error.message || "Login gagal. Silakan coba lagi.");
  } finally {
    loginButton.disabled = false;
    loginButton.innerHTML = 'Masuk ke E-Rapor <span>→</span>';
  }
});

document.querySelector("#toggle-password").addEventListener("click", () => {
  const field = document.querySelector("#password");
  const visible = field.type === "password";
  field.type = visible ? "text" : "password";
  document.querySelector("#toggle-password").textContent = visible ? "Sembunyi" : "Lihat";
});

document.querySelector("#logout-button").addEventListener("click", async () => {
  await signOut(auth);
  showLogin();
});

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    showLogin();
    return;
  }
  try {
    const profile = await verifyTeacher(user);
    showDashboard(profile);
  } catch (error) {
    console.error("Verifikasi profil gagal:", error);
    await signOut(auth).catch(() => {});
    showLogin();
    showMessage(error.message || "Akun tidak memiliki akses.");
  }
});