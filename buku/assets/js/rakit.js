/* Alat interaktif Bab 12 — Buku Ajar Sistem Tertanam dan Sensor. Tanpa pustaka luar.
   Pemakaian: <div class="sim" data-sim="pilihkabel|tidurpapan|detektifjalur"></div>
   data-benih="7" untuk urutan yang tetap */
(function () {
  "use strict";
  const EN = (document.documentElement.lang || "").toLowerCase().startsWith("en"), T = (id, en) => (EN ? en : id);
  const K = { navy: "#21346B", teal: "#0E8C6E", red: "#C2413A", ink: "#1D2333", abu: "#5A6072", garis: "#E3E7F1", emas: "#A66A12", biru: "#2F6FE4", titik: "#A9B2C8" };
  const angka = (x, d = 1, tetap = false) => { let s = (Math.round(x * 10 ** d + 1e-9) / 10 ** d).toFixed(d); if (!tetap && s.includes(".")) s = s.replace(/0+$/, "").replace(/\.$/, ""); const [a, b] = s.replace("-", "−").split("."); return a.replace(/\B(?=(\d{3})+(?!\d))/g, EN ? "," : ".") + (b ? (EN ? "." : ",") + b : ""); };
  const kepala = (j, s) => `<div class="sim-head"><div class="sim-title">${j}</div><div class="sim-sub">${s}</div></div>`;
  const tulis = (x, y, s, w = K.ink, u = 18, a = "middle") => `<text x="${x}" y="${y}" text-anchor="${a}" font-size="${u}" font-weight="700" fill="${w}">${s}</text>`;
  const acakan = (b) => { let s = b % 2147483647 || 1; return () => (s = (s * 48271) % 2147483647) / 2147483647; };
  const tombol = (d, t) => `<button class="sim-btn" type="button" data-${d}>${t}</button>`;
  const geser = (d, t, a, b, l, v) => `<div class="sim-options"><label>${t} <input type="range" min="${a}" max="${b}" step="${l}" value="${v}" data-${d}></label><b data-t${d} style="white-space:nowrap"></b></div>`;

  /* ---------- 1. Pilih kabel ---------- */
  const KABEL = [[28, .213, .7], [26, .134, 1.1], [24, .084, 1.7], [22, .053, 3.5], [20, .033, 5.5], [18, .021, 8]];   // AWG, ohm tiap meter, batas arus
  const JARAK = [.1, .2, .3, .5, .75, 1, 1.5, 2, 3, 4, 5, 6, 8, 10], RS = .02;
  function hitungKabel(V, I, L, awg, n) { const [, r, maks] = KABEL.find((k) => k[0] === awg), R = 2 * L * r + n * RS, h = I * R; return { r, maks, R, hilang: h, persen: h / V * 100, panas: I * h, okV: h <= .03 * V + 1e-9, okI: I <= maks + 1e-9 }; }
  function pilihkabel(root) {
    let V = 12, I = 2, j = 3, awg = 28, n = 4; const q = (x) => root.querySelector(x);
    root.innerHTML = kepala(T("Pilih Kabel", "Choose a Wire"), T("Tegangan yang sampai ke beban, dan dua batas yang harus dipenuhi. Setiap sambungan dianggap 20 mΩ.", "The voltage that reaches the load, and the two limits to meet. Each connection counts as 20 mΩ."))
      + `<div class="lt-baris"><span>${T("Catu daya", "Supply")}</span><span>${[5, 12].map((v) => `<button class="sim-btn lt-pil" type="button" data-v="${v}">${v} V</button>`).join("")}</span></div><div class="lt-baris"><span>AWG</span><span>${KABEL.map((k) => `<button class="sim-btn lt-pil" type="button" data-w="${k[0]}">${k[0]}</button>`).join("")}</span></div>`
      + geser("i", T("Arus beban", "Load current"), .1, 6, .1, I) + geser("l", T("Panjang satu arah", "Length one way"), 0, JARAK.length - 1, 1, j) + geser("n", T("Sambungan", "Connections"), 0, 8, 1, n)
      + `<div class="lt-svg mk-gambar" data-g></div><div class="sim-readout" aria-live="polite" data-r></div>`;
    function gambar() {
      const L = JARAK[j], h = hitungKabel(V, I, L, awg, n), habis = h.hilang >= V, sisa = Math.max(0, V - h.hilang), tebal = 3 + (28 - awg) * 1.35, panas = Math.min(1, I / h.maks / 1.6), w = h.okI ? K.navy : K.red; let g = "";
      g += `<rect x="10" y="46" width="104" height="92" rx="12" fill="${K.ink}"/>` + tulis(62, 100, `${V} V`, "#F2B84B", 24) + `<rect x="526" y="46" width="104" height="92" rx="12" fill="${K.emas}"/>` + tulis(578, 84, habis ? "0 V" : `${angka(sisa, 2)} V`, "#fff", 20) + tulis(578, 112, `${angka(I, 1)} A`, "#fff", 18);
      g += [70, 114].map((y) => `<path d="M114 ${y} H526" stroke="${w}" stroke-width="${tebal.toFixed(1)}"/>`).join("") + (h.okI ? "" : [190, 320, 450].map((x) => `<path d="M${x} 52 q8 -9 0 -18 q-8 -9 0 -18" fill="none" stroke="${K.red}" stroke-width="${(2 + 3 * panas).toFixed(1)}" stroke-linecap="round"/>`).join("")) + tulis(320, 98, `AWG ${awg}, ${angka(L, 2)} m`, K.abu, 17);
      const maks = Math.max(6, h.persen * 1.1), X = (p) => 20 + Math.min(1, p / maks) * 600; g += tulis(20, 176, T("tegangan yang hilang", "lost voltage"), K.ink, 17, "start") + tulis(620, 176, habis ? T("lebih dari 100%", "more than 100%") : `${angka(h.persen, 1)}%`, h.okV ? K.teal : K.red, 21, "end") + `<rect x="20" y="188" width="600" height="34" rx="8" fill="#EEF1F8"/><rect x="20" y="188" width="${Math.max(5, X(h.persen) - 20).toFixed(1)}" height="34" rx="8" fill="${h.okV ? K.teal : K.red}"/><path d="M${X(3).toFixed(1)} 182 V230" stroke="${K.emas}" stroke-width="4" stroke-dasharray="7 5"/>` + tulis(Math.min(596, X(3) + 6), 250, "3%", K.emas, 17, "start");
      q("[data-g]").innerHTML = `<svg viewBox="0 0 640 258" role="img" aria-label="${T("Catu daya di kiri, kabel pulang-pergi di tengah, beban di kanan, dan batang tegangan yang hilang", "The supply on the left, the wire out and back in the middle, the load on the right, and a bar for the lost voltage")}">${g}</svg>`;
      q("[data-ti]").textContent = `${angka(I, 1)} A`; q("[data-tl]").textContent = `${angka(L, 2)} m`; q("[data-tn]").textContent = n;
      const lolos = KABEL.filter((k) => { const c = hitungKabel(V, I, L, k[0], n); return c.okV && c.okI; }).map((k) => k[0]), cocok = lolos[0];
      q("[data-r]").innerHTML = (habis ? `<b style="color:#A3302A">${T("Hasil hitungnya melebihi catu dayanya.", "The result exceeds the supply.")}</b> ${T("Artinya arus sebesar itu tidak akan pernah mengalir di kabel ini.", "That means such a current will never flow through this wire.")}<br>` : "") + `V<sub>h</sub> = ${angka(I, 1)} · (2 · ${angka(L, 2)} · ${angka(h.r, 3)} + ${angka(n * RS, 2)}) = <b>${angka(h.hilang, 2)} V</b>. ` + (habis ? "" : T(`Panas di kabel dan sambungannya ${angka(h.panas, 2)} W. `, `Heat in the wire and connections: ${angka(h.panas, 2)} W. `))
        + `<br>${T("Batas tegangan 3%", "The 3% voltage limit")}: <b style="color:${h.okV ? "#0B5C49" : "#A3302A"}">${h.okV ? T("lolos", "passes") : T("tidak lolos", "fails")}</b>. ${T(`Batas arus ${angka(h.maks, 1)} A`, `The ${angka(h.maks, 1)} A current limit`)}: <b style="color:${h.okI ? "#0B5C49" : "#A3302A"}">${h.okI ? T("lolos", "passes") : T("tidak lolos", "fails")}</b>.<br>`
        + (cocok ? T(`Kabel paling tipis yang memenuhi keduanya: <b>AWG ${cocok}</b>.`, `The thinnest wire that meets both: <b>AWG ${cocok}</b>.`) : T("Tidak ada kabel di tabel yang memenuhi keduanya. Dekatkan catu dayanya, kurangi sambungannya, atau pakai tegangan yang lebih tinggi.", "No wire in the table meets both. Move the supply closer, use fewer connections, or use a higher voltage."));
      root.querySelectorAll("[data-v]").forEach((x) => x.setAttribute("aria-pressed", String(+x.dataset.v === V))); root.querySelectorAll("[data-w]").forEach((x) => x.setAttribute("aria-pressed", String(+x.dataset.w === awg)));
    }
    root.querySelectorAll("[data-v]").forEach((x) => x.addEventListener("click", () => { V = +x.dataset.v; gambar(); })); root.querySelectorAll("[data-w]").forEach((x) => x.addEventListener("click", () => { awg = +x.dataset.w; gambar(); }));
    q("[data-i]").addEventListener("input", (e) => { I = +e.target.value; gambar(); }); q("[data-l]").addEventListener("input", (e) => { j = +e.target.value; gambar(); }); q("[data-n]").addEventListener("input", (e) => { n = +e.target.value; gambar(); });
    gambar(); root.atur = (a, b, c, d, e) => { V = a; I = b; j = JARAK.indexOf(c); awg = d; n = e; gambar(); };
  }

  /* ---------- 2. Papan yang tidur ---------- */
  const SELANG = [1, 2, 3, 5, 10, 15, 20, 30, 45, 60];
  const rata = (tb, Ib, T_, It) => { const b = Math.min(tb, T_); return (b * Ib + (T_ - b) * It) / T_; }, umurJam = (C, I) => .7 * C / I;
  const lama = (jam) => (jam < 48 ? `${angka(jam, 0)} ${T("jam", "hours")}` : `${angka(jam / 24, jam < 480 ? 1 : 0)} ${T("hari", "days")}`);
  function tidurpapan(root) {
    let tb = 6, Ib = 130, k = 4, It = 4.7, C = 2600; const q = (x) => root.querySelector(x), P = [[100, T("tidak tidur", "never sleeps")], [4.7, T("pengembangan", "development")], [.13, T("hemat", "low-power")]];
    root.innerHTML = kepala(T("Papan yang Tidur", "The Sleeping Board"), T("Umur baterai untuk setiap jarak bangun, dengan faktor baterai 0,7.", "Battery life for each interval, with a battery factor of 0.7."))
      + `<div class="lt-baris"><span>${T("Papan", "Board")}</span><span>${P.map((p) => `<button class="sim-btn lt-pil" type="button" data-p="${p[0]}">${p[1]}</button>`).join("")}</span></div><div class="sim-options"><label>${T("Arus saat tidur", "Current while asleep")} <input type="number" min="0.01" max="200" step="0.01" value="${It}" data-it inputmode="decimal" style="width:4.6rem"> mA</label><label>${T("Baterai", "Battery")} <input type="number" min="100" max="50000" step="100" value="${C}" data-c inputmode="numeric" style="width:6.5rem"> mAh</label></div>`
      + geser("b", T("Lama bangun", "Time awake"), 1, 30, 1, tb) + geser("a", T("Arus saat bangun", "Current while awake"), 40, 240, 5, Ib) + geser("s", T("Jarak bangun", "Interval"), 0, SELANG.length - 1, 1, k)
      + `<div class="lt-svg mk-gambar" data-g></div><div class="sim-readout" aria-live="polite" data-r></div>`;
    function gambar() {
      const D = SELANG.map((m) => umurJam(C, rata(tb, Ib, m * 60, It)) / 24), maks = Math.max(...D) * 1.12, X = (m) => 74 + (m - 1) / 59 * 540, Y = (d) => 216 - d / maks * 176, m = SELANG[k], I = rata(tb, Ib, m * 60, It), jam = umurJam(C, I); let g = "";
      const langkah = [.1, .2, .5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000].find((s) => maks / s <= 4.6) || 10000; for (let d = 0; d <= maks; d += langkah) g += `<path d="M74 ${Y(d).toFixed(1)} H614" stroke="${K.garis}" stroke-width="2"/>` + tulis(66, Y(d) + 6, angka(d, langkah < 1 ? 1 : 0), K.abu, 17, "end");
      g += tulis(74, 22, T("umur baterai (hari)", "battery life (days)"), K.abu, 17, "start") + `<path d="M74 216 H614" stroke="${K.ink}" stroke-width="3"/>` + [1, 15, 30, 45, 60].map((v) => tulis(X(v), 240, v, K.ink, 17)).join("") + tulis(614, 262, T("jarak bangun (menit)", "interval (minutes)"), K.abu, 17, "end");
      let d = ""; for (let v = 1; v <= 60; v += .5) d += `${d ? "L" : "M"}${X(v).toFixed(1)} ${Y(umurJam(C, rata(tb, Ib, v * 60, It)) / 24).toFixed(1)}`; g += `<path d="${d}" fill="none" stroke="${K.navy}" stroke-width="5" stroke-linejoin="round"/><path d="M${X(m).toFixed(1)} ${Y(D[k]).toFixed(1)} V216" stroke="${K.emas}" stroke-width="3" stroke-dasharray="6 5"/><circle cx="${X(m).toFixed(1)}" cy="${Y(D[k]).toFixed(1)}" r="10" fill="${K.emas}" stroke="#fff" stroke-width="3"/>`;
      const kerja = tb * Ib, tidur = (m * 60 - tb) * It, f = kerja / (kerja + tidur); g += `<rect x="20" y="300" width="600" height="38" rx="8" fill="${K.biru}"/><path d="M28 300 H${(20 + Math.max(8, 600 * f)).toFixed(1)} V338 H28 a8 8 0 0 1 -8 -8 V308 a8 8 0 0 1 8 -8 Z" fill="${K.red}"/>` + tulis(20, 290, T(`bekerja ${angka(f * 100, 0)}%`, `working ${angka(f * 100, 0)}%`), K.red, 17, "start") + tulis(620, 290, T(`tidur ${angka(100 - Math.round(f * 100), 0)}%`, `sleeping ${angka(100 - Math.round(f * 100), 0)}%`), K.biru, 17, "end");
      q("[data-g]").innerHTML = `<svg viewBox="0 0 640 346" role="img" aria-label="${T("Kurva umur baterai terhadap jarak bangun, dan batang pembagian muatan antara bekerja dan tidur", "A curve of battery life against the interval, and a bar that divides the charge between working and sleeping")}">${g}</svg>`;
      q("[data-tb]").textContent = `${tb} ${T("detik", "s")}`; q("[data-ta]").textContent = `${Ib} mA`; q("[data-ts]").textContent = `${m} ${T("menit", "min")}`;
      q("[data-r]").innerHTML = `(${tb} · ${Ib} + ${angka(m * 60 - tb, 0)} · ${angka(It, 2)}) : ${angka(m * 60, 0)} = <b>${angka(I, I < 10 ? 2 : 1)} mA</b>, ` + T("jadi umurnya ", "so the battery lasts ") + `<b>${lama(jam)}</b>. ` + (f < .5 ? T("Muatannya lebih banyak dipakai untuk tidur. Kurangi arus tidurnya dahulu.", "More of the charge is used for sleeping. Reduce the sleep current first.") : T("Muatannya lebih banyak dipakai saat bekerja. Persingkat waktu bangunnya, atau perpanjang jaraknya.", "More of the charge is used for working. Shorten the time awake, or lengthen the interval."));
      root.querySelectorAll("[data-p]").forEach((x) => x.setAttribute("aria-pressed", String(+x.dataset.p === It)));
    }
    root.querySelectorAll("[data-p]").forEach((x) => x.addEventListener("click", () => { It = +x.dataset.p; q("[data-it]").value = It; gambar(); }));
    q("[data-it]").addEventListener("input", (e) => { const v = +e.target.value; if (v > 0 && v <= 500) { It = v; gambar(); } }); q("[data-c]").addEventListener("input", (e) => { const v = +e.target.value; if (v >= 50 && v <= 1e6) { C = v; gambar(); } });
    q("[data-b]").addEventListener("input", (e) => { tb = +e.target.value; gambar(); }); q("[data-a]").addEventListener("input", (e) => { Ib = +e.target.value; gambar(); }); q("[data-s]").addEventListener("input", (e) => { k = +e.target.value; gambar(); });
    gambar(); root.atur = (a, b, c, d, e) => { tb = a; Ib = b; k = SELANG.indexOf(c); It = d; C = e; gambar(); };
  }

  /* ---------- 3. Detektif jalur ---------- */
  const TITIK = { A: [104, 62, T("12 V sebelum sekring", "12 V before the fuse"), -1], B: [330, 62, T("12 V sesudah sekring", "12 V after the fuse"), -1], V: [552, 62, "5 V", -1], G: [215, 182, T("ground adaptor", "adapter ground"), 1], E: [440, 182, "GND ESP32", 1], S: [82, 306, T("ujung sensor", "sensor end"), 1], D: [236, 306, "D34", 1], P: [390, 306, "D25", 1], M: [546, 306, T("masukan MOSFET", "MOSFET input"), 1] };
  const RENCANA = [["A", "B"], ["G", "E"], ["S", "D"], ["P", "M"]];
  const RUSAK = {
    sekring: [[["G", "E"], ["S", "D"], ["P", "M"]], T("Sekring putus", "Blown fuse")], ground: [[["A", "B"], ["S", "D"], ["P", "M"]], T("Ground putus", "Open ground")], sensor: [[["A", "B"], ["G", "E"], ["P", "M"]], T("Kabel D34 putus", "Open D34 wire")], penggerak: [[["A", "B"], ["G", "E"], ["S", "D"]], T("Kabel D25 putus", "Open D25 wire")],
    lima: [[...RENCANA, ["V", "G"]], T("5 V dan ground bersentuhan", "5 V touches ground")], dua: [[...RENCANA, ["B", "G"]], T("12 V dan ground bersentuhan", "12 V touches ground")], tukar: [[["A", "B"], ["G", "E"], ["S", "P"], ["D", "M"]], T("D34 dan D25 tertukar", "D34 and D25 swapped")], sehat: [RENCANA, T("Sehat, boleh dinyalakan", "Healthy, may be switched on")],
  };
  function ukur(rusak, u, v) {   // "bunyi", "sekejap", atau "diam"
    const ibu = {}; Object.keys(TITIK).forEach((t) => (ibu[t] = t)); const akar = (t) => (ibu[t] === t ? t : akar(ibu[t])); RUSAK[rusak][0].forEach(([a, b]) => (ibu[akar(a)] = akar(b)));
    if (akar(u) === akar(v)) return "bunyi"; const kap = (x, y) => akar(x) === akar("V") && akar(y) === akar("G"); return kap(u, v) || kap(v, u) ? "sekejap" : "diam";   // modul buck berkapasitor di antara 5 V dan ground
  }
  const mungkin = (L) => Object.keys(RUSAK).filter((k) => L.every(([u, v, h]) => ukur(k, u, v) === h));
  function detektifjalur(root) {
    const r = acakan(+(root.dataset.benih || Math.floor(Math.random() * 1e6) + 1)), q = (x) => root.querySelector(x), HASIL = { bunyi: T("berbunyi", "beeps"), sekejap: T("berbunyi sekejap", "beeps briefly"), diam: T("diam", "silent") };
    let kini = "", L = [], satu = null, tamat = false, pesan = "", papan = 0, jumlah = 0, suara = false, ctx = null;
    root.innerHTML = kepala(T("Detektif Jalur", "Path Detective"), T("Sentuh dua titik untuk mengukurnya. Garis putus-putus adalah rencana sambungannya.", "Touch two points to measure them. The dashed lines are the planned connections."))
      + `<div class="lt-svg mk-gambar" data-g></div><div class="sim-readout" aria-live="polite" data-r></div><div data-l style="font-size:.92em;line-height:1.55;margin-top:.4rem"></div><div style="margin-top:.7rem;font-weight:700">${T("Kesimpulanmu", "Your conclusion")}</div><div class="sim-options" data-k></div><div class="sim-options">${tombol("baru", T("Papan berikutnya", "Next board"))}${tombol("suara", "")}</div>`;
    function bip(h) { if (!suara || h === "diam") return; try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); const o = ctx.createOscillator(), v = ctx.createGain(); o.frequency.value = 2200; v.gain.value = .06; o.connect(v); v.connect(ctx.destination); o.start(); o.stop(ctx.currentTime + (h === "bunyi" ? .5 : .08)); } catch (e) { /* tanpa suara */ } }
    function baru() { const N = Object.keys(RUSAK).filter((k) => k !== kini); kini = N[Math.floor(r() * N.length)]; L = []; satu = null; tamat = false; papan++; pesan = T("Sentuh titik pertama.", "Touch the first point."); gambar(); }
    const nama = (t) => TITIK[t][2];
    function sentuh(t) {
      if (tamat) { pesan = T("Papan ini sudah selesai. Ambil papan berikutnya.", "This board is finished. Take the next one."); gambar(); return; }
      if (!satu) { satu = t; pesan = T(`Ujung merah di <b>${nama(t)}</b>. Sentuh titik kedua.`, `Red lead on <b>${nama(t)}</b>. Touch the second point.`); gambar(); return; }
      if (satu === t) { satu = null; pesan = T("Ujungnya diangkat lagi. Sentuh titik pertama.", "The lead is lifted again. Touch the first point."); gambar(); return; }
      const h = ukur(kini, satu, t); L.push([satu, t, h]); pesan = `<b>${nama(satu)}</b> ${T("ke", "to")} <b>${nama(t)}</b>: <b style="color:${h === "bunyi" ? "#0B5C49" : h === "diam" ? "#A3302A" : "#7A4D0C"}">${HASIL[h]}</b>.` + (h === "sekejap" ? T(" Itu kapasitor yang sedang terisi.", " That is a capacitor being charged.") : ""); satu = null; bip(h); gambar();
    }
    function simpul(k) {
      if (tamat) return; const lain = mungkin(L);
      if (k === kini) { tamat = true; jumlah += L.length; pesan = `<b style="color:#0B5C49">${T("Benar", "Correct")}: ${RUSAK[k][1]}.</b> ${T(`Kamu memakai ${L.length} pengukuran, dan rata-ratamu ${angka(jumlah / papan, 1)} pada ${papan} papan.`, `You used ${L.length} ${L.length === 1 ? "measurement" : "measurements"}, and your average is ${angka(jumlah / papan, 1)} over ${papan} ${papan === 1 ? "board" : "boards"}.`)}` + (lain.length > 1 ? T(` Namun, buktimu belum lengkap: ${lain.length - 1} kemungkinan lain juga cocok dengan hasil ukurmu.`, ` But your evidence is not complete: ${lain.length - 1} other ${lain.length === 2 ? "possibility also fits" : "possibilities also fit"} your results.`) : T(" Semua kemungkinan lain sudah kamu singkirkan.", " You have ruled out every other possibility.")); }
      else { const i = L.findIndex(([u, v, h]) => ukur(k, u, v) !== h); pesan = `<b style="color:#A3302A">${T("Belum tepat.", "Not yet.")}</b> ` + (i >= 0 ? T(`Kalau itu benar, pengukuran nomor ${i + 1} seharusnya ${HASIL[ukur(k, L[i][0], L[i][1])]}.`, `If that were true, measurement ${i + 1} would be different: ${HASIL[ukur(k, L[i][0], L[i][1])]}.`) : T(`Hasil ukurmu masih cocok dengan ${lain.length} kemungkinan. Ukur lagi.`, `Your results still fit ${lain.length} possibilities. Measure again.`)); }
      gambar();
    }
    function gambar(fokus) {
      let g = RENCANA.map(([a, b]) => `<path d="M${TITIK[a][0]} ${TITIK[a][1]} L${TITIK[b][0]} ${TITIK[b][1]}" stroke="${K.titik}" stroke-width="4" stroke-dasharray="9 8"/>`).join("");
      const akhir = L[L.length - 1]; if (akhir && !satu) { const [u, v, h] = akhir, w = h === "bunyi" ? K.teal : h === "diam" ? K.red : K.emas, dx = TITIK[v][0] - TITIK[u][0], dy = TITIK[v][1] - TITIK[u][1], lewat = Math.abs(dy) < 5 && Math.abs(dx) > 240; g += lewat ? `<path d="M${TITIK[u][0]} ${TITIK[u][1]} q${dx / 2} ${TITIK[u][1] > 250 ? -70 : 70} ${dx} 0" fill="none" stroke="${w}" stroke-width="7" ${h === "bunyi" ? "" : 'stroke-dasharray="4 11"'} stroke-linecap="round"/>` : `<path d="M${TITIK[u][0]} ${TITIK[u][1]} l${dx} ${dy}" stroke="${w}" stroke-width="7" ${h === "bunyi" ? "" : 'stroke-dasharray="4 11"'} stroke-linecap="round"/>`; }
      Object.entries(TITIK).forEach(([t, [x, y, s, d]]) => { const p = satu === t, kena = !satu && akhir && akhir.slice(0, 2).includes(t); g += `<g data-t="${t}" role="button" tabindex="0" aria-label="${s}" style="cursor:pointer"><rect x="${x - 78}" y="${d < 0 ? y - 50 : y - 32}" width="156" height="82" fill="transparent"/><circle cx="${x}" cy="${y}" r="21" fill="${p ? K.red : "#fff"}" stroke="${p ? K.red : kena ? K.navy : K.ink}" stroke-width="${kena || p ? 7 : 4}"/><circle cx="${x}" cy="${y}" r="6" fill="${p ? "#fff" : K.ink}"/>${tulis(x, d < 0 ? y - 34 : y + 46, s, K.ink, 18)}</g>`; });
      q("[data-g]").innerHTML = `<svg viewBox="0 0 640 366" role="group" aria-label="${T("Sembilan titik uji pada kotak penetas", "Nine test points on the hatching box")}">${g}</svg>`; q("[data-r]").innerHTML = pesan;
      q("[data-l]").innerHTML = L.map(([u, v, h], i) => `<div>${i + 1}. ${nama(u)} – ${nama(v)}: <strong style="color:${h === "bunyi" ? "#0B5C49" : h === "diam" ? "#A3302A" : "#7A4D0C"}">${HASIL[h]}</strong></div>`).join("");
      q("[data-k]").innerHTML = Object.entries(RUSAK).map(([k, x]) => `<button class="sim-btn" type="button" data-j="${k}" aria-pressed="${tamat && k === kini}">${x[1]}</button>`).join(""); q("[data-suara]").textContent = suara ? T("Suara menyala", "Sound on") : T("Suara mati", "Sound off");
      root.querySelectorAll("[data-t]").forEach((e) => { e.addEventListener("click", () => { sentuh(e.dataset.t); fokusKe(e.dataset.t); }); e.addEventListener("keydown", (v) => { if (v.key === "Enter" || v.key === " ") { v.preventDefault(); sentuh(e.dataset.t); fokusKe(e.dataset.t, true); } }); }); root.querySelectorAll("[data-j]").forEach((e) => e.addEventListener("click", () => simpul(e.dataset.j)));
    }
    function fokusKe(t, papanTombol) { if (papanTombol) { const e = root.querySelector(`[data-t="${t}"]`); if (e) e.focus(); } }
    q("[data-baru]").addEventListener("click", () => { if (!tamat) papan--; baru(); }); q("[data-suara]").addEventListener("click", () => { suara = !suara; gambar(); bip("bunyi"); });
    baru(); root.isi = () => ({ kini, L, tamat, papan, jumlah }); root.sentuh = sentuh; root.simpul = simpul;
  }

  const ALAT = { pilihkabel, tidurpapan, detektifjalur };
  function mulai() { document.querySelectorAll("[data-sim]").forEach((r) => { const f = ALAT[r.dataset.sim]; if (f && !r.dataset.siap) { r.dataset.siap = "1"; r.classList.add("lt"); f(r); } }); }
  if (typeof module !== "undefined" && module.exports) module.exports = { hitungKabel, rata, umurJam, ukur, mungkin, RUSAK, KABEL, TITIK };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mulai); else mulai();
})();
