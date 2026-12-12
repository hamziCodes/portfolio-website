"use strict";
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

/* year */
document.getElementById("year").textContent = new Date().getFullYear();

/* stagger hero reveals */
document.querySelectorAll(".hero .reveal").forEach((el, i) => el.style.setProperty("--i", i));

/* scroll reveals */
const revealIO = new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); revealIO.unobserve(e.target); } });
}, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
document.querySelectorAll(".reveal").forEach((el) => revealIO.observe(el));

/* header state + progress bar */
const header = document.querySelector(".site-header");
const heroEl = document.querySelector(".hero");
const progress = document.querySelector(".progress-bar");
let ticking = false;
function onScroll() {
  const y = window.scrollY;
  header.classList.toggle("scrolled", y > 40);
  header.classList.toggle("compact", y > (heroEl ? heroEl.offsetHeight - 90 : 600));
  const max = document.documentElement.scrollHeight - innerHeight;
  progress.style.width = (max > 0 ? (y / max) * 100 : 0) + "%";
  ticking = false;
}
addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
onScroll();

/* mobile menu */
const menuBtn = document.querySelector(".menu-btn");
const mobileMenu = document.getElementById("mobile-menu");
function setMenu(open) {
  mobileMenu.hidden = !open;
  menuBtn.setAttribute("aria-expanded", String(open));
  menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  document.body.style.overflow = open ? "hidden" : "";
}
menuBtn.addEventListener("click", () => setMenu(mobileMenu.hidden));
mobileMenu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
addEventListener("keydown", (e) => { if (e.key === "Escape" && !mobileMenu.hidden) setMenu(false); });

/* counters */
function animateCount(el) {
  const target = Number(el.dataset.count), pre = el.dataset.prefix || "", suf = el.dataset.suffix || "";
  if (reduced) { el.textContent = pre + target + suf; return; }
  const t0 = performance.now(), dur = 1400;
  (function frame(t) {
    const p = Math.min((t - t0) / dur, 1), eased = 1 - Math.pow(1 - p, 3);
    el.textContent = pre + Math.round(target * eased) + suf;
    if (p < 1) requestAnimationFrame(frame);
  })(t0);
}
const countIO = new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) { animateCount(e.target); countIO.unobserve(e.target); } });
}, { threshold: 0.5 });
document.querySelectorAll("[data-count]").forEach((el) => countIO.observe(el));

if (finePointer && !reduced) {
  /* cursor accent */
  const dot = document.querySelector(".cursor-dot");
  let mx = -100, my = -100, dx = -100, dy = -100;
  addEventListener("mousemove", (e) => { mx = e.clientX; my = e.clientY; dot.style.opacity = "1"; });
  (function cursorLoop() {
    dx += (mx - dx) * 0.18; dy += (my - dy) * 0.18;
    dot.style.left = dx + "px"; dot.style.top = dy + "px";
    requestAnimationFrame(cursorLoop);
  })();
  document.querySelectorAll("a, button, [data-tilt]").forEach((el) => {
    el.addEventListener("mouseenter", () => dot.classList.add("grow"));
    el.addEventListener("mouseleave", () => dot.classList.remove("grow"));
  });

  /* magnetic buttons */
  document.querySelectorAll(".magnetic").forEach((el) => {
    el.addEventListener("mousemove", (e) => {
      const r = el.getBoundingClientRect();
      el.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.22}px, ${(e.clientY - r.top - r.height / 2) * 0.32}px)`;
    });
    el.addEventListener("mouseleave", () => { el.style.transform = ""; });
  });

  /* card tilt */
  document.querySelectorAll("[data-tilt]").forEach((el) => {
    el.addEventListener("mousemove", (e) => {
      const r = el.getBoundingClientRect();
      const rx = ((e.clientY - r.top) / r.height - 0.5) * -5;
      const ry = ((e.clientX - r.left) / r.width - 0.5) * 5;
      el.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg)`;
    });
    el.addEventListener("mouseleave", () => { el.style.transform = ""; });
  });

  /* hero parallax */
  const hero = document.querySelector(".hero");
  const portrait = document.querySelector(".portrait");
  const shape = document.querySelector(".portrait-shape");
  hero.addEventListener("mousemove", (e) => {
    const nx = e.clientX / innerWidth - 0.5, ny = e.clientY / innerHeight - 0.5;
    portrait.style.transform = `translate(${nx * 14}px, ${ny * 10}px)`;
    shape.style.transform = `rotate(-4deg) translate(${nx * -22}px, ${ny * -16}px)`;
  });
}

