import { auth } from "./firebase-config.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { logout } from "./auth.js";

export function setupNavAuth() {
  const logoutBtn = document.getElementById("logoutBtn");
  const loginLink = document.getElementById("loginLink");

  if (logoutBtn) logoutBtn.addEventListener("click", logout);

  onAuthStateChanged(auth, (user) => {
    const isLoggedIn = !!user;
    if (logoutBtn) logoutBtn.style.display = isLoggedIn ? "inline-block" : "none";
    if (loginLink)  loginLink.style.display  = isLoggedIn ? "none" : "inline-block";
  });
}
