import { auth, rtdb } from "./firebase-config.js";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { ref, set, get, child } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js";
import { logAction } from "./logger.js";

export async function signup(email, password, name) {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  const uid = cred.user.uid;

  await set(ref(rtdb, `users/${uid}`), {
    name: name || "",
    email,
    role: "user",
    createdAt: Date.now()
  });

  await logAction("SIGN_UP", { uid, email });
  return uid;
}

export async function login(email, password) {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  await logAction("LOGIN", { uid: cred.user.uid, email });
  return cred.user;
}

export async function logout() {
  await logAction("LOGOUT");
  await signOut(auth);
  window.location.href = "./index.html";
}

export function watchAuth(callback) {
  return onAuthStateChanged(auth, callback);
}

export async function getCurrentUserRole() {
  const u = auth.currentUser;
  if (!u) return null;
  const snap = await get(child(ref(rtdb), `users/${u.uid}`));
  const data = snap.exists() ? snap.val() : null;
  return data?.role || "user";
}

export async function requireRole(roles = []) {
  const u = auth.currentUser;
  if (!u) throw new Error("Not authenticated");
  const role = await getCurrentUserRole();
  if (!roles.includes(role)) throw new Error("Forbidden");
  return { user: u, role };
}
