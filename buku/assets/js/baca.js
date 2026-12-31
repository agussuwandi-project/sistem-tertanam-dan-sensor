/* Bantuan membaca: bilah progres dan perkiraan waktu baca per subbab. Buku Ajar UVERS. */
(function () {
  "use strict";
  const EN = (document.documentElement.lang || "").toLowerCase().startsWith("en"), T = (id, en) => (EN ? en : id);
  function init() {
    const main = document.querySelector("main#quarto-document-content") || document.querySelector("main");
    if (!main) return;
    // bilah progres baca
    const bar = document.createElement("div");
    bar.id = "progres-baca"; bar.setAttribute("aria-hidden", "true");
    document.body.appendChild(bar);
    const upd = () => {
      const r = main.getBoundingClientRect();
      const total = r.height - window.innerHeight;
      const p = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 0;
      bar.style.width = (p * 100).toFixed(1) + "%";
    };
    window.addEventListener("scroll", upd, { passive: true }); window.addEventListener("resize", upd); upd();
    // perkiraan waktu baca per subbab (sekitar 200 kata per menit; isi simulasi tidak dihitung)
    main.querySelectorAll("section.level2").forEach((sec) => {
      const h = sec.querySelector(":scope > h2"); if (!h) return;
      const clone = sec.cloneNode(true);
      clone.querySelectorAll(".sim, script, style, .samping").forEach((n) => n.remove());
      const words = (clone.textContent.match(/\S+/g) || []).length;
      const kerja = Number(sec.dataset.menit || 0), min = kerja || Math.max(1, Math.round(words / 200)); // data-menit: waktu mengerjakan yang ditulis di naskah
      const b = document.createElement("span");
      b.className = "waktu-baca"; b.textContent = "⏱ " + T("sekitar " + min + " menit", "about " + min + " min");
      b.title = kerja ? T("Perkiraan waktu mengerjakan subbab ini", "Estimated working time for this section") : T("Perkiraan waktu baca subbab ini", "Estimated reading time for this section");
      h.appendChild(b);
    });
  }
  // tabel dan kode yang melebar bisa digulir dengan papan ketik
  function gulirPapanKetik() {
    document.querySelectorAll("main table, main pre, main .table-responsive, main mjx-container[display]").forEach((e) => {
      const o = getComputedStyle(e).overflowX, perlu = (o === "auto" || o === "scroll") && e.scrollWidth > e.clientWidth + 1;
      if (perlu && !e.hasAttribute("tabindex")) { e.tabIndex = 0; e.dataset.gulir = "1"; } else if (!perlu && e.dataset.gulir) { e.removeAttribute("tabindex"); delete e.dataset.gulir; }
    });
  }
  // rumus di daftar sifat dan definisi: yang muat satu baris tidak dipatahkan; yang hampir muat diperkecil sedikit (paling banyak 12 persen)
  // penandanya dipasang di pembungkus (span.math), karena pustaka rumus bisa mengganti mjx-container setelah selesai
  const RUMUS = "main :is(p, li) span.math.inline", DALAM = ".kotak-sifat ol > li, .kotak-definisi ol > li";
  function rumusUtuh() {
    const L = [...document.querySelectorAll(RUMUS)].filter((e) => !e.closest("td, th") && e.querySelector("mjx-container"));
    L.forEach((e) => {
      e.classList.remove("rumus-utuh"); e.style.fontSize = "";
      const n = e.nextSibling, t = n && n.nodeType === 3 ? (n.data.match(/^[;.,:?!)”’]+/) || [""])[0] : ""; // tanda baca ikut rumusnya, supaya tidak turun sendirian
      if (t) { n.data = n.data.slice(t.length); e.append(t); }
      const v = e.previousSibling, d = v && v.nodeType === 3 ? (v.data.match(/[(“‘]+$/) || [""])[0] : ""; // kurung buka juga ikut, supaya tidak tertinggal di ujung baris
      if (d) { v.data = v.data.slice(0, -d.length); e.prepend(d); }
    });
    // semua lebar dibaca sekaligus, supaya halaman hanya ditata ulang dua kali
    const wadah = L.map((e) => { const b = e.closest("p, li"), g = getComputedStyle(b); return b.clientWidth - parseFloat(g.paddingLeft) - parseFloat(g.paddingRight) - 8; });
    L.forEach((e) => { e.classList.add("rumus-utuh"); e.style.position = "absolute"; e.style.width = "max-content"; }); const lebar = L.map((e) => e.getBoundingClientRect().width);
    L.forEach((e, i) => {
      e.style.position = e.style.width = ""; const w = lebar[i], ada = wadah[i], butir = e.closest(DALAM);
      if (!w || ada <= 0 || (butir ? w * 0.88 > ada : w > ada * 0.62)) return e.classList.remove("rumus-utuh");   // rumus panjang tetap boleh terputus di tanda operasi
      if (butir && w > ada) e.style.fontSize = (100 * ada / w).toFixed(1) + "%";
    });
  }
  // dikerjakan begitu rumus di kotak-kotak itu tampil, lalu sekali lagi setelah huruf dan pustaka rumus selesai
  function siapkanRumus(k) {
    const L = [...document.querySelectorAll(RUMUS)]; if (!L.length) return;
    if (!L.every((e) => e.querySelector("mjx-container"))) { if (k < 150) setTimeout(() => siapkanRumus(k + 1), 150); return; }
    rumusUtuh(); const m = window.MathJax && window.MathJax.startup && window.MathJax.startup.promise; if (m) m.then(() => setTimeout(rumusUtuh, 150));
  }
  let lebar = innerWidth, tr; if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => siapkanRumus(0)); else siapkanRumus(0); window.addEventListener("resize", () => { if (innerWidth === lebar) return; lebar = innerWidth; clearTimeout(tr); tr = setTimeout(rumusUtuh, 250); });
  window.addEventListener("load", () => setTimeout(gulirPapanKetik, 600)); let tg; window.addEventListener("resize", () => { clearTimeout(tg); tg = setTimeout(gulirPapanKetik, 300); });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
