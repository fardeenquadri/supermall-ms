import { rtdb, auth } from "./firebase-config.js";
import {
  ref, get, child, set, push, update, remove,
  query, orderByChild, equalTo
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-database.js";
import { logAction } from "./logger.js";

function requireAuth() {
  if (!auth.currentUser) throw new Error("Not authenticated");
}

async function listFrom(path) {
  const snap = await get(child(ref(rtdb), path));
  if (!snap.exists()) return [];
  const obj = snap.val();
  return Object.entries(obj).map(([id, val]) => ({ id, ...val }));
}

function snapToList(snap) {
  if (!snap.exists()) return [];
  const obj = snap.val();
  return Object.entries(obj).map(([id, val]) => ({ id, ...val }));
}

// ---------- Admin writes ----------
export async function createCategory(name) {
  requireAuth();
  const idRef = push(ref(rtdb, "categories"));
  await set(idRef, { name, createdAt: Date.now() });
  await logAction("CREATE_CATEGORY", { id: idRef.key, name });
  return idRef.key;
}

export async function createFloor(name, number) {
  requireAuth();
  const idRef = push(ref(rtdb, "floors"));
  await set(idRef, { name, number: Number(number), createdAt: Date.now() });
  await logAction("CREATE_FLOOR", { id: idRef.key, name, number: Number(number) });
  return idRef.key;
}

export async function createShop(data) {
  requireAuth();
  const idRef = push(ref(rtdb, "shops"));
  await set(idRef, { ...data, createdAt: Date.now() });
  await logAction("CREATE_SHOP", { id: idRef.key, name: data.name });
  return idRef.key;
}

export async function updateShop(shopId, patch) {
  requireAuth();
  await update(ref(rtdb, `shops/${shopId}`), { ...patch, updatedAt: Date.now() });
  await logAction("UPDATE_SHOP", { id: shopId, patch });
}

export async function deleteShop(shopId) {
  requireAuth();
  await remove(ref(rtdb, `shops/${shopId}`));
  await logAction("DELETE_SHOP", { id: shopId });
}

export async function createProduct(data) {
  requireAuth();
  const idRef = push(ref(rtdb, "products"));
  const payload = {
    ...data,
    price: Number(data.price),
    features: Array.isArray(data.features) ? data.features : [],
    createdAt: Date.now()
  };
  await set(idRef, payload);
  await logAction("CREATE_PRODUCT", { id: idRef.key, name: data.name, shopId: data.shopId });
  return idRef.key;
}

export async function createOffer(data) {
  requireAuth();
  const idRef = push(ref(rtdb, "offers"));
  await set(idRef, { ...data, createdAt: Date.now() });
  await logAction("CREATE_OFFER", { id: idRef.key, title: data.title, shopId: data.shopId });
  return idRef.key;
}

// ---------- Reads ----------
export async function listCategories() {
  const items = await listFrom("categories");
  return items.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
}

export async function listFloors() {
  const items = await listFrom("floors");
  return items.sort((a, b) => (a.number ?? 0) - (b.number ?? 0));
}

export async function listShops({ categoryId = "", floorId = "" } = {}) {
  let items = [];

  if (floorId) {
    const q = query(ref(rtdb, "shops"), orderByChild("floorId"), equalTo(floorId));
    items = snapToList(await get(q));
  } else if (categoryId) {
    const q = query(ref(rtdb, "shops"), orderByChild("categoryId"), equalTo(categoryId));
    items = snapToList(await get(q));
  } else {
    items = await listFrom("shops");
  }

  // second filter client-side (RTDB supports ordering by one field per query). [web:221]
  if (floorId && categoryId) items = items.filter(s => s.categoryId === categoryId);

  items.sort((a, b) => (a.name || "").localeCompare(b.name || ""));
  return items;
}

export async function listProducts({ shopId = "", categoryId = "" } = {}) {
  let items = [];

  if (shopId) {
    const q = query(ref(rtdb, "products"), orderByChild("shopId"), equalTo(shopId));
    items = snapToList(await get(q));
  } else if (categoryId) {
    const q = query(ref(rtdb, "products"), orderByChild("categoryId"), equalTo(categoryId));
    items = snapToList(await get(q));
  } else {
    items = await listFrom("products");
  }

  if (shopId && categoryId) items = items.filter(p => p.categoryId === categoryId);

  items.sort((a, b) => (Number(a.price) || 0) - (Number(b.price) || 0));
  return items;
}

export async function listOffersByShop(shopId) {
  const q = query(ref(rtdb, "offers"), orderByChild("shopId"), equalTo(shopId));
  const items = snapToList(await get(q));
  items.sort((a, b) => (a.title || "").localeCompare(b.title || ""));
  return items;
}

export async function getShop(shopId) {
  const snap = await get(child(ref(rtdb), `shops/${shopId}`));
  return snap.exists() ? ({ id: shopId, ...snap.val() }) : null;
}

export async function getProduct(productId) {
  const snap = await get(child(ref(rtdb), `products/${productId}`));
  return snap.exists() ? ({ id: productId, ...snap.val() }) : null;
}
