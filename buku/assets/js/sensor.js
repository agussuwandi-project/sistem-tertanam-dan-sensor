/* Alat interaktif Bab 6 — Buku Ajar Sistem Tertanam dan Sensor. Tanpa pustaka luar.
   Pemakaian: <div class="sim" data-sim="konversi|sasaran"></div> */
(function () {
  "use strict";
  const EN = (document.documentElement.lang || "").toLowerCase().startsWith("en"), T = (id, en) => (EN ? en : id);
  const K = { navy: "#21346B", teal: "#0E8C6E", gold: "#B7791F", red: "#C2413A", ink: "#1D2333", abu: "#5A6072", garis: "#C9CDDA", hijau: "#CDEFE3" };
  const angka = (x, d = 2, tetap = false) => { let s = (Math.round(x * 10 ** d) / 10 ** d).toFixed(d); if (!tetap && s.includes(".")) s = s.replace(/0+$/, "").replace(/\.$/, ""); const [a, b] = s.replace("-", "−").split("."); return a.replace(/\B(?=(\d{3})+(?!\d))/g, EN ? "," : ".") + (b ? (EN ? "." : ",") + b : ""); };
  const kepala = (j, s) => `<div class="sim-head"><div class="sim-title">${j}</div><div class="sim-sub">${s}</div></div>`;
  const kotak = (x, y, l, t, w, g = "none", tb = 0, r = 9) => `<rect x="${x}" y="${y}" width="${l}" height="${t}" rx="${r}" fill="${w}" stroke="${g}" stroke-width="${tb}"/>`;
  const tulis = (x, y, s, w = K.ink, u = 16, a = "middle") => `<text x="${x}" y="${y}" text-anchor="${a}" font-size="${u}" font-weight="700" fill="${w}">${s}</text>`;

  /* ---------- 1. Dari ADC ke satuan ---------- */
  function konversi(root) {
    const q = (s) => root.querySelector(s), RT = [1, 10, 100];
    const S = { ntc: { n: T("Termistor", "Thermistor"), r: (t) => 10 * Math.exp(3950 * (1 / (t + 273.15) - 1 / 298.15)), balik: (r) => 1 / (1 / 298.15 + Math.log(r / 10) / 3950) - 273.15, min: 0, max: 80, awal: 29, x: (p) => p, sat: "°C", d: 1, nama: T("Suhu", "Temperature"), nm: T("suhu", "temperature") },
      ldr: { n: "LDR", r: (e) => 14 * (10 / e) ** 0.7, balik: (r) => 10 * (14 / r) ** (1 / 0.7), min: 0, max: 100, awal: 20, x: (p) => 10 ** (p / 100 * 3.301), sat: "lux", d: 0, nama: T("Cahaya", "Light"), nm: T("terang", "illuminance") } };
    let s = "ntc", rt = 10; const pos = { ntc: 29, ldr: 30 };
    root.innerHTML = kepala(T("Dari ADC ke Satuan", "From ADC to Unit"), T("Pilih sensor dan resistor tetapnya, lalu geser besarannya.", "Choose the sensor and its fixed resistor, then move the quantity."))
      + `<div class="lt-svg mk-gambar" data-g></div><div class="lt-baris"><span>${T("Sensor", "Sensor")}</span><span>${Object.keys(S).map((k) => `<button class="sim-btn lt-pil" type="button" data-s="${k}">${S[k].n}</button>`).join("")}</span></div><div class="lt-baris"><span>${T("Resistor", "Resistor")}</span><span>${RT.map((r) => `<button class="sim-btn lt-pil" type="button" data-rt="${r}">${r} kΩ</button>`).join("")}</span></div><div class="sim-options"><label><span data-nm></span> <input type="range" min="0" max="100" value="29" data-r> <b data-tr></b></label></div><div class="sim-readout" aria-live="polite" data-p></div>`;
    const hitung = (k, x, r) => { const R = S[k].r(x), A = Math.min(4095, Math.max(1, Math.round((4095 * r) / (R + r)))), V = (A / 4095) * 3.3, Rb = r * (4095 / A - 1); return { x, R, A, V, Rb, hasil: A >= 4095 ? NaN : S[k].balik(Rb) }; };
    function g() {
      const D = S[s], H = hitung(s, D.x(pos[s]), rt), lo = hitung(s, D.x(D.min), rt), hi = hitung(s, D.x(D.max), rt), X = (v) => 40 + (v / 3.3) * 560, ok = H.V >= 0.15 && H.V <= 2.45, y = 74, isi = [[T("angka ADC", "ADC number"), String(H.A), K.navy, "#fff"], [T("tegangan", "voltage"), angka(H.V, 2, true) + " V", "#DCE3FA", K.ink], [T("hambatan", "resistance"), angka(H.Rb, H.Rb < 10 ? 2 : 1) + " kΩ", "#DCE3FA", K.ink], [D.nm, angka(H.hasil, D.d) + " " + D.sat, K.teal, "#fff"]];
      q("[data-g]").innerHTML = `<svg viewBox="0 0 640 232" role="img" aria-label="${T("Garis tegangan dan rantai pengubahan", "Voltage line and conversion chain")}">${kotak(X(0.15), y - 28, X(2.45) - X(0.15), 56, K.hijau, "none", 0, 5)}${tulis((X(0.15) + X(2.45)) / 2, 34, T("daerah andal ADC", "reliable ADC region"), K.teal, 18)}<path d="M${X(0)} ${y} H${X(3.3)}" stroke="${K.garis}" stroke-width="5" stroke-linecap="round"/><path d="M${X(lo.V)} ${y} H${X(hi.V)}" stroke="${K.gold}" stroke-width="11" stroke-linecap="round"/>${[0, 1, 2, 3].map((v) => tulis(X(v), y + 50, v + " V", K.abu, 17)).join("")}<circle cx="${X(H.V)}" cy="${y}" r="13" fill="${ok ? K.teal : K.red}" stroke="#fff" stroke-width="3"/>`
        + isi.map(([n, v, w, t], i) => { const x = 14 + i * 156; return kotak(x, 167, 136, 50, w) + tulis(x + 68, 199, v, t, 22) + tulis(x + 68, 157, n, K.abu, 17) + (i < 3 ? `<path d="M${x + 139} 192 h9 M${x + 143} 187 l6 5 l-6 5" fill="none" stroke="${K.gold}" stroke-width="3"/>` : ""); }).join("") + `</svg>`;
      root.querySelectorAll("[data-s]").forEach((e) => e.setAttribute("aria-pressed", String(e.dataset.s === s))); root.querySelectorAll("[data-rt]").forEach((e) => e.setAttribute("aria-pressed", String(+e.dataset.rt === rt)));
      const r = q("[data-r]"); r.min = D.min; r.max = D.max; r.value = pos[s]; q("[data-nm]").textContent = D.nama; q("[data-tr]").textContent = angka(H.x, 0) + " " + D.sat;
      const geser = Math.abs(hi.V - lo.V);
      q("[data-p]").innerHTML = T(`Garis cokelat memperlihatkan tegangan pada seluruh rentang penggeser. Dengan <b>${rt} kΩ</b>, panjangnya <b>${angka(geser, 2, true)} V</b>. `, `The brown line shows the voltage over the whole slider range. With <b>${rt} kΩ</b>, it is <b>${angka(geser, 2, true)} V</b> long. `)
        + (ok ? T("Titiknya berada di daerah andal.", "The point is in the reliable region.") : H.V > 2.45 ? T("Titiknya di atas daerah andal. Coba resistor yang lebih kecil.", "The point is above the reliable region. Try a smaller resistor.") : T("Titiknya di bawah daerah andal. Coba resistor yang lebih besar.", "The point is below the reliable region. Try a larger resistor."));
    }
    root.querySelectorAll("[data-s]").forEach((e) => e.addEventListener("click", () => { s = e.dataset.s; g(); })); root.querySelectorAll("[data-rt]").forEach((e) => e.addEventListener("click", () => { rt = +e.dataset.rt; g(); })); q("[data-r]").addEventListener("input", (e) => { pos[s] = +e.target.value; g(); }); g(); root.hitung = hitung;
  }

  /* ---------- 2. Akurat atau presisi ---------- */
  function sasaran(root) {
    const q = (s) => root.querySelector(s), BENAR = 25; let n = 5, Z = [], kor = 0;
    const acak = () => { let u = 0; while (!u) u = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random()); }, ambil = (k) => { n = k; Z = Array.from({ length: k }, () => Math.max(-2.4, Math.min(2.4, acak()))); };
    root.innerHTML = kepala(T("Akurat atau Presisi?", "Accurate or Precise?"), T("Suhu yang sebenarnya 25,0 °C. Atur sensor tiruanmu, lalu ambil bacaannya.", "The true temperature is 25.0 °C. Set up your make-believe sensor, then take readings."))
      + `<div class="lt-svg mk-gambar" data-g></div><div class="sim-options"><label>Offset <input type="range" min="-20" max="20" value="12" data-o> <b data-to></b></label><label>${T("Sebaran", "Spread")} <input type="range" min="1" max="10" value="2" data-e> <b data-te></b></label></div><div class="sim-controls"><button class="sim-btn" type="button" data-n="5">${T("5 bacaan", "5 readings")}</button><button class="sim-btn" type="button" data-n="50">${T("50 bacaan", "50 readings")}</button><button class="sim-btn sim-primary" type="button" data-k>${T("Kurangi offset", "Remove offset")}</button></div><div class="sim-stats" data-s></div><div class="sim-readout" aria-live="polite" data-p></div>`;
    const data = () => { const o = +q("[data-o]").value / 10, e = +q("[data-e]").value / 10; return Z.map((z) => BENAR + o + e * z - kor); }, rata = (V) => V.reduce((a, b) => a + b, 0) / V.length;
    function g() {
      const V = data(), m = rata(V), lebar = Math.max(...V) - Math.min(...V), X = (v) => 320 + (v - BENAR) * 66, tumpuk = {}, r = n > 20 ? 5.5 : 9;
      const letak = V.map((v) => { const k = Math.round(Math.max(12, Math.min(628, X(v))) / (2 * r)); return [k, (tumpuk[k] = (tumpuk[k] || 0) + 1)]; }), naik = Math.min(2 * r, 92 / Math.max(1, Math.max(...Object.values(tumpuk)) - 1));
      const titik = letak.map(([k, t]) => `<circle cx="${(k * 2 * r).toFixed(1)}" cy="${(143 - r - (t - 1) * naik).toFixed(1)}" r="${r - 0.8}" fill="${K.red}" stroke="#FFFEFA" stroke-width="1"/>`).join("");
      q("[data-g]").innerHTML = `<svg viewBox="0 0 640 214" role="img" aria-label="${T("Sebaran bacaan di sekitar nilai yang sebenarnya", "Spread of readings around the true value")}">${kotak(X(24.7), 26, X(25.3) - X(24.7), 118, K.hijau, "none", 0, 4)}<path d="M16 144 H624" stroke="${K.garis}" stroke-width="4" stroke-linecap="round"/>${[21, 22, 23, 24, 25, 26, 27, 28, 29].map((v) => `<path d="M${X(v)} 144 v8" stroke="${K.abu}" stroke-width="2"/>` + tulis(X(v), 172, v + "°", K.abu, 17)).join("")}${titik}<path d="M${X(BENAR)} 24 V144" stroke="${K.teal}" stroke-width="4"/>${tulis(X(BENAR), 17, T("sebenarnya", "true value"), K.teal, 17)}<path d="M${X(m) - 10} 204 L${X(m)} 182 L${X(m) + 10} 204 Z" fill="${K.navy}"/>${tulis(X(m) + (m < 28 ? 16 : -16), 203, T("rata-rata", "average"), K.navy, 17, m < 28 ? "start" : "end")}</svg>`;
      q("[data-to]").textContent = `${+q("[data-o]").value > 0 ? "+" : ""}${angka(+q("[data-o]").value / 10, 1, true)} °C`; q("[data-te]").textContent = `${angka(+q("[data-e]").value / 10, 1, true)} °C`;
      q("[data-s]").innerHTML = `<span>${T("rata-rata", "average")} <b>${angka(m, 2, true)} °C</b></span><span>${T("meleset", "off by")} <b>${angka(m - BENAR, 2, true)} °C</b></span><span>${T("lebar sebaran", "width of spread")} <b>${angka(lebar, 1, true)} °C</b></span>`;
      const o = Math.abs(+q("[data-o]").value / 10 - kor), e = +q("[data-e]").value / 10, ak = o <= 0.3, pr = e <= 0.3;
      q("[data-p]").innerHTML = (kor ? T(`Program sekarang mengurangi setiap bacaan dengan <b>${angka(kor, 2, true)}</b>. `, `The program now subtracts <b>${angka(kor, 2, true)}</b> from every reading. `) : "")
        + (ak && pr ? T("Sensor ini <b>akurat dan presisi</b>.", "This sensor is <b>accurate and precise</b>.") : pr ? T("Sensor ini <b>presisi, tetapi tidak akurat</b>. Melesetnya selalu sama, jadi bisa dikurangi.", "This sensor is <b>precise but not accurate</b>. Its error is always the same, so it can be subtracted.") : ak ? T("Rata-ratanya dekat dengan nilai sebenarnya, tetapi sensor ini <b>tidak presisi</b>. Ambil lebih banyak bacaan, lalu pakai rata-ratanya.", "Its average is close to the true value, but this sensor is <b>not precise</b>. Take more readings and use their average.") : T("Sensor ini <b>tidak akurat dan tidak presisi</b>. Ambil 50 bacaan dahulu, baru kurangi offsetnya.", "This sensor is <b>neither accurate nor precise</b>. Take 50 readings first, then remove the offset."));
    }
    root.querySelectorAll("[data-n]").forEach((b) => b.addEventListener("click", () => { ambil(+b.dataset.n); g(); })); q("[data-k]").addEventListener("click", () => { kor += rata(data()) - BENAR; g(); });
    q("[data-o]").addEventListener("input", () => { kor = 0; g(); }); q("[data-e]").addEventListener("input", g); ambil(5); g(); root.data = data;
  }

  const ALAT = { konversi, sasaran };
  function init() { for (const k in ALAT) document.querySelectorAll(`.sim[data-sim="${k}"]`).forEach((r) => { r.classList.add("lt"); ALAT[k](r); }); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
