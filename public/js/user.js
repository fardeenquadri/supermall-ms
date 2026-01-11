import { listCategories, listFloors, listShops } from "./db.js";
import { logAction } from "./logger.js";
import { setupNavAuth } from "./nav-auth.js";
setupNavAuth();

const catSel = document.getElementById("filterCategory");
const floorSel = document.getElementById("filterFloor");
const shopsList = document.getElementById("shopsList");
const filterMsg = document.getElementById("filterMsg");

let catMap = {};
let floorMap = {};

function fill(selectEl, items, placeholder, labelFn = (x) => x.name) {
  selectEl.innerHTML = "";
  const opt = document.createElement("option");
  opt.value = "";
  opt.textContent = placeholder;
  selectEl.appendChild(opt);

  for (const it of items) {
    const o = document.createElement("option");
    o.value = it.id;
    o.textContent = labelFn(it);
    selectEl.appendChild(o);
  }
}

async function renderShops(filters) {
  shopsList.innerHTML = "";
  const shops = await listShops(filters);
  filterMsg.textContent = `Found ${shops.length} shop(s).`;

  await logAction("LIST_SHOPS", { filters });

  for (const s of shops) {
    const li = document.createElement("li");
    li.className = "list-item";
    li.innerHTML = `
      <div>
        <div class="title">${s.name}</div>
        <div class="small">ShopId: ${s.id}</div>
        <div class="small">Category: ${catMap[s.categoryId] || s.categoryId || "-"}</div>
        <div class="small">Floor: ${floorMap[s.floorId] || s.floorId || "-"}</div>
        <div class="small">Location: ${s.locationText || "-"}</div>
      </div>
    `;
    shopsList.appendChild(li);
  }
}

async function boot() {
  const cats = await listCategories();
  const floors = await listFloors();

  catMap = Object.fromEntries(cats.map(c => [c.id, c.name]));
  floorMap = Object.fromEntries(floors.map(f => [f.id, `${f.number} - ${f.name}`]));

  fill(catSel, cats, "All categories");
  fill(floorSel, floors, "All floors", (f) => `${f.number} - ${f.name}`);

  await renderShops({});
}

document.getElementById("applyFilterBtn").addEventListener("click", async () => {
  const filters = { categoryId: catSel.value || "", floorId: floorSel.value || "" };
  await logAction("APPLY_FILTER", { filters });
  await renderShops(filters);
});

document.getElementById("clearFilterBtn").addEventListener("click", async () => {
  catSel.value = "";
  floorSel.value = "";
  await logAction("CLEAR_FILTER");
  await renderShops({});
});

boot().catch(err => alert(err.message));
