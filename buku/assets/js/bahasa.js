/* Pilihan bahasa Indonesia dan Inggris (HTML saja). Buku Ajar UVERS. Tanpa pustaka luar.
   Halaman Indonesia ada di _book/, halaman Inggris bernama sama di _book/en/.
   - Bawaan bahasa Indonesia. Pilihan terakhir pembaca diingat di peramban (kunci "bahasa-buku").
   - Saat berganti bahasa, pembaca tetap di bagian yang sama (?b=<nomor judul>.<bagian perseribu>).
   - Pengalihan otomatis ke versi Inggris ada di _includes/bahasa-awal.html, sebelum halaman tampil. */
(function () {
  "use strict";
  const EN = (document.documentElement.lang || "").toLowerCase().startsWith("en");
  const KUNCI = "bahasa-buku", BATAS = 110;
  const simpan = (b) => { try { localStorage.setItem(KUNCI, b); } catch (e) { /* peramban menolak penyimpanan */ } };
  const berkas = () => { const n = location.pathname.split("/").pop(); return n && n.endsWith(".html") ? n : "index.html"; };
  const judul = () => [...document.querySelectorAll("main h1, main h2, main h3")].filter((h) => h.offsetParent !== null);
  const atas = (h) => h.getBoundingClientRect().top + window.scrollY;

  function letak() {
    const d = judul(), y = window.scrollY + BATAS;
    let i = -1; d.forEach((h, k) => { if (atas(h) <= y) i = k; });
    if (i < 0 || window.scrollY < 40) return "";
    const a = atas(d[i]), b = i + 1 < d.length ? atas(d[i + 1]) : document.documentElement.scrollHeight;
    return "?b=" + i + "." + Math.round(1000 * Math.min(0.999, Math.max(0, (y - a) / (b - a))));
  }
  function pindah(ke) {
    simpan(ke);
    location.href = (EN ? "../" : "en/") + berkas() + letak();
  }
  function pulihkan() {
    const q = new URLSearchParams(location.search).get("b"); if (!q) return;
    const [i, f] = q.split(".").map(Number);
    history.replaceState(null, "", location.pathname + location.hash);
    let diam = true; const batal = () => { diam = false; };
    ["wheel", "touchstart", "keydown", "mousedown"].forEach((e) => window.addEventListener(e, batal, { once: true, passive: true }));
    const gulir = () => {
      if (!diam) return;
      const d = judul(); if (!d[i]) return;
      const a = atas(d[i]), b = i + 1 < d.length ? atas(d[i + 1]) : document.documentElement.scrollHeight;
      window.scrollTo({ top: a + ((f || 0) / 1000) * (b - a) - BATAS, behavior: "instant" });
    };
    gulir();
    // rumus dan gambar mengubah tinggi halaman, jadi letaknya disesuaikan lagi setelah semuanya selesai
    window.addEventListener("load", () => {
      gulir(); setTimeout(gulir, 300);
      const mj = window.MathJax && window.MathJax.startup && window.MathJax.startup.promise;
      if (mj) mj.then(() => { gulir(); setTimeout(gulir, 200); });
    });
  }
  function tombol(kelas) {
    const g = document.createElement("div");
    g.className = "pilih-bahasa " + kelas; g.setAttribute("role", "group");
    g.setAttribute("aria-label", EN ? "Language" : "Bahasa");
    [["id", "Indonesia", "ID"], ["en", "English", "EN"]].forEach(([kode, nama, singkat]) => {
      const b = document.createElement("button"), aktif = (kode === "en") === EN;
      b.type = "button"; b.lang = kode; b.textContent = kelas === "pb-kecil" ? singkat : nama;
      b.title = nama; b.setAttribute("aria-label", nama); b.setAttribute("aria-pressed", String(aktif));
      b.addEventListener("click", (e) => { e.stopPropagation(); if (!aktif) pindah(kode); });
      g.appendChild(b);
    });
    return g;
  }
  function init() {
    const kepala = document.querySelector("#quarto-sidebar .sidebar-header"); if (kepala) kepala.appendChild(tombol("pb-besar"));
    const hp = document.querySelector(".quarto-secondary-nav .container-fluid");
    if (hp) hp.insertBefore(tombol("pb-kecil"), hp.querySelector(".quarto-search-button"));
    if (!kepala && !hp) document.querySelector("main").prepend(tombol("pb-besar"));
    pulihkan();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
