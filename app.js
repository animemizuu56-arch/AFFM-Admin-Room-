"use strict";
const $ = id => document.getElementById(id);
const root = document.documentElement;

// Tema terang atau gelap
const themeButton = $("themeButton");
function showTheme() {
  const dark = root.dataset.theme === "dark";
  themeButton.setAttribute("aria-label", dark ? "Ganti ke tema terang" : "Ganti ke tema gelap");
  document.querySelector('meta[name="theme-color"]').content = dark ? "#080d19" : "#eef1fa";
}
themeButton.addEventListener("click", () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  try { localStorage.setItem("affm.theme", root.dataset.theme); } catch (e) { /* diblokir */ }
  showTheme();
});
showTheme();

// Jeda orbit
$("motion").addEventListener("click", e => {
  const paused = $("stage").classList.toggle("paused");
  e.currentTarget.textContent = paused ? "Jalankan orbit" : "Jeda orbit";
  e.currentTarget.setAttribute("aria-pressed", paused);
});

// Menu aktif mengikuti posisi halaman; dock di HP bisa digeser
const dock = $("dock"), indicator = dock.querySelector(".dock-ind");
const tabs = [...dock.querySelectorAll("a")];
const sections = ["beranda", "aplikasi", "admin"].map($);
let active = 0, holdUntil = 0, startX = null, dragging = false, swallow = false;

function setActive(index) {
  active = index;
  indicator.style.transform = `translateX(${index * 100}%)`;
  const hash = "#" + sections[index].id;
  document.querySelectorAll(".dock a,.topnav a").forEach(a => a.toggleAttribute("aria-current", a.getAttribute("href") === hash));
}
function spy() {
  if (dragging || Date.now() < holdUntil) return;
  const atBottom = innerHeight + scrollY >= root.scrollHeight - 4 && scrollY > 0;
  let index = 0;
  sections.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * 0.4) index = i; });
  setActive(atBottom ? sections.length - 1 : index);
}
addEventListener("scroll", spy, { passive: true });
addEventListener("resize", spy);
document.addEventListener("click", e => {
  const link = e.target.closest('a[href^="#"]');
  if (!link) return;
  const index = sections.findIndex(s => "#" + s.id === link.getAttribute("href"));
  if (index >= 0) { holdUntil = Date.now() + 900; setActive(index); }
});

const position = x => {
  const box = dock.getBoundingClientRect();
  return Math.max(0, Math.min(tabs.length - 1, (x - box.left - 6) / ((box.width - 12) / tabs.length) - 0.5));
};
dock.addEventListener("pointerdown", e => { startX = e.clientX; });
dock.addEventListener("pointermove", e => {
  if (startX === null || (!dragging && Math.abs(e.clientX - startX) < 8)) return;
  if (!dragging) { dragging = true; dock.classList.add("dragging"); dock.setPointerCapture(e.pointerId); }
  indicator.style.transform = `translateX(${position(e.clientX) * 100}%)`;
});
function release(e) {
  if (startX === null) return;
  startX = null;
  if (!dragging) return;
  dragging = false;
  dock.classList.remove("dragging");
  if (e.type === "pointerup") {
    tabs[Math.round(position(e.clientX))].click();
    swallow = true;
    setTimeout(() => { swallow = false; }, 60);
  } else setActive(active);
}
dock.addEventListener("pointerup", release);
dock.addEventListener("pointercancel", release);
// Klik bawaan setelah menggeser diabaikan.
dock.addEventListener("click", e => { if (swallow && e.isTrusted) { e.preventDefault(); e.stopPropagation(); } }, true);
spy();

// Status koneksi
const showConnection = () => { $("offline").hidden = navigator.onLine; };
addEventListener("online", showConnection);
addEventListener("offline", showConnection);
showConnection();

// Pasang sebagai aplikasi (PWA)
let installPrompt = null;
if (matchMedia("(display-mode: standalone)").matches || navigator.standalone === true) root.classList.add("installed");
addEventListener("beforeinstallprompt", e => { e.preventDefault(); installPrompt = e; });
addEventListener("appinstalled", () => { installPrompt = null; root.classList.add("installed"); });
document.querySelector("[data-install]").addEventListener("click", async () => {
  if (installPrompt) {
    const prompt = installPrompt;
    installPrompt = null;
    await prompt.prompt();
    return;
  }
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const steps = ios
    ? ["Buka halaman ini di Safari.", "Ketuk tombol Bagikan.", "Pilih “Tambah ke Layar Utama”, lalu ketuk Tambah."]
    : ["Buka halaman ini di Chrome atau Edge.", "Buka menu browser (ikon titik tiga).", "Pilih “Instal aplikasi” atau “Tambahkan ke layar utama”."];
  $("installSteps").replaceChildren(...steps.map(text => Object.assign(document.createElement("li"), { textContent: text })));
  $("installModal").showModal();
});

if ("serviceWorker" in navigator) addEventListener("load", () => navigator.serviceWorker.register("/sw.js").catch(() => {}));
