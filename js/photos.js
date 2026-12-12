"use strict";
/* v8 decision picker: the final main-site hero (hoodie B&W, personal badges,
   roles under the frame) plus the decision tools — 5 shortlisted photos,
   upload-your-own, drag to reframe, zoom/fit/rotate/reset, B&W, draggable
   badges. Opens exactly like main (Hoodie, B&W on); choices persist in
   localStorage. Uploaded photos are downscaled in the browser and kept in
   localStorage on this device only — nothing is sent anywhere. */
const PHOTOS = [
  { id: "01-polo", label: "Polo", src: "assets/photos/photo-01-polo.svg", alt: "Hamza Sultan in a polo shirt, arms crossed" },
  { id: "06-hoodie", label: "Hoodie", src: "assets/photos/photo-06-hoodie.svg", alt: "Hamza Sultan in a hoodie" },
  { id: "07-vest", label: "Vest", src: "assets/photos/photo-07-vest.svg", alt: "Hamza Sultan in a waistcoat" },
  { id: "08-vest-mountains", label: "Vest · Mountains", src: "assets/photos/photo-08-vest-mountains.svg", alt: "Hamza Sultan in a maroon waistcoat against mountains at sunset" },
  { id: "09-black-kurta", label: "Black Kurta", src: "assets/photos/photo-09-black-kurta.svg", alt: "Hamza Sultan in a black kurta, arms crossed" },
];
const store = {
  get() { try { return JSON.parse(localStorage.getItem("hamza-picker") || "{}"); } catch (e) { return {}; } },
  set(v) { try { localStorage.setItem("hamza-picker", JSON.stringify(v)); return true; } catch (e) { return false; } },
};
/* v5 state: defaults match the finalised main site (Hoodie, B&W on).
   Older saved state only carries badge positions over, so the branch
   always opens looking like main until Hamzi changes something. */
const DEFAULT_VIEW = { zoom: 1, fit: false, rot: 0, x: 0, y: 0 };
const raw = store.get();
const state = { v: 5, photo: 1, bw: true, view: { ...DEFAULT_VIEW }, badges: {}, custom: null };
if (raw && raw.v === 5) {
  Object.assign(state, raw);
  state.view = Object.assign({ ...DEFAULT_VIEW }, raw.view || {});
  state.badges = raw.badges || {};
} else if (raw) {
  state.badges = raw.badges || {};
}
if (state.custom && state.custom.src) {
  PHOTOS.push({ id: "custom", label: state.custom.label || "My photo", src: state.custom.src, alt: "Uploaded hero photo" });
}
if (!Number.isInteger(state.photo) || state.photo < 0 || state.photo >= PHOTOS.length) state.photo = 1;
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
function save() { return store.set(state); }

/* ---------- photo switching ---------- */
function addThumb(p, i) {
  const b = document.createElement("button");
  b.type = "button"; b.className = "photo-thumb"; b.setAttribute("role", "tab");
  b.setAttribute("aria-label", p.label);
  b.innerHTML = `<img src="${p.src}" alt="" loading="lazy" draggable="false"><span>${p.label}</span>`;
  b.addEventListener("click", () => selectPhoto(i));
  thumbs.appendChild(b);
  return b;
}
PHOTOS.forEach((p, i) => addThumb(p, i));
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

/* ---------- upload your own photo ----------
   Picked from this device, downscaled to max 1200px wide in the browser,
   added to the picker as "My photo" and kept in localStorage so it is
   still here next visit. Re-uploading replaces it. */
const uploadBtn = document.getElementById("upload-btn");
const uploadInput = document.getElementById("upload-input");
uploadBtn.addEventListener("click", () => uploadInput.click());
uploadInput.addEventListener("change", () => {
  const file = uploadInput.files && uploadInput.files[0];
  uploadInput.value = "";
  if (!file) return;
  const url = URL.createObjectURL(file);
  const probe = new Image();
  probe.onload = () => {
    const maxW = 1200;
    const scale = Math.min(1, maxW / probe.naturalWidth);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(probe.naturalWidth * scale);
    canvas.height = Math.round(probe.naturalHeight * scale);
    canvas.getContext("2d").drawImage(probe, 0, 0, canvas.width, canvas.height);
    URL.revokeObjectURL(url);
    const src = canvas.toDataURL("image/jpeg", 0.85);
    const label = "My photo";
    state.custom = { label, src };
    const existing = PHOTOS.findIndex((p) => p.id === "custom");
    if (existing >= 0) {
      PHOTOS[existing] = { id: "custom", label, src, alt: "Uploaded hero photo" };
      const thumb = thumbs.querySelectorAll(".photo-thumb")[existing];
      thumb.querySelector("img").src = src;
      state.photo = existing;
    } else {
      PHOTOS.push({ id: "custom", label, src, alt: "Uploaded hero photo" });
      addThumb(PHOTOS[PHOTOS.length - 1], PHOTOS.length - 1);
      state.photo = PHOTOS.length - 1;
    }
    applyPhoto(false);
    if (!save()) {
      /* storage full: keep it for this session, drop it from saved state */
      const keep = state.custom; state.custom = null; save(); state.custom = keep;
    }
  };
  probe.src = url;
});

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
   `transform`, so the two compose instead of fighting. Positions persist.
   Same storage key as main, so badge spots carry between the two. */
const badgeStore = {
  get() { try { return JSON.parse(localStorage.getItem("hamza-badges") || "{}"); } catch (e) { return {}; } },
  set(v) { try { localStorage.setItem("hamza-badges", JSON.stringify(v)); } catch (e) {} },
};
const badgePos = badgeStore.get();
document.querySelectorAll(".badge").forEach((badge) => {
  const key = badge.dataset.badge || badge.className;
  const off = (badgePos[key] && typeof badgePos[key].x === "number")
    ? { ...badgePos[key] } : { x: 0, y: 0 };
  badge._off = off;
  const paint = () => {
    if ("translate" in document.body.style) badge.style.translate = `${off.x}px ${off.y}px`;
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
    if (bmoved) { badgePos[key] = { ...off }; badgeStore.set(badgePos); }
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

applyPhoto(true); applyBw(); renderView();
