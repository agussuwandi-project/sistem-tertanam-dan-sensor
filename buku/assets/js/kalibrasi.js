/* Alat interaktif Bab 13 — Buku Ajar Sistem Tertanam dan Sensor. Tanpa pustaka luar.
   Pemakaian: <div class="sim" data-sim="labkalibrasi|ambangbergeser|geragaris"></div>
   data-benih="7" untuk urutan yang tetap */
(function () {
  "use strict";
  const EN = typeof document !== "undefined" && (document.documentElement.lang || "").toLowerCase().startsWith("en"), T = (id, en) => (EN ? en : id);
  const K = { navy: "#21346B", teal: "#0E8C6E", red: "#C2413A", ink: "#1D2333", abu: "#5A6072", garis: "#E3E7F1", emas: "#A66A12", biru: "#2F6FE4" };
  const angka = (x, d = 1, tetap = true) => { let s = (Math.round(Math.abs(x) * 10 ** d + 1e-9) / 10 ** d).toFixed(d); if (x < 0 && +s !== 0) s = "-" + s; if (!tetap && s.includes(".")) s = s.replace(/0+$/, "").replace(/\.$/, ""); const [a, b] = s.replace("-", "−").split("."); return a.replace(/\B(?=(\d{3})+(?!\d))/g, EN ? "," : ".") + (b ? (EN ? "." : ",") + b : ""); };
  const kepala = (j, s) => `<div class="sim-head"><div class="sim-title">${j}</div><div class="sim-sub">${s}</div></div>`;
  const tulis = (x, y, s, w = K.ink, u = 18, a = "middle") => `<text x="${x}" y="${y}" text-anchor="${a}" font-size="${u}" font-weight="700" fill="${w}">${s}</text>`;
  const acakan = (b) => { let s = b % 2147483647 || 1; return () => (s = (s * 48271) % 2147483647) / 2147483647; };
  const tombol = (d, t) => `<button class="sim-btn" type="button" data-${d}>${t}</button>`;
  const pil = (d, v, t) => `<button class="sim-btn lt-pil" type="button" data-${d}="${v}">${t}</button>`;
  const geser = (d, t, a, b, l, v) => `<div class="sim-options"><label>${t} <input type="range" min="${a}" max="${b}" step="${l}" value="${v}" data-${d}></label><b data-t${d} style="white-space:nowrap"></b></div>`;
  const bulat1 = (x) => Math.round(x * 10) / 10;

  /* ---------- hitungan ---------- */
  function regresi(P) { const n = P.length, xr = P.reduce((s, p) => s + p.x, 0) / n, yr = P.reduce((s, p) => s + p.y, 0) / n, sxx = P.reduce((s, p) => s + (p.x - xr) ** 2, 0); if (n < 2 || sxx < .5) return null; const m = P.reduce((s, p) => s + (p.x - xr) * (p.y - yr), 0) / sxx; return { m, c: yr - m * xr }; }
  function duatitik(P) { if (P.length < 2) return null; const U = [...P].sort((a, b) => a.y - b.y), a = U[0], b = U[U.length - 1]; if (b.y - a.y < 1 || Math.abs(b.x - a.x) < .3) return null; const m = (b.y - a.y) / (b.x - a.x); return { m, c: a.y - m * a.x, a, b }; }
  const satutitik = (P) => (P.length ? { m: 1, c: P[P.length - 1].y - P[P.length - 1].x } : null);
  const metrik = (E) => ({ bias: E.reduce((s, e) => s + e, 0) / E.length, mae: E.reduce((s, e) => s + Math.abs(e), 0) / E.length, rmse: Math.sqrt(E.reduce((s, e) => s + e * e, 0) / E.length) });
  const BENTUK = ["offset", "gain", "keduanya", "lengkung"];
  function buatSensor(r, lama) { let b; do b = BENTUK[Math.floor(r() * 4)]; while (b === lama); const t = () => (r() < .5 ? -1 : 1), o = t() * (1 + r() * 1.5), g = t() * (.04 + r() * .04), k = t() * (2 + r() * 1.5); return { bentuk: b, o: b === "offset" || b === "keduanya" ? o : 0, g: b === "gain" ? g : b === "keduanya" ? Math.sign(o) * Math.abs(g) : 0, k: b === "lengkung" ? k : 0 }; }
  const bacaan = (s, y) => y + s.o + s.g * y + s.k * y * (50 - y) / 625;
  const UJI = [8, 17, 26, 35, 44];

  /* ---------- 1. Laboratorium Kalibrasi ---------- */
  function labkalibrasi(root) {
    const r = acakan(+root.dataset.benih || Math.floor(Math.random() * 1e9) + 1), derau = () => (r() + r() - 1) * .35, q = (x) => root.querySelector(x); let S, P, U, cara = "tanpa", buka = false;
    const NAMA = { offset: "offset", gain: T("galat gain", "gain error"), keduanya: T("offset dan galat gain", "offset and gain error"), lengkung: T("kelengkungan", "curvature") };
    const mulai = () => { S = buatSensor(r, S && S.bentuk); P = []; U = UJI.map((y) => ({ y, x: bulat1(bacaan(S, y) + derau()) })); buka = false; };
    root.innerHTML = kepala(T("Laboratorium Kalibrasi", "The Calibration Lab"), T("Sebuah sensor suhu misterius untuk 0 sampai 50 °C. Ukur, koreksi, lalu lihat galatnya di lima titik uji.", "A mystery temperature sensor for 0 to 50 °C. Measure, correct, and see its error at five test points."))
      + geser("s", T("Suhu acuan", "Reference"), 0, 50, 5, 0) + `<div class="sim-controls">${tombol("ukur", T("Ukur di suhu ini", "Measure here"))}${tombol("hapus", T("Hapus titik", "Clear points"))}</div>`
      + `<div class="lt-baris"><span>${T("Koreksi", "Correction")}</span><span>${pil("k", "tanpa", T("tanpa", "none"))}${pil("k", "satu", T("satu titik", "one point"))}${pil("k", "dua", T("dua titik", "two points"))}${pil("k", "reg", T("regresi", "regression"))}</span></div><div class="lt-svg mk-gambar" data-g></div><div class="sim-readout" aria-live="polite" data-r></div><div class="sim-controls">${tombol("baru", T("Sensor baru", "New sensor"))}${tombol("buka", T("Buka jawabannya", "Show the answer"))}</div>`;
    function gambar() {
      const c = cara === "satu" ? satutitik(P) : cara === "dua" ? duatitik(P) : cara === "reg" ? regresi(P) : null, E0 = U.map((u) => u.x - u.y), E1 = c ? U.map((u) => c.m * u.x + c.c - u.y) : null, semua = [...E0, ...(E1 || []), ...P.map((p) => p.x - p.y)], maks = Math.min(12, Math.max(3, Math.ceil(Math.max(...semua.map(Math.abs)) + .3))), X = (v) => 62 + v / 50 * 548, Y = (e) => 150 - Math.max(-maks, Math.min(maks, e)) / maks * 108; let g = "";
      const l = maks <= 3 ? 1 : maks <= 6 ? 2 : 4; for (let e = -Math.floor(maks / l) * l; e <= maks; e += l) g += `<path d="M50 ${Y(e).toFixed(1)} H622" stroke="${e === 0 ? K.ink : K.garis}" stroke-width="${e === 0 ? 3 : 2}"/>` + tulis(44, (Y(e) + 6).toFixed(1), angka(e, 0), K.abu, 17, "end");
      g += tulis(8, 22, T("galat (°C)", "error (°C)"), K.abu, 17, "start") + [0, 10, 20, 30, 40, 50].map((v) => tulis(X(v), 286, v, K.ink, 17)).join("") + tulis(622, 310, T("acuan (°C)", "reference (°C)"), K.abu, 17, "end");
      const garis = (E, w) => `<path d="M${U.map((u, i) => `${X(u.y).toFixed(1)} ${Y(E[i]).toFixed(1)}`).join(" L")}" fill="none" stroke="${w}" stroke-width="3" opacity=".45"/>` + U.map((u, i) => `<circle cx="${X(u.y).toFixed(1)}" cy="${Y(E[i]).toFixed(1)}" r="8" fill="#fff" stroke="${w}" stroke-width="5"/>`).join("");
      g += garis(E0, K.red) + (E1 ? garis(E1, K.teal) : "") + P.map((p) => `<circle cx="${X(p.y).toFixed(1)}" cy="${Y(p.x - p.y).toFixed(1)}" r="9" fill="${K.navy}" stroke="#fff" stroke-width="3"/>`).join("");
      g += `<circle cx="20" cy="334" r="8" fill="${K.navy}"/>` + tulis(36, 340, T("titik hitung", "points used"), K.ink, 17, "start") + `<circle cx="196" cy="334" r="7" fill="#fff" stroke="${K.red}" stroke-width="5"/>` + tulis(212, 340, T("uji, sebelum", "test, before"), K.ink, 17, "start") + `<circle cx="396" cy="334" r="7" fill="#fff" stroke="${K.teal}" stroke-width="5"/>` + tulis(412, 340, T("uji, sesudah", "test, after"), K.ink, 17, "start");
      q("[data-g]").innerHTML = `<svg viewBox="0 0 640 350" role="img" aria-label="${T("Grafik galat terhadap suhu acuan, dengan titik hitung dan titik uji sebelum dan sesudah koreksi", "Graph of error against reference temperature, with the points used and the test points before and after the correction")}">${g}</svg>`;
      q("[data-ts]").textContent = `${q("[data-s]").value} °C`; const m0 = metrik(E0), m1 = E1 && metrik(E1);
      const daftar = P.length ? [...P].sort((a, b) => a.y - b.y).map((p) => `${angka(p.y, 0)} → ${angka(p.x)}`).join("; ") : T("belum ada", "none yet");
      const kurang = cara === "tanpa" ? "" : cara === "satu" ? T("Ukur sedikitnya satu titik.", "Measure at least one point.") : cara === "dua" ? T("Ukur sedikitnya dua suhu yang berbeda.", "Measure at least two different temperatures.") : T("Ukur sedikitnya dua suhu yang berbeda. Lima titik lebih baik.", "Measure at least two different temperatures. Five points are better.");
      q("[data-r]").innerHTML = `${T("Titik hitung (acuan → bacaan)", "Points used (reference → reading)")}: ${daftar}.<br>${T("Titik uji sebelum koreksi", "Test points before the correction")}: <b style="color:#A3302A">MAE ${angka(m0.mae, 2)} °C</b>.<br>`
        + (c ? `${T("Koreksi", "Correction")}: y = ${angka(c.m, 3)} x ${c.c < 0 ? "−" : "+"} ${angka(Math.abs(c.c), 2)}` + (cara === "satu" ? T(`, dari titik terakhir (${angka(P[P.length - 1].y, 0)} °C)`, `, from the last point (${angka(P[P.length - 1].y, 0)} °C)`) : cara === "dua" ? T(`, dari titik ${angka(c.a.y, 0)} dan ${angka(c.b.y, 0)} °C`, `, from the points at ${angka(c.a.y, 0)} and ${angka(c.b.y, 0)} °C`) : T(`, dari ${P.length} titik`, `, from ${P.length} points`)) + `.<br>${T("Titik uji sesudah koreksi", "Test points after the correction")}: <b style="color:#0B5C49">MAE ${angka(m1.mae, 2)} °C</b>, bias ${angka(m1.bias, 2)}, RMSE ${angka(m1.rmse, 2)}.` : kurang || T("Pilih cara koreksinya.", "Choose a correction."))
        + (buka ? `<br>${T("Bentuk galatnya", "The shape of its error")}: <b>${NAMA[S.bentuk]}</b>. ` + (S.bentuk === "lengkung" ? T("Garis lurus hanya bisa membagi sisanya. Persempit daerah ukurnya, atau pakai rumus bawaan sensornya.", "A straight line can only share out what remains. Narrow the range, or use the formula that belongs to the sensor.") : S.bentuk === "offset" ? T("Satu titik sudah cukup.", "One point is enough.") : T("Dibutuhkan dua titik yang berjauhan, atau regresi.", "It takes two points that are far apart, or regression.")) : "");
      root.querySelectorAll("[data-k]").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.k === cara)));
    }
    q("[data-s]").addEventListener("input", gambar); q("[data-ukur]").addEventListener("click", () => { const y = +q("[data-s]").value; P = P.filter((p) => p.y !== y); P.push({ y, x: bulat1(bacaan(S, y) + derau()) }); gambar(); });
    q("[data-hapus]").addEventListener("click", () => { P = []; gambar(); }); q("[data-baru]").addEventListener("click", () => { mulai(); cara = "tanpa"; gambar(); }); q("[data-buka]").addEventListener("click", () => { buka = true; gambar(); });
    root.querySelectorAll("[data-k]").forEach((x) => x.addEventListener("click", () => { cara = x.dataset.k; gambar(); })); mulai(); gambar(); root.lihat = () => ({ S, P, U, cara });
  }

  /* ---------- 2. Ambang yang Bergeser ---------- */
  const nyata = (x, o, g) => (x - o) / (1 + g), terbaca = (y, o, g) => y * (1 + g) + o;
  function ambangbergeser(root) {
    const PRA = [["A", T("sensor A", "sensor A"), .52 / .973, 1 / .973 - 1], ["B", T("sensor B", "sensor B"), .379 / .999, 1 / .999 - 1], ["0", T("sempurna", "perfect"), 0, 0]], q = (x) => root.querySelector(x), H = [["n", T("Menyala di bawah", "On below"), 37, K.teal], ["m", T("Mati mulai", "Off from"), 37.5, K.biru], ["p", T("Proteksi mulai", "Protection from"), 39, K.red]]; let o = PRA[0][2], g = PRA[0][3], V = H.map((h) => h[2]);
    const kotak = (d, t, v, l, st) => `<label>${t} <input type="number" min="${l[0]}" max="${l[1]}" step="${st}" value="${v}" data-${d} inputmode="decimal" style="width:4.6rem"></label>`;
    root.innerHTML = kepala(T("Ambang yang Bergeser", "The Shifted Threshold"), T("Programnya membandingkan bacaan dengan ambang. Pada nilai sebenarnya berapa keputusannya terjadi? Satuannya mengikuti sensormu.", "The program compares the reading with a threshold. At which real value does the decision happen? Use the unit of your own sensor."))
      + `<div class="lt-baris"><span>${T("Contoh", "Example")}</span><span>${PRA.map((p) => pil("c", p[0], p[1])).join("")}</span></div><div class="sim-options">${kotak("o", "Offset", "0.53", [-50, 50], "0.01")}${kotak("g", T("Galat gain (%)", "Gain error (%)"), "2.8", [-50, 50], "0.1")}</div><div class="sim-options">${H.map((h) => kotak(h[0], h[1], h[2], [-9999, 9999], "any")).join("")}</div><div class="lt-svg mk-gambar" data-gb></div><div class="sim-readout" aria-live="polite" data-r></div>`;
    function gambar() {
      const N = V.map((v) => nyata(v, o, g)), semua = [...V, ...N], a0 = Math.min(...semua), b0 = Math.max(...semua), pad = Math.max((b0 - a0) * .14, .5), a = a0 - pad, b = b0 + pad, X = (v) => 40 + (v - a) / (b - a) * 560, l = [.5, 1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000].find((s) => (b - a) / s <= 7) || 10000; let s = "";
      s += tulis(20, 24, T("ambang yang tertulis di program", "threshold in the program"), K.abu, 17, "start") + tulis(20, 272, T("nilai sebenarnya saat keputusan terjadi", "real value when the decision happens"), K.abu, 17, "start");
      for (const y of [84, 206]) { s += `<path d="M20 ${y} H620" stroke="${K.ink}" stroke-width="4" stroke-linecap="round"/>`; for (let v = Math.ceil(a / l) * l; v <= b; v += l) s += `<path d="M${X(v).toFixed(1)} ${y - 7} V${y + 7}" stroke="${K.ink}" stroke-width="3"/>` + tulis(X(v).toFixed(1), y === 84 ? 62 : 238, angka(v, l < 1 ? 1 : 0), K.abu, 17); }
      V.forEach((v, i) => { const w = H[i][3]; s += `<path d="M${X(v).toFixed(1)} 84 L${X(N[i]).toFixed(1)} 206" stroke="${w}" stroke-width="5" stroke-dasharray="9 6"/><circle cx="${X(v).toFixed(1)}" cy="84" r="10" fill="#fff" stroke="${w}" stroke-width="6"/><circle cx="${X(N[i]).toFixed(1)}" cy="206" r="11" fill="${w}" stroke="#fff" stroke-width="3"/>`; });
      q("[data-gb]").innerHTML = `<svg viewBox="0 0 640 284" role="img" aria-label="${T("Dua garis bilangan: ambang di program di atas, nilai sebenarnya di bawah, dihubungkan garis miring", "Two number lines: thresholds in the program on top, real values below, connected by slanted lines")}">${s}</svg>`;
      const W = ["#0B5C49", "#1F4FA8", "#A3302A"], galat = (y) => terbaca(y, o, g) - y;
      q("[data-r]").innerHTML = H.map((h, i) => `<strong style="color:${W[i]}">${h[1]} ${angka(V[i], 2, false)}</strong>: ${T("sebenarnya", "really")} <b>${angka(N[i], 1)}</b> (${T("selisih", "difference")} ${angka(N[i] - V[i], 1)})`).join("<br>")
        + `<br>${T("Koreksi yang dibutuhkan", "Correction needed")}: y = ${angka(1 / (1 + g), 3)} x ${-o / (1 + g) < 0 ? "−" : "+"} ${angka(Math.abs(o / (1 + g)), 2)}. ${T("Kalau yang digeser ambangnya, ketiganya menjadi", "If you move the thresholds instead, they become")} ${V.map((v) => angka(terbaca(v, o, g), 1)).join("; ")}.<br>${T("Galat bacaan pada nilai sebenarnya 0, 10, 20, 30, dan 40", "Error of the reading at the real values 0, 10, 20, 30, and 40")}: ${[0, 10, 20, 30, 40].map((y) => angka(galat(y), 1)).join("; ")}.`;
      root.querySelectorAll("[data-c]").forEach((x) => { const p = PRA.find((z) => z[0] === x.dataset.c); x.setAttribute("aria-pressed", String(Math.abs(p[2] - o) < 1e-9 && Math.abs(p[3] - g) < 1e-9)); });
    }
    const baca = (d, a, b, pakai) => q(`[data-${d}]`).addEventListener("input", (e) => { const v = parseFloat(String(e.target.value).replace(",", ".")); if (Number.isFinite(v) && v >= a && v <= b) { pakai(v); gambar(); } });
    baca("o", -50, 50, (v) => { o = v; }); baca("g", -50, 50, (v) => { g = v / 100; }); H.forEach((h, i) => baca(h[0], -9999, 9999, (v) => { V[i] = v; }));
    root.querySelectorAll("[data-c]").forEach((x) => x.addEventListener("click", () => { const p = PRA.find((z) => z[0] === x.dataset.c); o = p[2]; g = p[3]; q("[data-o]").value = (Math.round(o * 100) / 100).toString(); q("[data-g]").value = (Math.round(g * 1000) / 10).toString(); gambar(); })); gambar();
  }

  /* ---------- 3. Geser Garisnya ---------- */
  const jumlahKuadrat = (P, m, c) => P.reduce((s, p) => s + (p.y - m * p.x - c) ** 2, 0);
  function geragaris(root) {
    const r = acakan(+root.dataset.benih || Math.floor(Math.random() * 1e9) + 1), q = (x) => root.querySelector(x), id = `gg${Math.floor(Math.random() * 1e9)}`, AWAL = [2, 2, 4, 4, 6]; let P = AWAL.map((y, i) => ({ x: i + 1, y })), m = 1, c = 0, terbaik = false, aneh = -1;
    root.innerHTML = kepala(T("Geser Garisnya", "Move the Line"), T("Luas setiap persegi adalah kuadrat selisih satu titik. Buat jumlahnya sekecil mungkin.", "The area of each square is the squared difference of one point. Make the sum as small as you can."))
      + geser("m", T("Kemiringan", "Slope"), -1, 2.5, .05, 1) + geser("c", T("Tinggi", "Height"), -2, 6, .1, 0) + `<div class="lt-svg mk-gambar" data-gb></div><div class="sim-readout" aria-live="polite" data-r></div><div class="sim-controls">${tombol("lihat", T("Tampilkan garis terbaik", "Show the best line"))}${tombol("aneh", T("Data dengan titik aneh", "Data with an odd point"))}${tombol("awal", T("Data awal", "Original data"))}</div>`;
    function gambar() {
      const u = 42, X = (v) => 180 + v * u, Y = (v) => 348 - v * u, b = regresi(P), J = jumlahKuadrat(P, m, c), Jb = jumlahKuadrat(P, b.m, b.c); let g = `<defs><clipPath id="${id}"><rect x="12" y="12" width="616" height="336"/></clipPath></defs>`;
      for (let v = 0; v <= 8; v++) g += `<path d="M12 ${Y(v)} H628" stroke="${v ? K.garis : K.ink}" stroke-width="${v ? 2 : 4}"/>`; g += `<path d="M${X(0)} 12 V348" stroke="${K.ink}" stroke-width="4"/>` + [1, 2, 3, 4, 5, 6].map((v) => tulis(X(v), 372, v, K.abu, 17)).join("");
      let s = P.map((p) => { const d = p.y - m * p.x - c, h = Math.abs(d) * u; return h < .5 ? "" : `<rect x="${(d > 0 ? X(p.x) - h : X(p.x)).toFixed(1)}" y="${(d > 0 ? Y(p.y) : Y(p.y) - h).toFixed(1)}" width="${h.toFixed(1)}" height="${h.toFixed(1)}" fill="${K.red}" fill-opacity=".2" stroke="${K.red}" stroke-width="2.5"/>`; }).join("");
      const ruas = (mm, cc, w, x) => `<path d="M${X(-4)} ${Y(mm * -4 + cc).toFixed(1)} L${X(11)} ${Y(mm * 11 + cc).toFixed(1)}" stroke="${w}" stroke-width="6" ${x || ""}/>`; if (terbaik) s += ruas(b.m, b.c, K.teal, 'stroke-dasharray="14 9"'); s += ruas(m, c, K.navy);
      g += `<g clip-path="url(#${id})">${s}</g>` + [1, 2, 3, 4, 5, 6, 7].map((v) => tulis(170, Y(v) + 6, v, K.ink, 17, "end")).join("") + P.map((p, i) => `<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="9" fill="${i === aneh ? K.emas : K.ink}" stroke="#fff" stroke-width="3"/>`).join("");
      q("[data-gb]").innerHTML = `<svg viewBox="0 0 640 382" role="img" aria-label="${T("Lima titik, sebuah garis, dan persegi yang menggambarkan selisih setiap titik", "Five points, a line, and squares that show the difference of each point")}">${g}</svg>`; q("[data-tm]").textContent = angka(m, 2); q("[data-tc]").textContent = angka(c, 1);
      q("[data-r]").innerHTML = `${T("Garismu", "Your line")}: y = ${angka(m, 2)} x ${c < 0 ? "−" : "+"} ${angka(Math.abs(c), 1)}. J = ${P.map((p) => angka((p.y - m * p.x - c) ** 2, 2)).join(" + ")} = <b>${angka(J, 2)}</b>.` + (terbaik ? `<br><b style="color:#0B5C49">${T("Garis terbaik", "The best line")}</b>: y = ${angka(b.m, 2)} x ${b.c < 0 ? "−" : "+"} ${angka(Math.abs(b.c), 2)}, J = <b>${angka(Jb, 2)}</b>. ` + (J - Jb < .05 * Math.max(1, Jb) ? T("Garismu sudah sangat dekat.", "Your line is very close.") : "") + (aneh >= 0 ? T(` Satu titik (${P[aneh].x}; ${angka(P[aneh].y, 0)}) menarik garisnya, karena selisih besar dikuadratkan. Periksa titik seperti itu sebelum dipakai.`, ` One point (${P[aneh].x}, ${angka(P[aneh].y, 0)}) pulls the line, because a large difference is squared. Check such a point before you use it.`) : "") : "");
    }
    const atur = (D, i) => { P = D; aneh = i; terbaik = false; gambar(); };
    q("[data-m]").addEventListener("input", (e) => { m = +e.target.value; gambar(); }); q("[data-c]").addEventListener("input", (e) => { c = +e.target.value; gambar(); }); q("[data-lihat]").addEventListener("click", () => { terbaik = true; gambar(); });
    q("[data-aneh]").addEventListener("click", () => { let i = Math.floor(r() * 2) ? 4 : 0; const D = [1, 2, 3, 4, 5].map((x) => ({ x, y: x + 1 })); D[i].y = i === 4 ? 1 : 7; atur(D, i); }); q("[data-awal]").addEventListener("click", () => atur(AWAL.map((y, i) => ({ x: i + 1, y })), -1)); gambar();
  }

  if (typeof module !== "undefined" && module.exports) { module.exports = { regresi, duatitik, satutitik, metrik, buatSensor, bacaan, UJI, nyata, terbaca, jumlahKuadrat, acakan, angka }; return; }
  const alat = { labkalibrasi, ambangbergeser, geragaris };
  function mulai() { document.querySelectorAll("[data-sim]").forEach((el) => { const f = alat[el.dataset.sim]; if (!f || el.dataset.siap) return; el.dataset.siap = "1"; el.classList.add("lt"); try { f(el); } catch (e) { el.textContent = T("Alat ini tidak bisa dijalankan.", "This tool cannot run."); console.error(e); } }); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mulai); else mulai();
})();
