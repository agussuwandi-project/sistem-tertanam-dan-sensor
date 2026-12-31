/* Alat interaktif Bab 9 — Buku Ajar Sistem Tertanam dan Sensor. Tanpa pustaka luar.
   Pemakaian: <div class="sim" data-sim="termostat|papankeadaan"></div>  (data-benih="7" untuk soal yang tetap, dipakai saat menguji) */
(function () {
  "use strict";
  const EN = (document.documentElement.lang || "").toLowerCase().startsWith("en"), T = (id, en) => (EN ? en : id);
  const K = { navy: "#21346B", teal: "#0E8C6E", red: "#C2413A", ink: "#1D2333", abu: "#5A6072", garis: "#D5DAE8", emas: "#D9A03A", biru: "#2F6FE4" };
  const angka = (x, d = 1, tetap = false) => { let s = (Math.round(x * 10 ** d) / 10 ** d).toFixed(d); if (!tetap && s.includes(".")) s = s.replace(/0+$/, "").replace(/\.$/, ""); const [a, b] = s.replace("-", "−").split("."); return a.replace(/\B(?=(\d{3})+(?!\d))/g, EN ? "," : ".") + (b ? (EN ? "." : ",") + b : ""); };
  const kepala = (j, s) => `<div class="sim-head"><div class="sim-title">${j}</div><div class="sim-sub">${s}</div></div>`;
  const tulis = (x, y, s, w = K.ink, u = 18, a = "middle") => `<text x="${x}" y="${y}" text-anchor="${a}" font-size="${u}" font-weight="700" fill="${w}">${s}</text>`;

  /* ---------- 1. Laboratorium termostat ---------- */
  const ATAS = 37.5;
  function kotak(P, h, tau) {   // satu langkah tiap detik; 2.500 J tiap derajat, 1,7 W tiap derajat selisih, ruangan 27 °C
    let t = ATAS - h / 2, s = t, on = false; const M = [], N = [];
    for (let d = 0; d < 6 * 3600; d++) {
      const lama = on; if (h === 0) on = s < ATAS; else if (s >= ATAS) on = false; else if (s < ATAS - h) on = true;
      if (on && !lama) N.push(d);
      if (d >= 5 * 3600) M.push([t, on]);
      t += ((on ? P : 0) - 1.7 * (t - 27)) / 2500; s = tau ? s + (t - s) / tau : t;
    }
    const A = N.filter((d) => d > 3600), siklus = A.length > 1 ? 3600 * (A.length - 1) / (A[A.length - 1] - A[0]) : 0;
    return { M, siklus, lo: Math.min(...M.map((x) => x[0])), hi: Math.max(...M.map((x) => x[0])), hari: siklus ? 1e5 / siklus / 24 : Infinity };
  }
  function termostat(root) {
    let P = 24, h = 0.5, tau = 0; const q = (s) => root.querySelector(s), pil = (k, L) => `<span>${L.map(([v, s]) => `<button class="sim-btn lt-pil" type="button" data-${k}="${v}">${s}</button>`).join("")}</span>`;
    root.innerHTML = kepala(T("Laboratorium Termostat", "The Thermostat Laboratory"), T("Ambang atasnya tetap 37,5 °C. Grafiknya menunjukkan satu jam.", "The upper threshold stays at 37.5 °C. The graph shows one hour."))
      + `<div class="lt-svg mk-gambar" data-g></div><div class="lt-baris"><span>${T("Pemanas", "Heater")}</span>${pil("p", [[24, "24 W"], [36, "36 W"], [60, "60 W"]])}</div><div class="lt-baris"><span>${T("Sensor", "Sensor")}</span>${pil("t", [[0, T("cepat", "fast")], [60, T("60 detik", "60 seconds")], [120, T("120 detik", "120 seconds")]])}</div><div class="sim-options"><label>${T("Jarak ambang", "Gap")} <input type="range" min="0" max="20" value="5" data-h> <b data-th></b></label></div><div class="sim-readout" aria-live="polite" data-r></div>`;
    function g() {
      const H = kotak(P, h, tau), X = (d) => 62 + d / 3600 * 556, Y = (s) => 196 - (s - 34) / 6 * 176, n = H.M.length; let kotak2 = "", i = 0;
      while (i < n) { let j = i; while (j < n && H.M[j][1] === H.M[i][1]) j++; if (H.M[i][1]) kotak2 += `M${X(i).toFixed(1)} 246h${Math.max((j - i) / 3600 * 556, .4).toFixed(1)}v-28h-${Math.max((j - i) / 3600 * 556, .4).toFixed(1)}z`; i = j; }
      const bawah = ATAS - h, garis = (s, w) => `<path d="M62 ${Y(s).toFixed(1)} H618" stroke="${w}" stroke-width="2.4" stroke-dasharray="9 6"/>`;
      q("[data-g]").innerHTML = `<svg viewBox="0 0 640 306" role="img" aria-label="${T("Grafik suhu dan keadaan pemanas selama satu jam", "Graph of the temperature and the heater state for one hour")}">`
        + garis(ATAS, K.red) + tulis(54, Y(ATAS) + 6, angka(ATAS), K.red, 18, "end") + (h ? garis(bawah, K.biru) : "") + (h >= .6 ? tulis(54, Y(bawah) + 6, angka(bawah), K.biru, 18, "end") : "")
        + `<path d="${H.M.filter((_, d) => d % 6 === 0).map((x, d) => `${d ? "L" : "M"}${X(d * 6).toFixed(1)} ${Y(x[0]).toFixed(1)}`).join("")}" fill="none" stroke="${K.navy}" stroke-width="4" stroke-linejoin="round"/>`
        + `<path d="${kotak2}" fill="${K.emas}"/><path d="M62 246 H618" stroke="${K.ink}" stroke-width="2.6"/>` + tulis(62, 212, T("pemanas menyala", "heater on"), "#8A5A10", 17, "start") + [0, 20, 40, 60].map((m) => tulis(X(m * 60), 268, m)).join("") + tulis(340, 296, T("menit", "minutes"), K.abu, 17) + `</svg>`;
      q("[data-th]").textContent = angka(h, 1, true) + " °C"; root.querySelectorAll("[data-p]").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.p === P))); root.querySelectorAll("[data-t]").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.t === tau)));
      const umur = H.hari > 730 ? T(`${angka(H.hari / 365, 1)} tahun`, `${angka(H.hari / 365, 1)} years`) : T(`${angka(H.hari, H.hari < 20 ? 1 : 0)} hari`, `${angka(H.hari, H.hari < 20 ? 1 : 0)} days`);
      q("[data-r]").innerHTML = T(`Suhunya antara <b>${angka(H.lo, 1, true)}</b> dan <b>${angka(H.hi, 1, true)} °C</b>, jadi berayun ${angka(H.hi - H.lo, 1, true)} °C. Pemanas menyala <b>${angka(H.siklus, H.siklus < 100 ? 1 : 0)} kali</b> tiap jam. Relay dengan umur 100.000 kali bertahan sekitar <b>${umur}</b>.`, `The temperature stays between <b>${angka(H.lo, 1, true)}</b> and <b>${angka(H.hi, 1, true)} °C</b>, a swing of ${angka(H.hi - H.lo, 1, true)} °C. The heater turns on <b>${angka(H.siklus, H.siklus < 100 ? 1 : 0)} times</b> per hour. A relay with a life of 100,000 operations lasts about <b>${umur}</b>.`)
        + (H.hi - ATAS > .25 ? T(` Suhunya melewati ambang atas sejauh ${angka(H.hi - ATAS, 1, true)} °C, karena sensornya terlambat.`, ` The temperature passes the upper threshold by ${angka(H.hi - ATAS, 1, true)} °C, because the sensor is late.`) : "");
      root.hasil = H;
    }
    q("[data-h]").addEventListener("input", (e) => { h = +e.target.value / 10; g(); }); root.querySelectorAll("[data-p]").forEach((b) => b.addEventListener("click", () => { P = +b.dataset.p; g(); })); root.querySelectorAll("[data-t]").forEach((b) => b.addEventListener("click", () => { tau = +b.dataset.t; g(); })); g();
    root.atur = (p, hh, t) => { P = p; h = hh; tau = t; g(); return root.hasil; };
  }

  /* ---------- 2. Papan keadaan ---------- */
  const NYALA = { PANASKAN: 1, MANUAL_NYALA: 1 }, NAMA = ["SIAGA", "PANASKAN", "MANUAL_NYALA", "MANUAL_MATI", "AMAN"];
  const bahaya = (s) => !s.sensor || s.pintu || s.suhu > 39;
  function putaran(s, tekan) {   // satu putaran loop(), sama dengan program di Praktik 2
    if (s.k !== "AMAN" && bahaya(s)) return "AMAN";
    switch (s.k) {
      case "SIAGA": return tekan ? "MANUAL_NYALA" : s.suhu < 37 ? "PANASKAN" : s.k;
      case "PANASKAN": return tekan ? "MANUAL_NYALA" : s.suhu >= 37.5 ? "SIAGA" : s.k;
      case "MANUAL_NYALA": return tekan ? "MANUAL_MATI" : s.k;
      case "MANUAL_MATI": return tekan ? "SIAGA" : s.k;
      default: return tekan && !bahaya(s) ? "SIAGA" : s.k;
    }
  }
  function kirim(s, ev) {   // mengembalikan keadaan baru dan jejaknya
    s = { ...s }; if (typeof ev === "number") s.suhu = ev; else if (ev === "buka") s.pintu = true; else if (ev === "tutup") s.pintu = false; else if (ev === "cabut") s.sensor = false; else if (ev === "pasang") s.sensor = true;
    const J = []; let tekan = ev === "tombol"; for (let i = 0; i < 6; i++) { const b = putaran(s, tekan); if (b === s.k) break; s.k = b; J.push(b); tekan = false; } return [s, J];
  }
  const namaEv = (e) => typeof e === "number" ? T(`suhu ${angka(e, 1, true)} °C`, `temperature ${angka(e, 1, true)} °C`) : ({ tombol: T("tombol ditekan", "button pressed"), buka: T("pintu dibuka", "door opened"), tutup: T("pintu ditutup", "door closed"), cabut: T("kabel sensor dicabut", "sensor wire pulled out"), pasang: T("kabel sensor dipasang", "sensor wire put back") })[e];
  function acakan(benih) { let a = benih >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function buatSoal(r) {
    const pilih = (L) => L[Math.floor(r() * L.length)];
    for (;;) {
      const awal = { k: pilih(["SIAGA", "PANASKAN", "MANUAL_NYALA", "MANUAL_MATI"]), suhu: 37.2, pintu: false, sensor: true }; let s = { ...awal }; const E = [], L = []; let ubah = 0, lalu = null;
      for (let i = 0; i < 4; i++) { const C = ["tombol", "tombol", 36.8, 37.6, s.pintu ? "tutup" : "buka", ...(s.sensor ? (r() < .4 ? ["cabut"] : []) : ["pasang"])].filter((e) => !(typeof e === "number" && (e === s.suhu || !s.sensor))); const e = pilih(C); const [b, J] = kirim(s, e); if (J.length) ubah++; s = b; E.push(e); L.push(J.length ? J : [s.k]); lalu = e; }
      if (ubah >= 3 && lalu) return { awal, E, L, akhir: s.k };
    }
  }
  function papan(root) {
    let s = { k: "SIAGA", suhu: 37.2, pintu: false, sensor: true }, soal = null, benih = root.dataset.benih ? +root.dataset.benih : Math.floor(Math.random() * 1e9), pesan = ""; const q = (x) => root.querySelector(x);
    root.innerHTML = kepala(T("Papan Keadaan", "The State Board"), T("Kirim kejadian ke kotak penetas, lalu lihat keadaannya berpindah.", "Send events to the hatching box, and watch its state move."))
      + `<div class="lt-svg mk-gambar" data-g></div><div class="sim-readout" aria-live="polite" data-r style="min-height:3.2em"></div><div class="sim-options" data-e style="gap:.4rem"></div><div class="sim-options"><button class="sim-btn" type="button" data-soal>${T("Soal acak", "Random question")}</button><button class="sim-btn" type="button" data-ulang>${T("Ulang dari SIAGA", "Restart from SIAGA")}</button></div><div data-q aria-live="polite" style="margin-top:.6rem;line-height:1.6"></div>`;
    const P = { SIAGA: [104, 122], PANASKAN: [340, 122], MANUAL_NYALA: [340, 288], MANUAL_MATI: [104, 288], AMAN: [548, 205] };
    function gambar() {
      const pn = (x1, y1, x2, y2, w) => { const L = Math.hypot(x2 - x1, y2 - y1), u = (x2 - x1) / L, v = (y2 - y1) / L, bx = x2 - u * 15, by = y2 - v * 15; return `<path d="M${x1} ${y1}L${bx.toFixed(1)} ${by.toFixed(1)}" stroke="${w}" stroke-width="4.5" fill="none"/><path d="M${x2} ${y2}L${(bx - v * 9).toFixed(1)} ${(by + u * 9).toFixed(1)}L${(bx + v * 9).toFixed(1)} ${(by - u * 9).toFixed(1)}z" fill="${w}"/>`; };
      let g = `<rect x="14" y="46" width="420" height="318" rx="16" fill="#FAFBFF" stroke="${K.red}" stroke-width="2.6" stroke-dasharray="9 6"/>` + pn(168, 104, 272, 104, "#A66A12") + pn(272, 140, 168, 140, K.navy) + pn(340, 190, 340, 220, K.biru) + pn(272, 288, 168, 288, K.biru) + pn(104, 224, 104, 188, K.biru) + pn(150, 168, 290, 242, K.biru) + pn(434, 205, 480, 205, K.red) + `<path d="M548 141 V20 H104 V30" stroke="${K.teal}" stroke-width="4.5" fill="none" stroke-linejoin="round"/>` + pn(104, 28, 104, 58, K.teal);
      NAMA.forEach((n) => { const [x, y] = P[n], kini = n === s.k, w = n === "AMAN" ? K.red : n.startsWith("MANUAL") ? K.biru : K.teal, B = n.startsWith("MANUAL") ? ["MANUAL_", n.slice(7)] : [n]; g += `<circle cx="${x}" cy="${y}" r="${kini ? 62 : 56}" fill="${kini ? w : "#EEF1FA"}" stroke="${w}" stroke-width="${kini ? 0 : 4}"/>` + (kini && NYALA[n] ? `<circle cx="${x}" cy="${y}" r="65" fill="none" stroke="#F2B84B" stroke-width="7"/>` : "") + B.map((t, i) => tulis(x, y + 6 + (i - (B.length - 1) / 2) * 21, t, kini ? "#fff" : K.ink, 17)).join(""); });
      q("[data-g]").innerHTML = `<svg viewBox="0 0 640 372" role="img" aria-label="${T("Diagram keadaan, yang aktif", "State diagram, active state")} ${s.k}">${g}</svg>`;
      const on = NYALA[s.k]; q("[data-r]").innerHTML = `${pesan ? pesan + "<br>" : ""}${T("Keadaan", "State")} <b>${s.k}</b>, ${on ? T("pemanas <b>menyala</b>", "heater <b>on</b>") : T("pemanas <b>mati</b>", "heater <b>off</b>")}. ${T("Suhu", "Temperature")} ${s.sensor ? angka(s.suhu, 1, true) + " °C" : "nan"}, ${s.pintu ? T("pintu terbuka", "door open") : T("pintu tertutup", "door closed")}.`;
      q("[data-e]").innerHTML = [36.8, 37.2, 37.6, 39.5, "tombol", s.pintu ? "tutup" : "buka", s.sensor ? "cabut" : "pasang"].map((e) => `<button class="sim-btn" type="button" style="padding:.35rem .75rem" data-ev="${e}">${namaEv(e)}</button>`).join("");
      q("[data-e]").querySelectorAll("[data-ev]").forEach((b) => b.addEventListener("click", () => { const e = isNaN(+b.dataset.ev) ? b.dataset.ev : +b.dataset.ev; terima(e); const f = q(`[data-ev="${b.dataset.ev}"]`); if (f) f.focus({ preventScroll: true }); }));
    }
    function sebab() { return !s.sensor ? T("sensornya tidak sah", "the sensor is not valid") : s.pintu ? T("pintunya masih terbuka", "the door is still open") : T("suhunya di atas 39,0 °C", "the temperature is above 39.0 °C"); }
    function terima(e) {
      const lama = s.k, [b, J] = kirim(s, e); s = b; const nm = namaEv(e), N = nm[0].toUpperCase() + nm.slice(1);
      pesan = J.length ? `${N}: ${[lama, ...J].join(T(" ke ", " to "))}.` : lama === "AMAN" && e === "tombol" ? T(`${N}, tetapi tetap AMAN karena ${sebab()}.`, `${N}, but it stays in AMAN because ${sebab()}.`) : lama === "AMAN" && !bahaya(s) ? T(`${N}. Bahayanya sudah hilang, tetapi AMAN menunggu tombol.`, `${N}. The danger is gone, but AMAN waits for the button.`) : T(`${N}. Keadaannya tidak berubah.`, `${N}. The state does not change.`); gambar();
    }
    function tanya() {
      soal = buatSoal(acakan(benih)); benih = (benih * 48271 + 11) % 2147483647; const w = q("[data-q]");
      w.innerHTML = T(`Kotak berada di <b>${soal.awal.k}</b> dengan suhu 37,2 °C. Kejadiannya berturut-turut: ${soal.E.map(namaEv).join("; ")}. Di mana keadaan akhirnya?`, `The box is in <b>${soal.awal.k}</b> at 37.2 °C. The events are, in order: ${soal.E.map(namaEv).join("; ")}. What is the final state?`) + `<div class="sim-options">${NAMA.map((n) => `<button class="sim-btn" type="button" data-j="${n}">${n}</button>`).join("")}</div><div data-h></div>`;
      w.querySelectorAll("[data-j]").forEach((b) => b.addEventListener("click", () => { const ok = b.dataset.j === soal.akhir; w.querySelector("[data-h]").innerHTML = ok ? `<b style="color:#0B5C49">${T("Benar.", "Correct.")}</b> ${T("Jejaknya", "The trail")}: ${soal.E.map((e, i) => `${namaEv(e)}, ${soal.L[i].join(T(" lalu ", " then "))}`).join("; ")}.` : `<b style="color:#A3302A">${T("Belum tepat.", "Not yet.")}</b> ${T("Telusuri satu kejadian demi satu kejadian, dan ingat bahwa AMAN menunggu tombol.", "Trace one event at a time, and remember that AMAN waits for the button.")}`; }));
    }
    q("[data-soal]").addEventListener("click", tanya); q("[data-ulang]").addEventListener("click", () => { s = { k: "SIAGA", suhu: 37.2, pintu: false, sensor: true }; pesan = ""; gambar(); }); gambar(); root.kirim = (e) => { terima(e); return s.k; }; root.soal = () => soal;
  }
  window.__otomasi = { kotak, kirim, buatSoal, acakan };
  const ALAT = { termostat, papankeadaan: papan };
  function init() { Object.keys(ALAT).forEach((k) => document.querySelectorAll(`.sim[data-sim="${k}"]`).forEach((r) => { r.classList.add("lt"); ALAT[k](r); })); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
