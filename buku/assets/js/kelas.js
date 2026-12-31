/* Mode Kelas: isi e-book ditampilkan layar demi layar untuk dijelaskan di depan kelas. Buku Ajar UVERS.
   Kalimatnya sama persis dengan e-book. Blok asli tidak dipindah atau disalin, hanya ditampilkan bergantian, jadi simulasi tetap berjalan. */
(function () {
  "use strict";
  const EN = (document.documentElement.lang || "").toLowerCase().startsWith("en"), T = (id, en) => (EN ? en : id);
  const main = document.querySelector("main#quarto-document-content"), judulBab = main && main.querySelector("h1.title .chapter-title"), nomorBab = main && main.querySelector("h1.title .chapter-number");
  if (!main || !judulBab || !nomorBab) return;
  const dasar = document.currentScript ? document.currentScript.src.replace(/js\/[^/]*$/, "") : "assets/", KUNCI = "kelas:sts:" + (EN ? "en:" : "") + nomorBab.textContent;
  let B = [], L = [], kini = 0, jumlah = 0, K = 1, hal = [0], kh = 0, pas = false, aktif = false, siap = false, atas, bawah, daftar, tirai;
  const el = (t, k, isi) => { const e = document.createElement(t); if (k) e.className = k; if (isi !== undefined) e.innerHTML = isi; return e; };
  const bersih = (h) => { const c = h.cloneNode(true); c.querySelectorAll(".header-section-number, .waktu-baca, .anchorjs-link").forEach((x) => x.remove()); return c.innerHTML.trim(); };
  const teks = (e) => e.textContent.replace(/\s+/g, " ").trim();

  // ---------- 1. mendaftar blok ----------
  function daftarBlok() {
    const jalan = (induk, h2, h3) => {
      for (const e of [...induk.children]) {
        if (/^(SCRIPT|STYLE|LINK)$/.test(e.tagName)) continue;
        if (e.id === "title-block-header" || /^H[23]$/.test(e.tagName)) { e.classList.add("mk-sembunyi"); continue; }
        if (e.tagName === "SECTION") {
          const h = e.querySelector(":scope > h2, :scope > h3"); if (!h) { jalan(e, h2, h3); continue; }
          const no = h.querySelector(".header-section-number"), s = { id: e.id, no: no ? no.textContent.trim() : "", judul: bersih(h) };
          if (h.tagName === "H2") jalan(e, s, null); else jalan(e, h2, s);
          continue;
        }
        const j = e.matches(".visual") ? "visual" : e.matches(".kartu") ? "kartu" : e.matches(".kotak-contoh") ? "contoh" : e.matches(".kotak-coba") ? "giat" : e.matches(".sim") ? "sim" : e.matches(".kotak-peta, .kotak-misi, .kotak-latihan, .kotak-kunci, .kotak-mandiri") ? "sendiri"
          : e.querySelector(":scope figure img, :scope > img") && !e.matches(".oto, .kotak") ? "gambar" : e.matches(".oto") ? "maskot" : "teks";
        e.classList.add("mk-b"); B.push({ e, j, h2, h3 });
      }
    };
    jalan(main, null, null);
    B.forEach((b) => { if (b.e.matches("details")) { b.lipat = true; b.awal = b.e.open; } });
  }
  // contoh soal: soal dan penyelesaiannya dipisahkan saat masuk, lalu dikembalikan persis seperti semula saat keluar
  function pisahkan() {
    B.filter((b) => b.j === "contoh").forEach((b) => {
      const isi = b.e.querySelector(".kotak-isi"), A = [...isi.children], k = A.findIndex((x) => { const s = x.querySelector("strong"); return s && /^(Penyelesaian|Solution)/.test(teks(s)) && teks(x).startsWith(teks(s)); });
      if (k < 1) return;
      const soal = el("div", "mk-soal"), jawab = el("div", "mk-jawab"); isi.insertBefore(soal, A[0]); A.slice(0, k).forEach((x) => soal.append(x)); A.slice(k).forEach((x) => jawab.append(x)); isi.append(jawab);
      const t = el("button", "mk-buka", T("Tampilkan penyelesaian", "Show the solution")); t.type = "button"; t.onclick = () => buka(b); isi.insertBefore(t, jawab); b.jawab = jawab;
    });
  }
  function satukan() {
    B.forEach((b) => { if (!b.jawab) return; [...b.e.querySelectorAll(".mk-soal, .mk-jawab")].forEach((w) => w.replaceWith(...w.childNodes)); b.e.querySelector(".mk-buka").remove(); b.e.classList.remove("mk-terbuka"); b.jawab = null; });
  }
  const lewati = (b) => b.h2 && /^(sec-mandiri|daftar-pustaka|bibliography|references|selanjutnya|next-in)/.test(b.h2.id);
  const tertutup = (b) => (b.lipat ? !b.e.open : b.jawab && !b.e.classList.contains("mk-terbuka"));
  function buka(b) { if (b.lipat) b.e.open = true; else b.e.classList.add("mk-terbuka"); ukur(L[kini]); if (b.jawab && hal.length > 1 && b.jawab.getBoundingClientRect().top > main.getBoundingClientRect().top + main.clientHeight * 0.55) keHalaman(1); }

  // ---------- 2. menyusun layar ----------
  const judulKotak = (b) => { const j = b.e.querySelector(".kotak-judul .kotak-teks") || b.e.querySelector(".kotak-judul"); if (!j) return ""; const c = j.cloneNode(true); c.querySelectorAll(".kotak-ikon").forEach((x) => x.remove()); return c.innerHTML.trim(); };
  function pasang(s) { // menampilkan satu layar
    B.forEach((b, i) => b.e.classList.toggle("mk-on", s.b.includes(i)));
    const G = s.b.filter((i) => B[i].j === "gambar"), X = s.b.filter((i) => B[i].j !== "gambar");
    const img = G.length === 1 && B[G[0]].e.querySelector("img"), rasio = img && img.naturalHeight ? img.naturalWidth / img.naturalHeight : 1;
    let dua = G.length === 1 && X.length > 0 && rasio < 3.2 && innerWidth > 900 && X.every((i) => !B[i].e.querySelector("table, pre, .sim"));
    document.body.dataset.mk = s.jenis; main.classList.toggle("mk-berveko", s.jenis === "visual" && s.b.length > 1); main.classList.toggle("mk-veko-saja", s.b.length === 1 && B[s.b[0]].j === "maskot"); B.forEach((b) => { b.e.style.gridRow = ""; });
    const samping = (ya) => { main.classList.toggle("mk-dua", ya); main.classList.toggle("mk-tunggal", G.length > 0 && !ya); main.style.gridTemplateRows = ya ? `repeat(${X.length}, min-content) 1fr` : ""; if (G.length) B[G[0]].e.style.gridRow = ya ? `1 / span ${X.length + 1}` : ""; };
    const lebarTunggal = () => { for (let t = 540; t >= 180; t -= 30) { main.style.setProperty("--tg", t * K + "px"); if (muat()) return t * K * rasio; } return 0; };
    samping(dua); if (dua && rasio > 1.6) { const w = B[G[0]].e.getBoundingClientRect().width; samping(false); const bawah2 = Math.min(lebarTunggal(), main.clientWidth - 128 * K); if (bawah2 < w * 1.12) samping(true); } else if (G.length && !dua) lebarTunggal();
  }
  // besar dasar mengikuti ukuran jendela; outerWidth dan outerHeight tidak berubah saat halaman diperbesar, jadi zoom tetap terasa
  const skala = () => { K = Math.max(0.9, Math.min(1.6, (window.outerWidth || innerWidth) / 1366, (window.outerHeight || innerHeight) / 780)); document.documentElement.style.setProperty("--mk-k", K.toFixed(3)); };
  const muat = () => { rapatRumus(); return main.scrollHeight <= main.clientHeight + 2; };
  function rapatRumus() { // rumus yang lebih lebar daripada kolomnya dikecilkan, supaya tidak terpotong
    const R = [...main.querySelectorAll('.mk-on mjx-container[display="true"]')]; R.forEach((e) => { if (e.mkAsal === undefined) e.mkAsal = e.style.fontSize; e.style.fontSize = e.mkAsal; });
    const L = R.map((e) => { const w = e.closest("p, li, td, div"), i = e.querySelector("mjx-math"); return [i ? i.getBoundingClientRect().width : 0, w ? w.clientWidth : 0]; });
    R.forEach((e, k) => { const [a, b] = L[k]; if (b > 40 && a > b) e.style.fontSize = Math.max(45, (parseFloat(getComputedStyle(e).fontSize) / parseFloat(getComputedStyle(e.parentElement).fontSize)) * 98 * b / a).toFixed(1) + "%"; });
  }
  function susun() {
    skala();
    const sauh = L.length && L[kini] ? (L[kini].b.length ? L[kini].b[0] : -1) : null; L = [{ jenis: "sampul", b: [], h2: null, h3: null }];
    main.classList.add("mk-ukur"); main.classList.remove("mk-rapat", "mk-tanya"); main.style.fontSize = main.style.paddingTop = main.style.paddingBottom = ""; let s = null;
    const tutup = () => { if (s && s.b.length) L.push(s); s = null; };
    B.forEach((b, i) => {
      const beda = !s || s.h2 !== b.h2 || s.h3 !== b.h3, jenis = { contoh: "contoh", giat: "giat", sim: "sim", sendiri: "sendiri", visual: "visual", kartu: "kartu" }[b.j], buka2 = b.h2 && !b.h3 && !L.some((x) => x.h2 === b.h2) && (!s || s.h2 !== b.h2) && !lewati(b);
      if (jenis === "visual" && buka2) { tutup(); s = { jenis: "pembatas", b: [i], h2: b.h2, h3: b.h3 }; tutup(); return; }
      if (jenis === "kartu" && s && s.b.length && !beda) { const a = s.b[s.b.length - 1]; if (B[a].j === "teks" && B[a].e.matches("p") && teks(B[a].e).length < 170) { s.b.pop(); tutup(); s = { jenis, b: [a, i], h2: b.h2, h3: b.h3 }; tutup(); return; } }
      const a0 = L[L.length - 1]; const lanjut = b.j === "teks" && b.e.matches("p") && b.e.querySelector('mjx-container[display="true"]') && a0.b.length === 1 && B[a0.b[0]].j === "visual" && !/[.?!”"]$/.test(teks(B[a0.b[0]].e.querySelector(".visual-teks")));
      if (lanjut && !s && a0.jenis === "pembatas" && a0.h2 === b.h2 && !b.h3) { a0.b.push(i); return; }
      if ((b.j === "maskot" || lanjut) && !s && a0.jenis === "visual" && a0.h2 === b.h2 && a0.h3 === b.h3 && a0.b.length === 1 && B[a0.b[0]].e.matches(".visual-samping")) { a0.b.push(i); pasang(a0); main.style.fontSize = 22 * K + "px"; const bisa = muat(); main.style.fontSize = ""; if (bisa) return; a0.b.pop(); }
      if (jenis) { tutup(); s = { jenis, b: [i], h2: b.h2, h3: b.h3 }; tutup(); return; }
      if (beda) { tutup(); s = { jenis: "biasa", b: [], h2: b.h2, h3: b.h3 }; }
      // paragraf pembuka subbab menjadi layar pembatas berwarna gelap
      if (b.h2 && !b.h3 && !L.some((x) => x.h2 === b.h2) && !s.b.length && b.e.tagName === "P" && !lewati(b)) { s.jenis = "pembatas"; s.b.push(i); tutup(); return; }
      // gambar bernomor tidak berbagi layar dengan kotak yang sudah punya gambar pendamping sendiri
      const punya = (k) => B[k].j === "teks" && B[k].e.querySelector(".visual");
      if ((b.j === "gambar" && s.b.some(punya)) || (punya(i) && s.b.some((k) => B[k].j === "gambar"))) { tutup(); s = { jenis: "biasa", b: [], h2: b.h2, h3: b.h3 }; }
      s.b.push(i); if (s.b.length === 1) return;
      pasang(s); if (muat()) return;
      if (s.b.length === 2 && (B[s.b[0]].j === "maskot" || teks(B[s.b[0]].e).length < 170)) { main.style.fontSize = 20.5 * K + "px"; main.classList.add("mk-rapat"); const bisa = muat(); main.style.fontSize = ""; main.classList.remove("mk-rapat"); if (bisa) return; }
      // tidak muat: blok ini pindah ke layar baru; kalimat yang berakhir dengan titik dua ikut pindah bersama isinya
      s.b.pop(); let ikut = []; const semua = s.b.slice();
      if (b.j === "gambar") for (let k = 1; k <= semua.length - 1; k++) { pasang({ jenis: "biasa", b: [...semua.slice(k), i], h2: s.h2, h3: s.h3 }); if (muat()) { ikut = semua.slice(k); s.b = semua.slice(0, k); break; } }
      if (!ikut.length) while (s.b.length > 1 && /:$/.test(teks(B[s.b[s.b.length - 1]].e))) ikut.unshift(s.b.pop());
      // blok yang memang lebih panjang dari satu layar tetap ditemani kalimat pengantarnya
      if (!ikut.length && s.b.length === 1 && teks(B[s.b[0]].e).length < 170) { pasang({ jenis: "biasa", b: [i], h2: s.h2, h3: s.h3 }); if (!muat()) { s.b.push(i); tutup(); return; } }
      const h2 = s.h2, h3 = s.h3; tutup(); s = { jenis: "biasa", b: [...ikut, i], h2, h3 };
    });
    tutup();
    for (let k = 1; k < L.length; k++) { // sisa satu kalimat pendek digabung dengan blok sebelumnya
      const a = L[k - 1], x = L[k]; if (a.jenis !== "biasa" || x.jenis !== "biasa" || a.h2 !== x.h2 || a.h3 !== x.h3 || a.b.length < 2 || x.b.length > 1 || B[x.b[0]].j !== "teks" || teks(B[x.b[0]].e).length > 170) continue;
      const pindah = a.b[a.b.length - 1]; if (/:$/.test(teks(B[a.b[a.b.length - 2]].e))) continue;
      pasang({ ...x, b: [pindah, ...x.b] }); if (!muat()) continue; a.b.pop(); x.b.unshift(pindah);
    }
    main.classList.remove("mk-ukur");
    // subbab yang dilewati saat mengajar tidak ikut dihitung
    let no = 0; L.forEach((x) => { x.lewati = x.b.length > 0 && !!lewati(B[x.b[0]]); x.no = x.lewati ? 0 : ++no; }); jumlah = no;
    if (sauh !== null) kini = Math.max(0, sauh < 0 ? 0 : L.findIndex((x) => x.b.includes(sauh)));
  }

  // ---------- 3. menampilkan ----------
  function tampil(k) {
    kini = Math.max(0, Math.min(L.length - 1, k)); const s = L[kini], b0 = s.b.length ? B[s.b[0]] : null; main.style.fontSize = main.style.paddingTop = main.style.paddingBottom = ""; main.classList.remove("mk-rapat", "mk-tanya"); pasang(s); main.scrollTop = 0;
    let kecil = s.h2 ? (s.h2.no ? s.h2.no + "&ensp;" : "") + s.h2.judul : T("Bab ", "Chapter ") + nomorBab.textContent, besar = s.h3 ? s.h3.judul : s.h2 ? s.h2.judul : judulBab.innerHTML, menit = "";
    if (!s.h3 && s.h2) kecil = T("Bab ", "Chapter ") + nomorBab.textContent + "&ensp;" + judulBab.innerHTML;
    if (s.jenis === "contoh" || s.jenis === "giat" || s.jenis === "sendiri") {
      const j = judulKotak(b0), m = j.match(/^(.*?)\s*\((?:sekitar |about )?(\d+)\s*(menit|min)[^)]*\)$/); besar = m ? m[1] : j; if (m) menit = m[2] + " " + T("menit", "min");
      const c = besar.match(/^((?:Contoh|Example) [\d.]+) \((.*)\)$/); kecil = s.h2 ? (s.h2.no ? s.h2.no + "&ensp;" : "") + s.h2.judul : kecil; if (c) { besar = c[2]; kecil = c[1]; }
      const g = besar.match(/^(Kegiatan kelas|Coba Sendiri|Class activity|Try It Yourself): (.*)$/i); if (g) { kecil = g[1]; besar = g[2][0].toUpperCase() + g[2].slice(1); }
    }
    if (s.jenis === "pembatas") kecil = s.h2.no; if (s.jenis === "kartu") besar = B[s.b[s.b.length - 1]].e.dataset.judul || besar;
    document.body.classList.toggle("mk-bergambar", s.jenis === "pembatas"); document.body.dataset.lambang = s.jenis === "pembatas" && b0.j !== "visual" ? (/cek paham|check/i.test(s.h2.judul) ? "cek" : /latihan|exercise|practice/i.test(s.h2.judul) ? "latihan" : "umum") : "";
    if (s.jenis === "sampul") { kecil = T("Sistem Tertanam dan Sensor, Bab ", "Embedded Systems and Sensors, Chapter ") + nomorBab.textContent; besar = judulBab.innerHTML; }
    atas.innerHTML = `<div><p class="mk-kecil">${kecil}</p><p class="mk-judul" role="heading" aria-level="1">${besar}</p></div>${menit ? `<span class="mk-menit">${menit}</span>` : ""}`;
    const J = atas.querySelector(".mk-judul"), blok = atas.firstElementChild; if (!["sampul", "pembatas"].includes(s.jenis)) for (let f = parseFloat(getComputedStyle(J).fontSize); blok.offsetHeight > 96 * K && f > 20; ) { f -= 3; J.style.fontSize = f + "px"; }
    const geser = () => { main.style.paddingTop = s.jenis === "pembatas" ? blok.getBoundingClientRect().bottom + 30 * K + "px" : ""; }; document.body.style.removeProperty("--pf"); document.body.style.removeProperty("--pj"); geser();
    if (s.jenis === "sampul") { J.style.fontSize = ""; for (let f = parseFloat(getComputedStyle(J).fontSize); f > 34 && (J.scrollWidth > J.clientWidth + 1 || J.offsetHeight > 330 * K); ) { f -= 4; J.style.fontSize = f + "px"; } }
    if (s.jenis === "pembatas") for (let f = 25; f >= 15 && !muat(); f -= 2) { document.body.style.setProperty("--pf", f + "px"); document.body.style.setProperty("--pj", Math.max(26, f * 1.85) + "px"); geser(); }
    bawah.querySelector(".mk-no").textContent = s.no ? s.no + " / " + jumlah : ""; bawah.querySelector(".mk-maju").disabled = kini === L.length - 1; bawah.querySelector(".mk-mundur").disabled = kini === 0;
    bawah.querySelector(".mk-bar i").style.width = (100 * kini / Math.max(1, L.length - 1)).toFixed(1) + "%";
    try { localStorage.setItem(KUNCI, String(s.b.length ? s.b[0] : -1)); } catch (e) { /* tanpa penyimpanan, posisi tidak diingat */ }
    s.b.forEach((i) => { const m = B[i].e.matches(".sim") ? B[i].e : B[i].e.querySelector(".sim"); if (m) paskan(m); });
    ukur(s);
  }
  // besar tulisan mengikuti banyaknya isi: layar yang isinya sedikit memakai tulisan lebih besar, layar yang padat dirapatkan
  function ukur(s) {
    const tutup2 = s.b.some((i) => B[i].jawab && !B[i].e.classList.contains("mk-terbuka")); main.classList.toggle("mk-tanya", tutup2); main.style.paddingBottom = ""; main.querySelectorAll(".mk-jawab").forEach((x) => { x.style.minHeight = ""; }); tirai.style.height = "0"; main.scrollTop = 0; hal = [0]; kh = 0; pas = false; main.style.removeProperty("--gk"); main.style.removeProperty("--gj");
    const U = { biasa: [31, 28], sendiri: [29, 27], contoh: tutup2 ? [35, 31, 28] : [28], visual: [27.5], kartu: [27.5], giat: s.b.some((i) => B[i].e.querySelector(".sim")) ? [] : [29, 27] }[s.jenis];
    if (U) {
      let bisa = false; for (const f of [...U, 25, 23.5, 22, 20.5, 19.5]) { main.style.fontSize = f * K + "px"; main.classList.toggle("mk-rapat", f < 23); if (muat()) { bisa = true; break; } }
      if (!bisa && main.querySelector(".mk-on.kotak .visual-samping, .mk-on .kotak-isi > .visual-samping") && !main.querySelector(".mk-on.kotak-contoh")) for (const k of [0.8, 0.65, 0.5]) { main.style.setProperty("--gk", k); main.style.fontSize = 21 * K + "px"; main.classList.add("mk-rapat"); if (muat()) { bisa = true; break; } }
      const pg = !bisa && main.querySelector(".mk-on .sim, .mk-on.sim"); // sisa yang sedikit dihabiskan dengan mengecilkan simulasinya
      if (pg && main.scrollHeight - main.clientHeight < main.clientHeight * 0.16) { const z0 = pg.style.zoom, z = parseFloat(z0) || 1; for (let k = 0.95; k >= 0.75; k -= 0.05) { pg.style.zoom = (z * k).toFixed(3); window.dispatchEvent(new Event("resize")); if (muat()) { bisa = true; break; } } if (!bisa) { pg.style.zoom = z0; window.dispatchEvent(new Event("resize")); } }
      if (!bisa) { // dibagi per halaman: dipilih ukuran terbesar yang halamannya paling sedikit
        const N = [23.5, 22, 20.5].map((f) => { main.style.fontSize = f * K + "px"; main.classList.toggle("mk-rapat", f < 23); hal = [0]; bagi(true); return { f, n: hal.length }; }), t = Math.min(...N.map((x) => x.n)), p = N.find((x) => x.n === t); main.style.fontSize = p.f * K + "px"; main.classList.toggle("mk-rapat", p.f < 23); hal = [0];
      }
    }
    main.querySelectorAll(".mk-on pre").forEach((e) => { e.style.fontSize = ""; for (let f = 21 * K; f >= 15 * K && e.scrollWidth > e.clientWidth + 1; f--) e.style.fontSize = f + "px"; });
    const kode = [...main.querySelectorAll(".mk-on pre")]; if (kode.length && !muat()) { const A = kode.map((e) => parseFloat(getComputedStyle(e).fontSize)); let bisa = false; for (let f = Math.min(...A) - 1; f >= 15 * K; f--) { kode.forEach((e) => { e.style.fontSize = f + "px"; }); if (muat()) { bisa = true; break; } } if (!bisa) kode.forEach((e, i) => { e.style.fontSize = A[i] + "px"; }); }
    bagi(); petunjuk();
  }
  // isi yang lebih panjang dari satu layar dibagi per halaman, dan baris yang terpotong di bawah ditutup
  let U0 = [];
  function bagi(hitung) {
    main.style.removeProperty("--gj"); pas = false; if (muat()) return; const y0 = main.getBoundingClientRect().top + main.clientTop, H = main.clientHeight, utuh = ".mk-soal, .oto, .sim, figure:not(:has(table)), pre, .visual-bawah .visual-gambar", pilih = "tr, p, li, .kotak-judul, " + utuh;
    const kepala = (e) => { const t = e.closest("tbody") && e.closest("table"); return t && t.tHead ? t.tHead.getBoundingClientRect().height : 0; };
    U0 = [...main.querySelectorAll(".mk-on :is(" + pilih + "), .mk-on:is(" + pilih + ")")].filter((e) => (e.matches(utuh) || !e.querySelector(pilih)) && !e.closest("thead") && !e.parentElement.closest(utuh) && e.getBoundingClientRect().height > 0).map((e) => { const r = e.getBoundingClientRect(); return { a: r.top - y0, z: r.bottom - y0, k: kepala(e), baris: e.tagName === "TR", kode: e.tagName === "PRE" }; }).sort((a, b) => a.a - b.a);
    let awal = 0; const jw = main.querySelector(".mk-on.mk-terbuka .mk-jawab"), gb = jw && jw.querySelector(":scope > .visual-samping .visual-gambar");
    if (U0.length && Math.max(...U0.map((x) => x.z)) <= H + 2 && !main.querySelector(".mk-on .sim")) {
      const r = gb && gb.querySelector("img").getBoundingClientRect(), k = r ? (H - 10 * K - (r.top - y0)) / r.height : 1; if (k >= 1) { pas = true; return; }
      if (k >= 0.6) { main.style.setProperty("--gj", k.toFixed(3)); pas = true; return; }
    }
    if (jw) { const t = jw.getBoundingClientRect().top - y0, b = gb ? gb.getBoundingClientRect().bottom - y0 : 0; if (t > H * 0.42 || b > H) { awal = t + 14 * K; hal.push(awal); } }
    for (let n = 0; n < 12; n++) { const u = U0.find((x) => x.z > awal + H - 6 * K && x.a > awal + (x.kode && x.z - x.a > H * 0.6 ? H * 0.4 : 40 * K)); if (!u) break; const lompat = Math.max(awal + 60 * K, u.a - u.k - (u.baris ? 0 : 6 * K)); awal = lompat > awal + H - 20 * K ? awal + H * 0.82 : lompat; hal.push(awal); }
    if (hitung) return;
    const kurang = Math.max(0, hal[hal.length - 1] + H - main.scrollHeight), g = main.querySelector(".mk-on .mk-jawab:has(> .visual-samping)"); if (g) g.style.minHeight = g.offsetHeight + kurang + "px"; else main.style.paddingBottom = 24 * K + kurang + "px"; tutupi();
  }
  function tutupi() {
    const H = main.clientHeight, y = hal[kh], z = Math.max(0, ...U0.filter((x) => x.z <= y + H - 6 * K + 1 && x.z > y).map((x) => x.z)), ada = kh < hal.length - 1 && U0.some((x) => x.a < y + H && x.z > y + H - 6 * K); tirai.style.height = ada && z > y ? Math.max(0, y + H - z - 1) + "px" : "0";
    const g = main.querySelector(".mk-on .mk-jawab > .visual-samping .visual-gambar"); tirai.style.right = g ? Math.max(0, innerWidth - g.getBoundingClientRect().left + 8) + "px" : "0";
  }
  const keHalaman = (k) => { kh = Math.max(0, Math.min(hal.length - 1, k)); main.scrollTop = hal[kh]; tutupi(); petunjuk(); };
  // simulasi diperkecil atau diperbesar supaya utuh dalam satu layar
  function paskan(m) {
    m.style.zoom = ""; m.classList.remove("mk-panggung"); m.querySelectorAll(".mk-peraga").forEach((x) => x.classList.remove("mk-peraga")); const ulang = () => window.dispatchEvent(new Event("resize")); ulang(); if (innerWidth <= 1000) return;
    const ada = main.clientHeight - 50 * K, P = [...m.children].find((e) => !e.matches(".sim-head, .sim-options, ol, table") && (e.offsetHeight >= 230 || e.matches(".mk-gambar")) && e.offsetWidth <= 600 && e.querySelector("svg, canvas"));
    if (P) { // layar kerja di kiri dan pengaturnya di kanan, supaya gambarnya besar
      const w = P.offsetWidth; m.classList.add("mk-panggung"); P.classList.add("mk-peraga"); m.style.setProperty("--peraga", w + "px"); m.style.setProperty("--barisan", String(m.children.length));
      for (let z = 1.5 * K; z >= 0.6; z -= 0.04) { m.style.zoom = z.toFixed(3); ulang(); if (m.getBoundingClientRect().height <= ada && m.offsetWidth - w - 70 >= 250) return; }
      m.classList.remove("mk-panggung"); P.classList.remove("mk-peraga"); m.style.zoom = ""; ulang();
    }
    if (m.getBoundingClientRect().height * 0.6 > ada) return; // peraga yang memang panjang tetap terbaca dan digulir
    for (let z = 1.35 * K; z >= 0.5; z -= 0.05) { m.style.zoom = z.toFixed(3); ulang(); if (m.getBoundingClientRect().height <= ada && muat()) return; }
  }
  const sisa = () => (pas ? false : hal.length > 1 ? kh < hal.length - 1 : main.scrollHeight - main.clientHeight - main.scrollTop > 6);
  function petunjuk() { bawah.classList.toggle("mk-ada-sisa", sisa()); }
  const loncat = (arah) => { let k = kini + arah; const dalam = L[kini].lewati; while (L[k] && L[k].lewati && !dalam) k += arah; if (L[k]) tampil(k); };
  function maju() {
    const b = L[kini].b.map((i) => B[i]).find(tertutup); if (b) return buka(b);
    if (hal.length > 1 && kh < hal.length - 1) return keHalaman(kh + 1); if (hal.length < 2 && sisa()) return main.scrollBy({ top: main.clientHeight * 0.8, behavior: "smooth" }); loncat(1);
  }
  function mundur() { if (kh > 0) return keHalaman(kh - 1); if (main.scrollTop > 6) return main.scrollTo({ top: 0, behavior: "smooth" }); loncat(-1); }

  // ---------- 4. bilah dan daftar isi ----------
  function buatBilah() {
    atas = el("div", "mk-atas"); bawah = el("div", "mk-bawah"); daftar = el("div", "mk-daftar"); tirai = el("div", "mk-tirai"); daftar.hidden = true;
    bawah.innerHTML = `<div class="mk-bar"><i></i></div><button type="button" class="mk-isi">${T("Daftar isi", "Contents")}</button><span class="mk-lanjut">${T("Masih ada lanjutannya di bawah", "More below")}</span><span class="mk-jam"></span><span class="mk-no"></span>
      <button type="button" class="mk-mundur" aria-label="${T("Layar sebelumnya", "Previous screen")}">←</button><button type="button" class="mk-maju" aria-label="${T("Layar berikutnya", "Next screen")}">→</button><button type="button" class="mk-keluar">${T("Keluar", "Exit")}</button>`;
    document.body.append(atas, bawah, tirai, daftar);
    bawah.querySelector(".mk-maju").onclick = maju; bawah.querySelector(".mk-mundur").onclick = mundur; bawah.querySelector(".mk-keluar").onclick = keluar; bawah.querySelector(".mk-isi").onclick = () => (daftar.hidden ? bukaDaftar() : (daftar.hidden = true));
    const jam = () => { const d = new Date(); bawah.querySelector(".mk-jam").textContent = String(d.getHours()).padStart(2, "0") + "." + String(d.getMinutes()).padStart(2, "0"); }; jam(); setInterval(jam, 10000);
    main.addEventListener("scroll", () => { if (hal.length > 1 && Math.abs(main.scrollTop - hal[kh]) > 3) { tirai.style.height = "0"; const y = main.scrollTop + 4; kh = hal.filter((h) => h <= y).length - 1; } petunjuk(); }, { passive: true });
  }
  function bukaDaftar() {
    const S = []; L.forEach((x, k) => { if (x.h2 && !S.some((s) => s.h2 === x.h2)) S.push({ h2: x.h2, k, lewati: x.lewati, sub: [] }); const s = S[S.length - 1]; if (s && x.h3 && !s.sub.some((q) => q.h3 === x.h3)) s.sub.push({ h3: x.h3, k }); });
    daftar.innerHTML = `<div class="mk-daftar-isi"><p class="mk-daftar-judul">${T("Bab ", "Chapter ")}${nomorBab.textContent}. ${judulBab.innerHTML}</p><ul><li><button type="button" data-k="0">${T("Awal bab", "Start of the chapter")}</button></li>` +
      S.map((s) => `<li><button type="button" data-k="${s.k}">${s.h2.no ? `<b>${s.h2.no}</b> ` : ""}${s.h2.judul}${s.lewati ? ` <small>${T("dilewati saat mengajar", "skipped in class")}</small>` : ""}</button>${s.sub.length ? `<ul>${s.sub.map((q) => `<li><button type="button" data-k="${q.k}">${q.h3.judul}</button></li>`).join("")}</ul>` : ""}</li>`).join("") + "</ul></div>";
    daftar.querySelectorAll("button").forEach((t) => { t.onclick = () => { daftar.hidden = true; tampil(Number(t.dataset.k)); }; const k = Number(t.dataset.k); if (k === kini) t.setAttribute("aria-current", "true"); });
    daftar.onclick = (e) => { if (e.target === daftar) daftar.hidden = true; }; daftar.hidden = false; (daftar.querySelector("[aria-current]") || daftar.querySelector("button")).focus();
  }

  // ---------- 5. masuk dan keluar ----------
  function blokDiLayar() { if (scrollY < 260) return -1; const i = B.findIndex((b) => b.e.getBoundingClientRect().bottom > 120); return i; }
  // layar kelas selalu terang: lembar gaya gelap dimatikan selama Mode Kelas, lalu dinyalakan lagi saat keluar
  let tadiGelap = false;
  function terang(ya) {
    const c = document.body.classList; if (ya ? !c.contains("quarto-dark") : !tadiGelap) return; tadiGelap = ya;
    document.querySelectorAll("link.quarto-color-alternate").forEach((l) => { l.disabled = ya; }); c.toggle("quarto-dark", !ya); c.toggle("quarto-light", ya);
  }
  function masuk(mulai) {
    if (aktif) return; if (!siap) { daftarBlok(); buatBilah(); siap = true; } pisahkan();
    const awal = mulai === undefined ? blokDiLayar() : mulai; aktif = true; terang(true); document.documentElement.classList.add("mk-html"); document.body.classList.add("mk"); L = []; susun();
    tampil(awal < 0 ? 0 : Math.max(0, L.findIndex((x) => x.b.includes(awal))));
    main.querySelectorAll("img").forEach((x) => { x.loading = "eager"; if (!x.complete) x.addEventListener("load", () => { clearTimeout(tr); tr = setTimeout(() => { if (aktif) { susun(); tampil(kini); } }, 120); }, { once: true }); });
    const m = window.MathJax && window.MathJax.startup && window.MathJax.startup.promise; if (m) m.then(() => setTimeout(() => { if (aktif) { susun(); tampil(kini); } }, 300));
  }
  function keluar() {
    if (!aktif) return; const s = L[kini], b = s.b.length ? B[s.b[0]].e : main; aktif = false; satukan(); terang(false); daftar.hidden = true; document.documentElement.classList.remove("mk-html"); document.body.classList.remove("mk", "mk-bergambar"); delete document.body.dataset.mk;
    main.classList.remove("mk-dua", "mk-tunggal", "mk-rapat", "mk-berveko", "mk-veko-saja", "mk-tanya"); main.style.gridTemplateRows = main.style.paddingTop = main.style.paddingBottom = main.style.fontSize = ""; delete document.body.dataset.lambang; hal = [0]; kh = 0; tirai.style.height = "0"; main.querySelectorAll(".mk-panggung, .mk-peraga").forEach((x) => x.classList.remove("mk-panggung", "mk-peraga")); main.querySelectorAll(".sim").forEach((m) => { m.style.zoom = ""; }); main.querySelectorAll("pre").forEach((e) => { e.style.fontSize = ""; }); main.querySelectorAll("mjx-container").forEach((e) => { if (e.mkAsal !== undefined) e.style.fontSize = e.mkAsal; }); B.forEach((x) => { if (x.lipat) x.e.open = x.awal; }); B.forEach((x) => { x.e.classList.remove("mk-on"); x.e.style.gridRow = ""; });
    if (document.fullscreenElement) document.exitFullscreen(); const u = new URL(location.href); if (u.searchParams.has("kelas")) { u.searchParams.delete("kelas"); history.replaceState(null, "", u); }
    window.dispatchEvent(new Event("resize")); setTimeout(() => window.scrollTo({ top: s.b.length ? b.getBoundingClientRect().top + scrollY - 90 : 0, behavior: "instant" }), 60);
  }
  document.addEventListener("keydown", (e) => {
    if (!aktif || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === "Escape") { e.preventDefault(); if (!daftar.hidden) daftar.hidden = true; else keluar(); return; }
    if (!daftar.hidden || e.target.closest(".sim, input, select, textarea, summary, [contenteditable]")) return;
    const pakaiTombol = e.target.closest("button, a");
    if (["ArrowRight", "PageDown"].includes(e.key) || ((e.key === " " || e.key === "Enter") && !pakaiTombol)) { e.preventDefault(); maju(); }
    else if (["ArrowLeft", "PageUp"].includes(e.key)) { e.preventDefault(); mundur(); }
    else if (e.key === "Home") { e.preventDefault(); tampil(0); }
  });
  // tautan ke bagian lain di bab ini pindah layar; tautan ke bab lain dibuka di tab baru supaya posisi mengajar tidak hilang
  main.addEventListener("click", (e) => {
    const a = aktif && e.target.closest("a[href]"); if (!a) return; const u = new URL(a.href, location.href);
    if (u.origin + u.pathname !== location.origin + location.pathname) { a.target = "_blank"; a.rel = "noopener"; return; }
    const t = u.hash && document.getElementById(decodeURIComponent(u.hash.slice(1))); if (!t) return; e.preventDefault(); e.stopPropagation();
    let i = B.findIndex((b) => b.e.contains(t) || b.e === t); if (i < 0) i = B.findIndex((b) => t.contains(b.e)); if (i >= 0) tampil(L.findIndex((x) => x.b.includes(i)));
  }, true);
  let tr, lebar = innerWidth, tinggi = innerHeight; window.addEventListener("resize", () => { if (!aktif || (innerWidth === lebar && innerHeight === tinggi)) return; lebar = innerWidth; tinggi = innerHeight; clearTimeout(tr); tr = setTimeout(() => { susun(); tampil(kini); }, 220); });

  // ---------- 6. tombol di halaman ----------
  const css = document.createElement("link"); css.rel = "stylesheet"; css.href = dasar + "kelas.css"; document.head.append(css);
  const tombol = el("button", "mk-tombol", T("Mode Kelas", "Classroom mode")); tombol.type = "button"; tombol.title = T("Tampilkan isi bab layar demi layar, untuk dijelaskan di depan kelas", "Show the chapter screen by screen, for teaching in class");
  tombol.onclick = () => { const p = document.documentElement.requestFullscreen; if (p) p.call(document.documentElement).catch(() => {}); masuk(); }; main.querySelector("#title-block-header").append(tombol);
  if (/[?&]kelas\b/.test(location.search)) css.addEventListener("load", () => { let m = -1; try { m = Number(localStorage.getItem(KUNCI) ?? -1); } catch (e) { /* mulai dari awal */ } masuk(m); });
})();
