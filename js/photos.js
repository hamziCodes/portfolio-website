"use strict";
/* v8 decision picker: 9 hero photos, drag to reframe, zoom/fit/rotate/reset,
   B&W, font/case/theme, draggable badges. Choices persist in localStorage.
   NOTE: assets/portrait.css was removed — its `.portrait img{content:url(...)}`
   rule replaced the hero image in Chromium, so thumb/arrow clicks changed the
   src attribute but the displayed photo never changed. */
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
/* v2 state: new defaults are UPPERCASE case + the six distinct fonts.
   Stored v1 picks (Sentence case, old font keys) are dropped except the
   photo choice and B&W, so the new defaults actually apply. */
const DEFAULT_VIEW = { zoom: 1, fit: false, rot: 0, x: 0, y: 0 };
const raw = store.get();
const state = { v: 2, photo: 4, bw: false, font: "editorial", case: "upper", theme: "cream", view: { ...DEFAULT_VIEW }, badges: {} };
if (raw && raw.v === 2) {
  Object.assign(state, raw);
  state.view = Object.assign({ ...DEFAULT_VIEW }, raw.view || {});
  state.badges = raw.badges || {};
} else if (raw) {
  if (Number.isInteger(raw.photo) && raw.photo >= 0 && raw.photo < PHOTOS.length) state.photo = raw.photo;
  state.bw = !!raw.bw;
}
const root = document.documentElement;
const frame = document.getElementById("portrait-frame");
const img = document.getElementById("portrait-img");
const thumbs = document.getElementById("photo-thumbs");
const countEl = document.getElementById("photo-count");
const nameEl = document.getElementById("photo-name");
const bwBtn = document.getElementById("bw-toggle");
const zoomSlider = document.getElementById("zoom-slider");
const zoomVal = document.getElementById("zoom-val");
const fitBtn = document.getElementById("fit-toggle");
const rotateBtn = document.getElementById("rotate-btn");
const resetBtn = document.getElementById("view-reset");
function save() { store.set(state); }

/* ---------- photo switching ---------- */
PHOTOS.forEach((p, i) => {
  const b = document.createElement("button");
  b.type = "button"; b.className = "photo-thumb"; b.setAttribute("role", "tab");
  b.setAttribute("aria-label", p.label);
  b.innerHTML = `<img src="${p.src}" alt="" loading="lazy" draggable="false"><span>${p.label}</span>`;
  b.addEventListener("click", () => selectPhoto(i));
  thumbs.appendChild(b);
});
function applyPhoto(keepView) {
  const p = PHOTOS[state.photo];
  img.src = p.src; img.alt = p.alt;
  countEl.textContent = String(state.photo + 1).padStart(2, "0") + " / " + String(PHOTOS.length).padStart(2, "0");
  nameEl.textContent = p.label;
  thumbs.querySelectorAll(".photo-thumb").forEach((t, i) => {
    t.classList.toggle("active", i === state.photo);
    t.setAttribute("aria-selected", String(i === state.photo));
  });
  if (!keepView) resetView();
}
function selectPhoto(i) { state.photo = (i + PHOTOS.length) % PHOTOS.length; applyPhoto(false); save(); }
document.getElementById("photo-prev").addEventListener("click", () => selectPhoto(state.photo - 1));
document.getElementById("photo-next").addEventListener("click", () => selectPhoto(state.photo + 1));

/* ---------- image view: zoom / fit / rotate / free drag ----------
   One transform, screen-aligned: translate (pan) then rotate then scale.
   Pan clamp grows with zoom so a zoomed photo can be reframed freely. */
const ZOOM_MIN = 1, ZOOM_MAX = 2.5, ZOOM_DRAG = 1.35;
function clampPan() {
  const r = frame.getBoundingClientRect();
  const limX = Math.max(0, state.view.zoom - 1) * r.width / 2 + 30;
  const limY = Math.max(0, state.view.zoom - 1) * r.height / 2 + 30;
  state.view.x = Math.max(-limX, Math.min(limX, state.view.x));
  state.view.y = Math.max(-limY, Math.min(limY, state.view.y));
}
function renderView() {
  clampPan();
  const v = state.view;
  img.style.transform = (v.zoom === 1 && v.rot === 0 && v.x === 0 && v.y === 0)
    ? "" : `translate(${v.x}px, ${v.y}px) rotate(${v.rot}deg) scale(${v.zoom})`;
  frame.classList.toggle("fit", v.fit);
  zoomSlider.value = String(v.zoom);
  zoomVal.textContent = v.zoom.toFixed(2) + "×";
  fitBtn.textContent = v.fit ? "Fill" : "Fit";
  fitBtn.classList.toggle("on", v.fit);
  fitBtn.setAttribute("aria-pressed", String(v.fit));
  rotateBtn.title = `Rotate (now ${v.rot}°)`;
}
function resetView() { state.view = { ...DEFAULT_VIEW }; renderView(); }
zoomSlider.addEventListener("input", () => { state.view.zoom = parseFloat(zoomSlider.value) || 1; renderView(); save(); });
fitBtn.addEventListener("click", () => { state.view.fit = !state.view.fit; renderView(); save(); });
rotateBtn.addEventListener("click", () => { state.view.rot = (state.view.rot + 90) % 360; renderView(); save(); });
resetBtn.addEventListener("click", () => { resetView(); save(); });

