// public/js/admin.js

import { auth } from "./firebase-config.js";
import { onAuthStateChanged } 
  from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

import { logout, requireRole } from "./auth.js";
import { logAction } from "./logger.js";
import {
  createCategory,
  createFloor,
  createShop,
  createProduct,
  createOffer,
  listCategories,
  listFloors
} from "./db.js";

import { setupNavAuth } from "./nav-auth.js";
setupNavAuth();

// logout button
const logoutBtn = document.getElementById("logoutBtn");
if (logoutBtn) {
  logoutBtn.addEventListener("click", logout);
}

async function fillSelect(selectEl, items, placeholder) {
  selectEl.innerHTML = "";
  const opt0 = document.createElement("option");
  opt0.value = "";
  opt0.textContent = placeholder;
  opt0.disabled = true;
  opt0.selected = true;
  selectEl.appendChild(opt0);

  for (const it of items) {
    const opt = document.createElement("option");
    opt.value = it.id;
    opt.textContent = it.name || `${it.number} - ${it.name}`;
    selectEl.appendChild(opt);
  }
}

async function startAdmin() {
  // only allow admins
  await requireRole(["admin"]);
  await logAction("VIEW_ADMIN_DASHBOARD");

  const cats = await listCategories();
  const floors = await listFloors();

  await fillSelect(
    document.getElementById("shopCategory"),
    cats,
    "Select category"
  );
  await fillSelect(
    document.getElementById("productCategory"),
    cats,
    "Select category"
  );
  await fillSelect(
    document.getElementById("shopFloor"),
    floors,
    "Select floor"
  );
}

// ---- form handlers ----

document.getElementById("catForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const msg = document.getElementById("catMsg");
  try {
    const id = await createCategory(
      document.getElementById("catName").value.trim()
    );
    msg.textContent = `Saved: ${id}`;
    e.target.reset();
  } catch (err) {
    msg.textContent = err.message;
  }
});

document.getElementById("floorForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const msg = document.getElementById("floorMsg");
  try {
    const id = await createFloor(
      document.getElementById("floorName").value.trim(),
      document.getElementById("floorNumber").value
    );
    msg.textContent = `Saved: ${id}`;
    e.target.reset();
  } catch (err) {
    msg.textContent = err.message;
  }
});

document.getElementById("shopForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const msg = document.getElementById("shopMsg");
  try {
    const id = await createShop({
      name: document.getElementById("shopName").value.trim(),
      locationText: document.getElementById("shopLocation").value.trim(),
      categoryId: document.getElementById("shopCategory").value,
      floorId: document.getElementById("shopFloor").value
    });
    msg.textContent = `Saved: ${id}`;
    e.target.reset();
  } catch (err) {
    msg.textContent = err.message;
  }
});

document.getElementById("productForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const msg = document.getElementById("productMsg");
  try {
    const featuresRaw = document
      .getElementById("productFeatures")
      .value.trim();
    const id = await createProduct({
      name: document.getElementById("productName").value.trim(),
      price: document.getElementById("productPrice").value,
      features: featuresRaw
        ? featuresRaw.split(",").map((s) => s.trim()).filter(Boolean)
        : [],
      shopId: document.getElementById("productShopId").value.trim(),
      categoryId: document.getElementById("productCategory").value
    });
    msg.textContent = `Saved: ${id}`;
    e.target.reset();
  } catch (err) {
    msg.textContent = err.message;
  }
});

document.getElementById("offerForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const msg = document.getElementById("offerMsg");
  try {
    const id = await createOffer({
      title: document.getElementById("offerTitle").value.trim(),
      shopId: document.getElementById("offerShopId").value.trim(),
      discountType: document.getElementById("offerDiscountType").value,
      discountValue: Number(
        document.getElementById("offerDiscount").value
      )
    });
    msg.textContent = `Saved: ${id}`;
    e.target.reset();
  } catch (err) {
    msg.textContent = err.message;
  }
});

// ---- auth gate ----

onAuthStateChanged(auth, (user) => {
  if (!user) {
    // not logged in → go to login
    window.location.href = "./login.html";
    return;
  }
  startAdmin().catch((err) => {
    alert(err.message);
    window.location.href = "./login.html";
  });
});
