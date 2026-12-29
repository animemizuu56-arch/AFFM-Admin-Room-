// Dimuat di <head> supaya tema terpasang sebelum halaman tampil.
(function () {
  "use strict";
  var theme = "light";
  try { if (localStorage.getItem("affm.theme") === "dark") theme = "dark"; } catch (e) { /* penyimpanan diblokir */ }
  document.documentElement.dataset.theme = theme;
  var meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = theme === "dark" ? "#080d19" : "#eef1fa";
})();
