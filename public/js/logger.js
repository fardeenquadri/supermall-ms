import { rtdb, auth } from "./firebase-config.js";
import { ref, push, set, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js";

export async function logAction(action, meta = {}) {
  const u = auth.currentUser;
  try {
    const logRef = push(ref(rtdb, "logs"));
    await set(logRef, {
      uid: u ? u.uid : null,
      email: u ? (u.email || null) : null,
      action,
      meta,
      ts: serverTimestamp()
    });
  } catch (e) {
    console.warn("Log write failed:", e);
  }
}
