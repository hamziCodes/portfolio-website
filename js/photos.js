"use strict";
/* v8 decision picker: 9 hero photos, drag to reframe, B&W, font/case/theme. */
const PHOTOS = [
  { id: "01-polo", label: "Polo", src: "assets/photos/photo-01-polo.svg", alt: "Hamza Sultan in a polo shirt, arms crossed" },
  { id: "02-suit", label: "Suit", src: "assets/photos/photo-02-suit.svg", alt: "Hamza Sultan in a suit" },
  { id: "03-cap", label: "Cap", src: "assets/photos/photo-03-cap.svg", alt: "Hamza Sultan wearing a cap" },
  { id: "04-mirror", label: "Mirror", src: "assets/photos/photo-04-mirror.svg", alt: "Hamza Sultan mirror selfie" },
  { id: "05-table-tennis", label: "Table Tennis", src: "assets/photos/photo-05-table-tennis.svg", alt: "Hamza Sultan playing table tennis at NIC" },
  { id: "06-hoodie", label: "Hoodie", src: "assets/photos/photo-06-hoodie.svg", alt: "Hamza Sultan in a hoodie" },
  { id: "07-vest", label: "Vest", src: "assets/photos/photo-07-vest.svg", alt: "Hamza Sultan in a waistcoat" },
  { id: "08-vest-mountains", label: "Vest · Mountains", src: "assets/photos/photo-08-vest-mountains.svg", alt: "Hamza Sultan in a maroon waistcoat against mountains at sunset" },
  { id: "09-black-kurta", label: "Black Kurta", src: "assets/photos/photo-09-black-kurta.svg", alt: "Hamza Sultan in a black kurta, arms crossed" },
];
const store = {
  get() { try { return JSON.parse(localStorage.getItem("hamza-picker") || "{}"); } catch (e) { return {}; } },
  set(v) { try { localStorage.setItem("hamza-picker", JSON.stringify(v)); } catch (e) {} },
};
const state = Object.assign({ photo: 4, bw: false, font: "editorial", case: "sentence", theme: "cream" }, store.get());
const root = document.documentElement;
const frame = document.getElementById("portrait-frame");
const img = document.getElementById("portrait-img");
const thumbs = document.getElementById("photo-thumbs");
const countEl = document.getElementById("photo-count");
const nameEl = document.getElementById("photo-name");
const bwBtn = document.getElementById("bw-toggle");

/* thumbnails */
PHOTOS.forEach((p, i) => {
  const b = document.createElement("button");
  b.type = "button"; b.className = "photo-thumb"; b.setAttribute("role", "tab");
  b.setAttribute("aria-label", p.label);
  b.innerHTML = `<img src="${p.src}" alt="" loading="lazy" draggable="false"><span>${p.label}</span>`;
  b.addEventListener("click", () => selectPhoto(i));
  thumbs.appendChild(b);
});

let pan = { x: 0, y: 0 };
function applyPhoto() {
  const p = PHOTOS[state.photo];
  img.src = p.src; img.alt = p.alt;
  countEl.textContent = String(state.photo + 1).padStart(2, "0") + " / " + String(PHOTOS.length).padStart(2, "0");
  nameEl.textContent = p.label;
  thumbs.querySelectorAll(".photo-thumb").forEach((t, i) => {
    t.classList.toggle("active", i === state.photo);
    t.setAttribute("aria-selected", String(i === state.photo));
  });
  resetPan();
}
function selectPhoto(i) { state.photo = (i + PHOTOS.length) % PHOTOS.length; applyPhoto(); save(); }
document.getElementById("photo-prev").addEventListener("click", () => selectPhoto(state.photo - 1));
document.getElementById("photo-next").addEventListener("click", () => selectPhoto(state.photo + 1));

/* drag to reframe: scale up, translate, clamp; double-click resets */
const ZOOM = 1.35, LIMIT = 70;
function renderPan() { img.style.transform = `scale(${ZOOM}) translate(${pan.x / ZOOM}px, ${pan.y / ZOOM}px)`; }
function resetPan() { pan = { x: 0, y: 0 }; img.style.transform = ""; }
let dragging = false, sx = 0, sy = 0, ox = 0, oy = 0, moved = false;
frame.addEventListener("pointerdown", (e) => {
  dragging = true; moved = false; sx = e.clientX; sy = e.clientY; ox = pan.x; oy = pan.y;
  frame.setPointerCapture(e.pointerId); frame.classList.add("panning");
  if (!pan.x && !pan.y) renderPan();
});
frame.addEventListener("pointermove", (e) => {
  if (!dragging) return;
  const dx = e.clientX - sx, dy = e.clientY - sy;
  if (Math.abs(dx) + Math.abs(dy) > 4) moved = true;
  pan.x = Math.max(-LIMIT, Math.min(LIMIT, ox + dx));
  pan.y = Math.max(-LIMIT, Math.min(LIMIT, oy + dy));
  renderPan();
});
function endDrag() { dragging = false; frame.classList.remove("panning"); }
frame.addEventListener("pointerup", endDrag);
frame.addEventListener("pointercancel", endDrag);
frame.addEventListener("dblclick", resetPan);
frame.addEventListener("contextmenu", (e) => { if (moved) e.preventDefault(); });

/* B&W toggle */
function applyBw() {
  frame.classList.toggle("bw", state.bw);
  bwBtn.setAttribute("aria-pressed", String(state.bw));
  bwBtn.classList.toggle("on", state.bw);
}
bwBtn.addEventListener("click", () => { state.bw = !state.bw; applyBw(); save(); });

/* font / case / theme pickers in the header */
function applyDesign() {
  root.dataset.font = state.font; root.dataset.case = state.case; root.dataset.theme = state.theme;
  document.getElementById("font-picker").value = state.font;
  document.getElementById("case-picker").value = state.case;
  document.getElementById("theme-picker").value = state.theme;
}
document.getElementById("font-picker").addEventListener("change", (e) => { state.font = e.target.value; applyDesign(); save(); });
document.getElementById("case-picker").addEventListener("change", (e) => { state.case = e.target.value; applyDesign(); save(); });
document.getElementById("theme-picker").addEventListener("change", (e) => { state.theme = e.target.value; applyDesign(); save(); });

function save() { store.set(state); }
applyPhoto(); applyBw(); applyDesign();
