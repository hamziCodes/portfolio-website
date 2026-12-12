"use strict";
/* Final site (not the decision picker): the hero photo is fixed — Hoodie, B&W.
   Only the floating badges stay interactive: drag them to move, positions
   persist in localStorage. */
const store = {
  get() { try { return JSON.parse(localStorage.getItem("hamza-badges") || "{}"); } catch (e) { return {}; } },
  set(v) { try { localStorage.setItem("hamza-badges", JSON.stringify(v)); } catch (e) {} },
};
const state = { badges: store.get() || {} };
function save() { store.set(state.badges); }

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