/* drag to reframe: pointer events = mouse + touch. First drag zooms in a
   little (1.35×) so there is something to reframe; slider zooms further. */
let dragging = false, sx = 0, sy = 0, ox = 0, oy = 0, moved = false;
frame.addEventListener("pointerdown", (e) => {
  dragging = true; moved = false; sx = e.clientX; sy = e.clientY; ox = state.view.x; oy = state.view.y;
  frame.setPointerCapture(e.pointerId); frame.classList.add("panning");
  if (state.view.zoom === 1) { state.view.zoom = ZOOM_DRAG; renderView(); }
});
frame.addEventListener("pointermove", (e) => {
  if (!dragging) return;
  const dx = e.clientX - sx, dy = e.clientY - sy;
  if (Math.abs(dx) + Math.abs(dy) > 4) moved = true;
  state.view.x = ox + dx; state.view.y = oy + dy;
  renderView();
});
function endDrag() { if (!dragging) return; dragging = false; frame.classList.remove("panning"); save(); }
frame.addEventListener("pointerup", endDrag);
frame.addEventListener("pointercancel", endDrag);
frame.addEventListener("dblclick", () => { resetView(); save(); });
frame.addEventListener("contextmenu", (e) => { if (moved) e.preventDefault(); });
/* keyboard fine positioning: arrows nudge 4px, Shift+arrows 1px */
frame.addEventListener("keydown", (e) => {
  const step = e.shiftKey ? 1 : 4;
  let used = true;
  if (e.key === "ArrowLeft") state.view.x -= step;
  else if (e.key === "ArrowRight") state.view.x += step;
  else if (e.key === "ArrowUp") state.view.y -= step;
  else if (e.key === "ArrowDown") state.view.y += step;
  else used = false;
  if (used) {
    e.preventDefault();
    if (state.view.zoom === 1) state.view.zoom = ZOOM_DRAG;
    renderView(); save();
  }
});

/* ---------- draggable floating badges ----------
   Drag writes the CSS `translate` property; the float animation owns
   `transform`, so the two compose instead of fighting. Positions persist. */
const supportsTranslate = "translate" in document.body.style;
document.querySelectorAll(".badge").forEach((badge) => {
  const key = badge.dataset.badge || badge.className;
  const off = (state.badges[key] && typeof state.badges[key].x === "number")
    ? { ...state.badges[key] } : { x: 0, y: 0 };
  badge._off = off;
  const paint = () => {
    if (supportsTranslate) badge.style.translate = `${off.x}px ${off.y}px`;
    else { badge.classList.add("placed"); badge.style.transform = `translate(${off.x}px, ${off.y}px)`; }
  };
  paint();
  let bd = false, bsx = 0, bsy = 0, box = 0, boy = 0, bmoved = false;
  badge.addEventListener("pointerdown", (e) => {
    bd = true; bmoved = false; bsx = e.clientX; bsy = e.clientY; box = off.x; boy = off.y;
    badge.setPointerCapture(e.pointerId); badge.classList.add("dragging");
    e.preventDefault();
  });
  badge.addEventListener("pointermove", (e) => {
    if (!bd) return;
    const dx = e.clientX - bsx, dy = e.clientY - bsy;
    if (Math.abs(dx) + Math.abs(dy) > 4) bmoved = true;
    off.x = Math.max(-280, Math.min(280, box + dx));
    off.y = Math.max(-280, Math.min(280, boy + dy));
    paint();
  });
  const bend = () => {
    if (!bd) return;
    bd = false; badge.classList.remove("dragging");
    if (bmoved) { state.badges[key] = { ...off }; save(); }
  };
  badge.addEventListener("pointerup", bend);
  badge.addEventListener("pointercancel", bend);
});

/* ---------- B&W toggle ---------- */
function applyBw() {
  frame.classList.toggle("bw", state.bw);
  bwBtn.setAttribute("aria-pressed", String(state.bw));
  bwBtn.classList.toggle("on", state.bw);
}
bwBtn.addEventListener("click", () => { state.bw = !state.bw; applyBw(); save(); });

/* ---------- font / case / theme pickers in the header ---------- */
function applyDesign() {
  root.dataset.font = state.font; root.dataset.case = state.case; root.dataset.theme = state.theme;
  document.getElementById("font-picker").value = state.font;
  document.getElementById("case-picker").value = state.case;
  document.getElementById("theme-picker").value = state.theme;
}
document.getElementById("font-picker").addEventListener("change", (e) => { state.font = e.target.value; applyDesign(); save(); });
document.getElementById("case-picker").addEventListener("change", (e) => { state.case = e.target.value; applyDesign(); save(); });
document.getElementById("theme-picker").addEventListener("change", (e) => { state.theme = e.target.value; applyDesign(); save(); });

applyPhoto(true); applyBw(); applyDesign(); renderView();
