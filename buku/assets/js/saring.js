/* Alat interaktif Bab 10 — Buku Ajar Sistem Tertanam dan Sensor. Tanpa pustaka luar.
   Pemakaian: <div class="sim" data-sim="labfilter|penjagadata"></div>  (data-benih="7" untuk soal yang tetap, dipakai saat menguji) */
(function () {
  "use strict";
  const EN = (document.documentElement.lang || "").toLowerCase().startsWith("en"), T = (id, en) => (EN ? en : id);
  const K = { navy: "#21346B", teal: "#0E8C6E", red: "#C2413A", ink: "#1D2333", abu: "#5A6072", garis: "#E3E7F1", emas: "#A66A12", biru: "#2F6FE4", titik: "#A9B2C8" };
  const angka = (x, d = 1, tetap = false) => { let s = (Math.round(x * 10 ** d) / 10 ** d).toFixed(d); if (!tetap && s.includes(".")) s = s.replace(/0+$/, "").replace(/\.$/, ""); const [a, b] = s.replace("-", "−").split("."); return a.replace(/\B(?=(\d{3})+(?!\d))/g, EN ? "," : ".") + (b ? (EN ? "." : ",") + b : ""); };
  const kepala = (j, s) => `<div class="sim-head"><div class="sim-title">${j}</div><div class="sim-sub">${s}</div></div>`;
  const tulis = (x, y, s, w = K.ink, u = 18, a = "middle") => `<text x="${x}" y="${y}" text-anchor="${a}" font-size="${u}" font-weight="700" fill="${w}">${s}</text>`;
  const acakan = (b) => { let s = b % 2147483647 || 1; return () => (s = (s * 48271) % 2147483647) / 2147483647; };
  const normal = (r) => Math.sqrt(-2 * Math.log(r())) * Math.cos(2 * Math.PI * r());

  /* ---------- filter ---------- */
  const rata = (D, n) => D.map((_, i) => { const w = D.slice(Math.max(0, i - n + 1), i + 1); return w.reduce((a, b) => a + b, 0) / w.length; });
  const median = (D, n) => D.map((_, i) => { const w = D.slice(Math.max(0, i - n + 1), i + 1).sort((a, b) => a - b); return w[Math.floor(w.length / 2)]; });
  const ema = (D, n) => { const a = 2 / (n + 1); let y = D[0]; return D.map((v, i) => (y += i ? a * (v - y) : 0)); };
  const FILTER = { rata, median, ema };
  const MED = { 1: 1, 3: .6698, 5: .5355, 7: .4587, 9: .4075, 11: .3704, 13: .3418, 15: .3189 };   // simpangan baku median n bilangan normal
  const sisa = (f, n) => (f === "median" ? MED[n] : 1 / Math.sqrt(n));   // Sifat 10.1; untuk EMA dengan alfa = 2 : (n + 1), Sifat 10.7 memberi nilai yang sama
  function data(k) {
    const r = acakan(77), s = k === "derau" ? 5 : 1.6;
    return Array.from({ length: 60 }, (_, i) => { const kecil = Math.max(-2.2, Math.min(2.2, normal(r))) * s; if (k === "kucing" && (i === 20 || i === 40 || i === 41)) return 12 + kecil / 4; if (k === "betah" && i >= 25 && i < 30) return 12 + kecil / 4; if (k === "padam" && i >= 25) return 12 + kecil / 4; return 60 + kecil; });
  }
  function labfilter(root) {
    let k = "derau", f = "rata", n = 5, benih = +(root.dataset.benih || Math.floor(Math.random() * 1e6) + 1), soal = null; const q = (s) => root.querySelector(s), pil = (d, L) => `<span>${L.map(([v, s]) => `<button class="sim-btn lt-pil" type="button" data-${d}="${v}">${s}</button>`).join("")}</span>`;
    root.innerHTML = kepala(T("Laboratorium Filter", "The Filter Laboratory"), T("Terang di kandang, satu bacaan setiap detik. Pintu tertutup di bawah 30 persen.", "The light at the coop, one reading per second. The door closes below 30 percent."))
      + `<div class="lt-svg mk-gambar" data-g></div><div class="lt-baris"><span>${T("Keadaan", "Situation")}</span>${pil("k", [["derau", T("derau", "noise")], ["kucing", T("kucing lewat", "cat walks by")], ["betah", T("kucing betah", "cat stays")], ["padam", T("lampu padam", "light goes out")]])}</div><div class="lt-baris"><span>${T("Filter", "Filter")}</span>${pil("f", [["rata", T("rata-rata", "average")], ["median", "median"], ["ema", "EMA"]])}</div><div class="sim-options"><label>${T("Lebar jendela", "Window width")} <input type="range" min="1" max="15" step="2" value="5" data-n></label><b data-tn style="white-space:nowrap"></b></div><div class="sim-readout" aria-live="polite" data-r></div><div class="sim-options"><button class="sim-btn" type="button" data-soal>${T("Soal baru", "New question")}</button></div><div class="sim-readout" aria-live="polite" data-q hidden></div>`;
    function g() {
      const D = data(k), Y_ = FILTER[f](D, n), X = (i) => 62 + i / 59 * 556, Y = (v) => 226 - v / 80 * 200, w = { rata: K.biru, median: K.teal, ema: K.emas }[f];
      q("[data-g]").innerHTML = `<svg viewBox="0 0 640 286" role="img" aria-label="${T("Grafik data mentah dan hasil filter selama satu menit", "Graph of the raw data and the filtered result for one minute")}">` + [0, 20, 40, 60, 80].map((v) => `<path d="M62 ${Y(v)} H618" stroke="${v ? K.garis : K.ink}" stroke-width="${v ? 2 : 2.6}"/>` + tulis(54, Y(v) + 6, v, K.ink, 17, "end")).join("")
        + `<path d="M62 ${Y(30)} H618" stroke="${K.red}" stroke-width="2.4" stroke-dasharray="9 6"/>` + D.map((v, i) => `<circle cx="${X(i).toFixed(1)}" cy="${Y(v).toFixed(1)}" r="4" fill="${K.titik}"/>`).join("") + `<path d="${Y_.map((v, i) => `${i ? "L" : "M"}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join("")}" fill="none" stroke="${w}" stroke-width="4.5" stroke-linejoin="round"/>`
        + [0, 20, 40, 60].map((s) => tulis(62 + s / 60 * 556, 250, s)).join("") + tulis(340, 278, T("detik", "seconds"), K.abu, 17) + `</svg>`;
      q("[data-tn]").textContent = f === "ema" ? `n = ${n}, α = ${angka(2 / (n + 1), 2)}` : `n = ${n}`; root.querySelectorAll("[data-k]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.k === k))); root.querySelectorAll("[data-f]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.f === f)));
      const s = Math.round(sisa(f, n) * 100), lo = Math.min(...Y_), kapan = Y_.findIndex((v) => v < 30); let t = `${T("Sisa derau", "Noise left")} <b>${s}%</b>. `;
      if (k === "kucing" || k === "betah") t += T(`Hasil terendahnya <b>${angka(lo, 0)} persen</b>, jadi pintunya <b>${lo < 30 ? "tertutup karena kucing" : "tetap terbuka"}</b>.`, `The lowest result is <b>${angka(lo, 0)} percent</b>, so the door <b>${lo < 30 ? "closes because of the cat" : "stays open"}</b>.`);
      else if (k === "padam") t += T(`Lampu padam pada detik ke-25. Filter mengetahuinya <b>${kapan - 25} detik</b> kemudian.`, `The light goes out at second 25. The filter finds out <b>${kapan - 25} ${kapan - 25 === 1 ? "second" : "seconds"}</b> later.`);
      else t += f === "rata" ? T(`Itu sama dengan 1 : √${n}, sesuai Sifat 10.1.`, `That equals 1 : √${n}, as in Property 10.1.`) : f === "ema" ? T(`Itu sama dengan √(α : (2 − α)), sesuai Sifat 10.7.`, `That equals √(α : (2 − α)), as in Property 10.7.`) : T("Bandingkan dengan rata-rata pada lebar yang sama.", "Compare it with the average at the same width.");
      q("[data-r]").innerHTML = t;
    }
    function tanya() {
      soal = buatSoal(acakan(benih)); benih = (benih * 48271 + 11) % 2147483647; const w = q("[data-q]"); w.hidden = false;
      w.innerHTML = `${soal.tanya}<div class="sim-options">${soal.P.map((p, i) => `<button class="sim-btn" type="button" data-j="${i}">${p}</button>`).join("")}</div><div data-h></div>`;
      w.querySelectorAll("[data-j]").forEach((b) => b.addEventListener("click", () => { const ok = +b.dataset.j === soal.benar; w.querySelector("[data-h]").innerHTML = ok ? `<b style="color:#0B5C49">${T("Benar.", "Correct.")}</b> ${soal.bahas}` : `<b style="color:#A3302A">${T("Belum tepat.", "Not yet.")}</b> ${soal.petunjuk}`; }));
    }
    root.querySelectorAll("[data-k]").forEach((b) => b.addEventListener("click", () => { k = b.dataset.k; g(); })); root.querySelectorAll("[data-f]").forEach((b) => b.addEventListener("click", () => { f = b.dataset.f; g(); }));
    q("[data-n]").addEventListener("input", (e) => { n = +e.target.value; g(); }); q("[data-soal]").addEventListener("click", tanya); g(); root.soal = () => soal; root.atur = (a, b, c) => { k = a; f = b; n = c; g(); };
  }
  function buatSoal(r) {
    const pilih = (L) => L[Math.floor(r() * L.length)], j = Math.floor(r() * 3); let tanya, benar, salah, bahas, petunjuk, sat = "";
    if (j === 0) {
      const akar = pilih([2, 3, 4, 5]), h = pilih([0.2, 0.4, 0.5, 1.5, 2]), s = h * akar; benar = akar * akar; salah = [akar, akar * 2, benar * 2, benar + 5];
      tanya = T(`Derau sebuah sensor ${angka(s)} cm. Berapa lebar jendela rata-rata supaya tinggal ${angka(h)} cm?`, `The noise of a sensor is ${angka(s)} cm. How wide must the averaging window be to leave ${angka(h)} cm?`); bahas = `${angka(s)} : ${angka(h)} = ${akar}, ${T("lalu", "then")} ${akar}² = ${benar}.`; petunjuk = T("Bagi deraunya dahulu, lalu kuadratkan (Sifat 10.1).", "Divide the noise first, then square it (Property 10.1).");
    } else if (j === 1) {
      const c = pilih([1, 2, 3, 4, 5, 6]); benar = 2 * c + 1; salah = [c + 2 === benar ? c : c + 2, 2 * c - 1, 2 * c + 3, 2 * c + 5].filter((v) => v > 0);
      tanya = T(`Gangguan terpanjang mengisi ${c} bacaan berturut-turut. Berapa lebar jendela median yang paling kecil yang masih tahan?`, `The longest disturbance fills ${c} consecutive ${c === 1 ? "reading" : "readings"}. What is the smallest median window that still copes?`); bahas = `(${benar} − 1) : 2 = ${c}.`; petunjuk = T("Gangguannya harus kurang dari separuh jendela (Sifat 10.2).", "The disturbance must fill less than half of the window (Property 10.2).");
    } else {
      const n = pilih([5, 9, 11, 21, 31]), t = pilih([0.1, 0.2, 0.5, 1, 2]), d = (n - 1) / 2 * t; benar = d; salah = [n * t, d / 2, d * 3, d + t * 4]; sat = T(" detik", " s");
      tanya = T(`Sensor dibaca setiap ${angka(t)} detik dan disaring dengan rata-rata ${n} bacaan. Berapa lama keterlambatannya?`, `A sensor is read every ${angka(t)} s and filtered with an average of ${n} readings. How long is the delay?`); bahas = `(${n} − 1) : 2 · ${angka(t)} = ${angka(d, 2)}${sat}.`; petunjuk = T("Pakai Sifat 10.3: kurangi 1, bagi 2, lalu kalikan jarak bacaannya.", "Use Property 10.3: subtract 1, divide by 2, then multiply by the time between readings.");
    }
    const beda = (a, b) => angka(a, 2) === angka(b, 2), S = []; salah.forEach((v) => { if (!beda(v, benar) && !S.some((x) => beda(x, v)) && S.length < 3) S.push(v); });
    const P = [benar, ...S].sort((a, b) => a - b); return { tanya, P: P.map((v) => angka(v, 2) + sat), benar: P.indexOf(benar), bahas, petunjuk, jenis: j };
  }

  /* ---------- 2. Penjaga data ---------- */
  const N = 10, BAWAH = 5, ATAS = 45, LOMPAT = 2, BERTAHAN = 3, UMUR = 5;
  function mulai() { const j = []; for (let i = 0; i < N; i++) j.push(37.2); return { t: 0, k: "SIAGA", j, suhu: 37.2, sah: 37.2, calon: null, ulang: 0, umur: 0, sebab: "", M: [], benda: 37.2, cabut: false, senggol: 0, tolak: 0, dari: "" }; }
  const ratarata = (L) => L.reduce((a, b) => a + b, 0) / L.length;
  function periksa(s, x) {
    if (x === -127) return "terputus"; if (x < BAWAH || x > ATAS) return "rentang"; if (Math.abs(x - s.sah) <= LOMPAT) { s.ulang = 0; return ""; }
    s.ulang = s.ulang > 0 && Math.abs(x - s.calon) <= LOMPAT ? s.ulang + 1 : 1; s.calon = x; if (s.ulang < BERTAHAN) return "melompat"; s.ulang = 0; s.j = []; return "";
  }
  function langkah(s, urut, der) {   // satu detik, satu bacaan
    s.t++; const x = s.cabut || s.senggol > 0 ? -127 : Math.round((s.benda + der) * 10) / 10; if (s.senggol > 0) s.senggol--;
    if (urut === "periksa") { s.sebab = periksa(s, x); if (!s.sebab) { s.sah = x; s.umur = 0; s.j.push(x); if (s.j.length > N) s.j.shift(); s.suhu = ratarata(s.j); } else s.umur++; }
    else { s.j.push(x); if (s.j.length > N) s.j.shift(); const y = ratarata(s.j); if (y < BAWAH || y > ATAS) { s.sebab = "rentang"; s.umur++; } else { s.sebab = ""; s.umur = 0; s.suhu = y; s.sah = y; } }
    if (s.sebab) s.tolak++; const lama = s.k; if (s.k !== "AMAN") { if (s.umur >= UMUR) s.k = "AMAN"; else if (s.suhu > 39) s.k = "AMAN"; else if (s.k === "SIAGA" && s.suhu < 37) s.k = "PANASKAN"; else if (s.k === "PANASKAN" && s.suhu >= 37.5) s.k = "SIAGA"; }
    s.dari = lama; s.M.push([x, s.suhu, s.sebab, s.k]); if (s.M.length > 30) s.M.shift(); return s;
  }
  function penjaga(root) {
    let s = mulai(), urut = "periksa", jalan = root.dataset.jeda === undefined, r = acakan(+(root.dataset.benih || 5)), pesan = ""; const q = (x) => root.querySelector(x);
    for (let i = 0; i < 12; i++) langkah(s, urut, (r() - .5) * .3);
    root.innerHTML = kepala(T("Penjaga Data", "The Data Guard"), T("Kotak penetas dengan rata-rata 10 bacaan. Satu bacaan setiap detik.", "The hatching box with an average of 10 readings. One reading per second."))
      + `<div class="lt-svg mk-gambar" data-g></div><div class="lt-baris"><span>${T("Urutan", "Order")}</span><span><button class="sim-btn lt-pil" type="button" data-u="periksa">${T("periksa dahulu", "check first")}</button><button class="sim-btn lt-pil" type="button" data-u="saring">${T("saring dahulu", "filter first")}</button></span></div><div class="sim-options" data-e></div><div class="sim-readout" data-r></div><div class="sim-options"><button class="sim-btn" type="button" data-jeda></button><button class="sim-btn" type="button" data-maju>${T("Maju 1 detik", "Step 1 second")}</button><button class="sim-btn" type="button" data-ulang>${T("Mulai lagi", "Start again")}</button></div>`;
    q("[data-e]").innerHTML = [["senggol", T("senggol kabel", "bump the wire")], ["cabut", ""], ["gelas", ""], ["tombol", T("tekan tombol", "press the button")]].map(([v, t]) => `<button class="sim-btn" type="button" style="padding:.35rem .75rem" data-ev="${v}">${t}</button>`).join("");
    function gambar() {
      const X = (i) => 70 + i * 13.6, Y = (v) => 206 - (v - 15) / 30 * 176, M = s.M; let g = [20, 30, 40].map((v) => `<path d="M62 ${Y(v)} H474" stroke="${K.garis}" stroke-width="2"/>` + tulis(54, Y(v) + 6, v, K.ink, 17, "end")).join("") + `<path d="M62 214 H474" stroke="${K.ink}" stroke-width="2.6"/>`;
      g += M.map((m, i) => (m[0] === -127 ? `<path d="M${X(i) - 5} 222l10 10m0 -10l-10 10" stroke="${K.red}" stroke-width="3.4" stroke-linecap="round"/>` : `<circle cx="${X(i)}" cy="${Y(m[0]).toFixed(1)}" r="4.4" fill="${m[2] && urut === "periksa" ? K.red : K.titik}"/>`)).join("") + `<path d="${M.map((m, i) => `${i ? "L" : "M"}${X(i)} ${Y(Math.max(15.5, m[1])).toFixed(1)}`).join("")}" fill="none" stroke="${K.biru}" stroke-width="4.5" stroke-linejoin="round"/>` + tulis(62, 258, T("× bacaan −127", "× reading −127"), K.red, 17, "start") + tulis(474, 258, T("30 detik terakhir", "last 30 seconds"), K.abu, 17, "end");
      const w = s.k === "AMAN" ? K.red : K.teal, on = s.k === "PANASKAN"; g += (on ? `<circle cx="560" cy="84" r="66" fill="#F2B84B"/>` : "") + `<circle cx="560" cy="84" r="58" fill="${w}"/>` + tulis(560, 90, s.k, "#fff", 17) + tulis(560, 182, T("umur data sah", "data age"), K.abu, 17) + `<rect x="500" y="194" width="120" height="16" rx="8" fill="#E8EBF3"/><rect x="500" y="194" width="${Math.min(1, s.umur / UMUR) * 120}" height="16" rx="8" fill="${s.umur >= UMUR ? K.red : K.emas}"/>` + tulis(560, 236, `${Math.min(s.umur, 99)} ${T("detik", "s")}`, K.ink, 18);
      q("[data-g]").innerHTML = `<svg viewBox="0 0 640 268" role="img" aria-label="${T("Grafik suhu dan keadaan sistem", "Graph of the temperature and the system state")}">${g}</svg>`;
      const x = M[M.length - 1][0], S = { terputus: T("ditolak, terputus", "rejected, disconnected"), rentang: T("ditolak, di luar rentang", "rejected, out of range"), melompat: T("ditolak, melompat", "rejected, jumped"), "": T("diterima", "accepted") };
      q("[data-r]").innerHTML = `${T("Bacaan terakhir", "Last reading")} ${x === -127 ? "−127" : angka(x, 1, true)} °C, <b>${S[s.sebab]}</b>. ${T("Suhu yang dipakai", "Temperature in use")} <b>${angka(s.suhu, 1, true)} °C</b>, ${on ? T("pemanas <b>menyala</b>", "heater <b>on</b>") : T("pemanas <b>mati</b>", "heater <b>off</b>")}.${pesan ? "<br>" + pesan : ""}`;
      q('[data-ev="cabut"]').textContent = s.cabut ? T("sambungkan kabel", "reconnect the wire") : T("cabut kabel", "unplug the wire"); q('[data-ev="gelas"]').textContent = s.benda > 35 ? T("pindah ke gelas sejuk", "move to a cool glass") : T("kembali ke kotak", "back to the box"); q("[data-jeda]").textContent = jalan ? T("Jeda", "Pause") : T("Jalankan", "Run"); root.querySelectorAll("[data-u]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.u === urut)));
    }
    const maju = () => { const l = s.k; langkah(s, urut, (r() - .5) * .3); if (s.k === "AMAN" && l !== "AMAN") pesan = s.umur >= UMUR ? T("Data sah yang terakhir sudah terlalu tua, jadi sistem masuk AMAN.", "The last valid reading is too old, so the system enters AMAN.") : T("Suhunya terlalu tinggi, jadi sistem masuk AMAN.", "The temperature is too high, so the system enters AMAN."); gambar(); };
    function terima(e) {
      pesan = ""; if (e === "senggol") s.senggol = 1; else if (e === "cabut") s.cabut = !s.cabut; else if (e === "gelas") s.benda = s.benda > 35 ? 30 : 37.2;
      else if (e === "tombol") { if (s.k !== "AMAN") pesan = T("Sistem tidak sedang AMAN, jadi tombol ini tidak mengubah apa pun.", "The system is not in AMAN, so this button changes nothing."); else if (s.umur > 0) pesan = T("Tetap AMAN, karena belum ada data yang sah.", "It stays in AMAN, because there is no valid reading yet."); else { s.k = "SIAGA"; pesan = T("Datanya sudah sah lagi, jadi sistem kembali ke SIAGA.", "The data is valid again, so the system returns to SIAGA."); } }
      if (e === "tombol" || (e === "cabut" && !s.cabut && s.k === "AMAN")) { if (e === "cabut") pesan = T("Kabel tersambung, tetapi AMAN menunggu tombol.", "The wire is connected, but AMAN waits for the button."); }
      gambar();
    }
    root.querySelectorAll("[data-ev]").forEach((b) => b.addEventListener("click", () => terima(b.dataset.ev))); root.querySelectorAll("[data-u]").forEach((b) => b.addEventListener("click", () => { urut = b.dataset.u; const c = s.cabut, bd = s.benda; s = mulai(); s.benda = bd; s.cabut = c; if (bd < 35) { s.j = s.j.map(() => bd); s.sah = s.suhu = bd; s.k = "PANASKAN"; } s.cabut = false; for (let i = 0; i < 12; i++) langkah(s, urut, (r() - .5) * .3); pesan = ""; gambar(); }));
    q("[data-jeda]").addEventListener("click", () => { jalan = !jalan; gambar(); }); q("[data-maju]").addEventListener("click", () => { jalan = false; maju(); }); q("[data-ulang]").addEventListener("click", () => { s = mulai(); for (let i = 0; i < 12; i++) langkah(s, urut, (r() - .5) * .3); pesan = ""; gambar(); });
    let tampak = true; if ("IntersectionObserver" in window) new IntersectionObserver((E) => { tampak = E[0].isIntersecting; }).observe(root); setInterval(() => { if (jalan && tampak && !document.hidden) maju(); }, 1000);
    gambar(); root.maju = () => { maju(); return s; }; root.terima = terima; root.henti = () => { jalan = false; gambar(); }; root.isi = () => s;
  }
  window.__saring = { rata, median, ema, sisa, data, buatSoal, acakan, langkah, mulai };
  const ALAT = { labfilter, penjagadata: penjaga };
  function init() { Object.keys(ALAT).forEach((k) => document.querySelectorAll(`.sim[data-sim="${k}"]`).forEach((r) => { r.classList.add("lt"); ALAT[k](r); })); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
