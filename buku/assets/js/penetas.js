/* Alat interaktif Bab 8 — Buku Ajar Sistem Tertanam dan Sensor. Tanpa pustaka luar.
   Pemakaian: <div class="sim" data-sim="penetas|tujuhpetunjuk"></div>  (data-benih="7" untuk angka yang tetap, dipakai saat menguji) */
(function () {
  "use strict";
  const EN = (document.documentElement.lang || "").toLowerCase().startsWith("en"), T = (id, en) => (EN ? en : id);
  const K = { navy: "#21346B", teal: "#0E8C6E", red: "#C2413A", ink: "#1D2333", abu: "#5A6072", garis: "#D5DAE8", muda: "#EBA9A1", hijau: "#8FD3BE" };
  const angka = (x, d = 2, tetap = false) => { let s = (Math.round(x * 10 ** d) / 10 ** d).toFixed(d); if (!tetap && s.includes(".")) s = s.replace(/0+$/, "").replace(/\.$/, ""); const [a, b] = s.replace("-", "−").split("."); return a.replace(/\B(?=(\d{3})+(?!\d))/g, EN ? "," : ".") + (b ? (EN ? "." : ",") + b : ""); };
  const kepala = (j, s) => `<div class="sim-head"><div class="sim-title">${j}</div><div class="sim-sub">${s}</div></div>`;
  const tulis = (x, y, s, w = K.ink, u = 18, a = "middle") => `<text x="${x}" y="${y}" text-anchor="${a}" font-size="${u}" font-weight="700" fill="${w}">${s}</text>`;

  /* ---------- 1. Kotak penetas ---------- */
  const B = 3950, T25 = 298.15, NOL = 273.15, I = 2;
  function baca(t, vg) { const r = 1e4 * Math.exp(B * (1 / (t + NOL) - 1 / T25)), a = Math.round((vg + (3.3 - vg) * 1e4 / (r + 1e4)) / 3.3 * 4095); return 1 / (1 / T25 + Math.log(4095 / a - 1) / B) - NOL; }
  function jalan(rk, pisah, menit = 90) {   // satu langkah tiap detik; 2.500 J tiap derajat, 1,7 W tiap derajat selisih, ruangan 27 °C
    let t = 27, on = false; const M = [];
    for (let m = 0; m < menit; m++) {
      let lo = 1e9, hi = -1e9, nyala = 0, jml = 0;
      for (let d = 0; d < 60; d++) { const b = baca(t, pisah || !on ? 0 : I * rk); lo = Math.min(lo, b); hi = Math.max(hi, b); nyala += on ? 1 : 0; jml += t; if (b >= 37.5) on = false; else if (b < 37) on = true; t += ((on ? 24 : 0) - 1.7 * (t - 27)) / 2500; }
      M.push({ t: jml / 60, lo, hi, nyala: nyala / 60 });
    }
    return M;
  }
  function penetas(root) {
    const q = (s) => root.querySelector(s); let rk = 0.1, pisah = false;
    root.innerHTML = kepala(T("Kotak Penetas", "The Hatching Box"), T("Ubah kabel ground, lalu lihat suhu kotak selama 90 menit.", "Change the ground wire, then watch the box for 90 minutes."))
      + `<div class="lt-svg mk-gambar" data-g></div><div class="sim-options"><label>${T("Kabel", "Wire")} <input type="range" min="0" max="15" value="10" data-r> <b data-tr></b></label></div><div class="lt-baris"><span>${T("Sensor", "Sensor")}</span><span><button class="sim-btn lt-pil" type="button" data-s="0">${T("ground bersama", "shared ground")}</button><button class="sim-btn lt-pil" type="button" data-s="1">${T("ground terpisah", "separate ground")}</button></span></div><div class="sim-readout" aria-live="polite" data-p></div>`;
    function g() {
      const M = jalan(rk, pisah), X = (m) => 62 + m / 90 * 556, Y = (s) => 214 - (s - 26) / 13 * 186, akhir = M.slice(-20), rata = akhir.reduce((a, b) => a + b.t, 0) / 20, lo = Math.min(...akhir.map((x) => x.lo)), hi = Math.max(...akhir.map((x) => x.hi)), nyala = akhir.reduce((a, b) => a + b.nyala, 0) / 20;
      const pita = M.map((x, i) => `${i ? "L" : "M"}${X(i + .5).toFixed(1)} ${(Y(x.hi) - 3).toFixed(1)}`).join(" ") + M.map((x, i) => ` L${X(89.5 - i).toFixed(1)} ${(Y(M[89 - i].lo) + 3).toFixed(1)}`).join("") + "Z", beda = hi - rata > 0.75;
      q("[data-g]").innerHTML = `<svg viewBox="0 0 640 276" role="img" aria-label="${T("Grafik suhu kotak dan angka di layar", "Graph of the box temperature and the number on the screen")}">`
        + [30, 35, 37.5].map((v) => `<path d="M62 ${Y(v)} H618" stroke="${K.garis}" stroke-width="2"/>` + tulis(54, Y(v) + 6, angka(v, 1), K.ink, 18, "end")).join("") + `<path d="M62 ${Y(26)} H618" stroke="${K.ink}" stroke-width="3"/>` + [0, 30, 60, 90].map((m) => tulis(X(m), 238, m, K.ink, 18)).join("") + tulis(340, 264, T("menit", "minutes"), K.abu, 17)
        + `<path d="${pita}" fill="${beda ? K.muda : K.hijau}"/><path d="${M.map((x, i) => `${i ? "L" : "M"}${X(i + .5).toFixed(1)} ${Y(x.t).toFixed(1)}`).join(" ")}" fill="none" stroke="${K.navy}" stroke-width="5" stroke-linejoin="round"/>`
        + `<path d="M300 160 h34" stroke="${K.navy}" stroke-width="6"/>` + tulis(344, 166, T("suhu sebenarnya", "true temperature"), K.ink, 18, "start") + `<path d="M300 188 h34" stroke="${beda ? K.muda : K.hijau}" stroke-width="12"/>` + tulis(344, 194, T("angka di layar", "number on screen"), K.ink, 18, "start") + `</svg>`;
      q("[data-tr]").textContent = angka(rk, 2, true) + " Ω"; root.querySelectorAll("[data-s]").forEach((b) => b.setAttribute("aria-pressed", String((b.dataset.s === "1") === pisah)));
      const vg = pisah ? 0 : I * rk;
      q("[data-p]").innerHTML = T(`Suhu kotak sekitar <b>${angka(rata, 1, true)} °C</b>, dan pemanas menyala ${angka(nyala * 100, 0)}% dari waktunya. `, `The box is at about <b>${angka(rata, 1, true)} °C</b>, and the heater is on ${angka(nyala * 100, 0)}% of the time. `)
        + (pisah ? T("Arus pemanas tidak lagi melewati ground sensor, jadi hambatan kabelnya tidak berpengaruh.", "The heater current no longer passes through the sensor ground, so the wire resistance has no effect.")
          : vg === 0 ? T("Kabel tanpa hambatan hanya ada di atas kertas. Geser sedikit untuk melihat kabel yang sebenarnya.", "A wire without resistance exists only on paper. Move the slider to see a real wire.")
          : T(`Ground sensor naik ${angka(vg, 2, true)} V setiap kali pemanas menyala, jadi layar menunjukkan antara ${angka(lo, 1, true)} dan ${angka(hi, 1, true)} °C.`, `The sensor ground rises by ${angka(vg, 2, true)} V whenever the heater is on, so the screen shows between ${angka(lo, 1, true)} and ${angka(hi, 1, true)} °C.`));
      root.hasil = { rata, lo, hi, nyala };
    }
    q("[data-r]").addEventListener("input", (e) => { rk = +e.target.value / 100; g(); }); root.querySelectorAll("[data-s]").forEach((b) => b.addEventListener("click", () => { pisah = b.dataset.s === "1"; g(); })); g(); root.atur = (r, p) => { rk = r; pisah = p; g(); return root.hasil; };
  }

  /* ---------- 2. Tujuh petunjuk dengan angka baru ---------- */
  function acakan(benih) { let a = benih >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function buat(r) {
    const pilih = (L) => L[Math.floor(r() * L.length)], S = [], P = pilih([18, 24, 30, 36, 48, 60]), i = P / 12, n = (x, d = 2) => angka(x, d), batas = pilih([30, 32, 35, 38, 40, 45]), geser = pilih([.5, 1, 1.5, 2, 3, 3.5]), rd = pilih([.02, .04, .05, .08]), nyala = pilih([12, 15, 20, 30, 40, 45]), kar = pilih([6, 12, 15, 18, 24, 30]), baud = pilih([9600, 19200, 115200]), A = 1200 + 50 * Math.floor(r() * 33), rk = pilih([.02, .03, .05, .08, .1, .12]);
    S.push({ t: T("Siapa menuruti siapa?", "Who obeys whom?"), q: T(`Program mematikan pemanas ketika bacaannya ${n(batas)} °C. Sensornya melaporkan ${n(geser)} °C terlalu tinggi. Di suhu sebenarnya berapa pemanas mati?`, `The program turns the heater off when the reading is ${n(batas)} °C. The sensor reports ${n(geser)} °C too high. At which true temperature does the heater turn off?`), j: batas - geser, u: "°C", h: T("Loop tertutup menjaga bacaan, bukan suhu (Bab 1).", "A closed loop maintains the reading, not the temperature (Chapter 1)."), c: `${n(batas)} − ${n(geser)} = ${n(batas - geser)} °C.` });
    S.push({ t: T("Arus pemanas", "Heater current"), q: T(`Pemanasnya 12 V ${P} W. Berapa arusnya?`, `The heater is 12 V ${P} W. What is its current?`), j: i, u: "A", h: T("Daya dibagi tegangan (Bab 2).", "Power divided by voltage (Chapter 2)."), c: `${P} : 12 = ${n(i)} A.` });
    S.push({ t: T("Panas di sakelar", "Heat in the switch"), q: T(`Hambatan MOSFET-nya ${n(rd)} Ω. Berapa daya yang terbuang di MOSFET saat pemanas menyala?`, `The MOSFET has a resistance of ${n(rd)} Ω. How much power is lost in it while the heater is on?`), j: i * i * rd, u: "W", h: T("Kuadrat arus dikali hambatan (Bab 3).", "Current squared times resistance (Chapter 3)."), c: `${n(i)}² · ${n(rd)} = ${n(i * i * rd, 3)} W.` });
    S.push({ t: T("Jejak waktu", "Traces in time"), q: T(`Dalam satu menit pemanas ${P} W menyala selama ${nyala} detik. Berapa daya rata-ratanya?`, `Within one minute the ${P} W heater is on for ${nyala} seconds. What is its average power?`), j: P * nyala / 60, u: "W", h: T("Siklus kerja dikali daya penuh (Bab 4).", "Duty cycle times full power (Chapter 4)."), c: `${nyala} : 60 · ${P} = ${n(P * nyala / 60)} W.` });
    S.push({ t: T("Satu baris catatan", "One line of the log"), q: T(`Satu baris berisi ${kar} karakter dan dikirim lewat UART pada ${baud} baud. Berapa milidetik lamanya?`, `One line has ${kar} characters and is sent over UART at ${baud} baud. How many milliseconds does it take?`), j: kar * 10 / baud * 1000, u: "ms", h: T("Setiap karakter memerlukan 10 bit (Bab 5).", "Every character takes 10 bits (Chapter 5)."), c: `${kar} · 10 : ${baud} = ${n(kar * 10 / baud * 1000, 2)} ms.` });
    S.push({ t: T("Angka mentah", "The raw number"), q: T(`Termistor berada di sisi 3,3 V, dan resistor 10 kΩ di sisi ground. ADC 12 bit memberi ${A}. Berapa hambatan termistornya?`, `The thermistor is on the 3.3 V side, and a 10 kΩ resistor is on the ground side. The 12-bit ADC gives ${A}. What is the thermistor resistance?`), j: 10 * (4095 / A - 1), u: "kΩ", h: T("Pakai Sifat 6.4 untuk sensor di atas (Bab 6).", "Use Property 6.4 for a sensor on top (Chapter 6)."), c: `10 · (4095 : ${A} − 1) = ${n(10 * (4095 / A - 1))} kΩ.` });
    S.push({ t: T("Kabel ground", "The ground wire"), q: T(`Arus pemanas pulang lewat kabel ${n(rk)} Ω yang juga dipakai sensor. Berapa milivolt ground sensornya naik?`, `The heater current returns through a ${n(rk)} Ω wire that the sensor also uses. By how many millivolts does the sensor ground rise?`), j: i * rk * 1000, u: "mV", h: T("Arus dikali hambatan kabel (Bab 7). Arusnya sudah kamu hitung di petunjuk kedua.", "Current times wire resistance (Chapter 7). You calculated the current in the second clue."), c: `${n(i)} · ${n(rk)} = ${n(i * rk, 3)} V = ${n(i * rk * 1000, 0)} mV.` });
    S.forEach((x) => { if (EN) x.c = x.c.replace(/ : /g, " ÷ "); ["q", "c"].forEach((k) => { x[k] = x[k].replace(/(\d) (?=(W|V|A|Ω|kΩ|mV|ms|°C)(?![A-Za-z]))/g, "$1\u00a0"); }); });
    return S;
  }
  const urai = (v) => { v = v.trim().replace(/[−–]/g, "-").replace(/\s/g, ""); if (!/^-?\d+([.,]\d+)?$/.test(v)) return NaN; return parseFloat(v.replace(",", ".")); }, cocok = (x, j) => Math.abs(x - j) <= Math.max(Math.abs(j) * .02, .0051);
  function tujuh(root) {
    let benih = root.dataset.benih ? +root.dataset.benih : Math.floor(Math.random() * 1e9), S, buka;
    root.innerHTML = kepala(T("Tujuh Petunjuk", "Seven Clues"), T("Isi angkanya saja, lalu tekan Periksa. Selisih sampai 2% masih diterima.", "Type the number only, then press Check. A difference of up to 2% is accepted."))
      + `<div class="tp-tanda" style="display:flex;gap:.35rem;justify-content:center;margin:.7rem 0"></div><ol class="tp-soal" style="list-style:none;padding:0;margin:0"></ol><div class="sim-readout" aria-live="polite"></div><div class="sim-options"><button class="sim-btn" type="button" data-baru>${T("Kotak baru", "New box")}</button></div>`;
    const $ = (q) => root.querySelector(q);
    function tanda() {
      $(".tp-tanda").innerHTML = S.map((x, i) => `<span style="flex:0 1 2.3rem;height:2.3rem;display:grid;place-items:center;border-radius:50%;font-weight:700;background:${buka[i] ? "#CFEBE2" : "#21346B"};color:${buka[i] ? "#0B5C49" : "#fff"}">${buka[i] ? "✓" : i + 1}</span>`).join("");
      const n = buka.filter(Boolean).length; $(".sim-readout").innerHTML = n === 7 ? T(`<b>Kasusnya selesai!</b> Pelakunya kabel ground, yang naik ${angka(S[6].j, 0)}\u00a0mV setiap kali pemanas menyala. Tekan Kotak baru untuk angka yang berbeda.`, `<b>Case closed!</b> The culprit is the ground wire, which rises by ${angka(S[6].j, 0)}\u00a0mV whenever the heater is on. Press New box for different numbers.`) : T(`${n} dari 7 petunjuk sudah terjawab.`, `${n} of 7 clues are solved.`);
    }
    function mulai() {
      S = buat(acakan(benih)); buka = S.map(() => false); $(".tp-soal").innerHTML = "";
      S.forEach((x, i) => {
        const li = document.createElement("li"); li.style.cssText = "border-top:1px solid rgba(33,52,107,.18);padding:.75rem 0";
        li.innerHTML = `<div style="font-weight:700">${i + 1}. ${x.t}</div><div style="margin:.25rem 0 .5rem;line-height:1.6">${x.q}</div><div class="sim-options" style="margin-top:.2rem;gap:.45rem"><input type="text" inputmode="decimal" maxlength="9" aria-label="${T("Jawaban petunjuk", "Answer for clue")} ${i + 1}" style="width:4.6rem;height:2.7rem;text-align:center;padding:0 .3rem"><b style="min-width:1.4rem">${x.u}</b><button class="sim-btn" type="button" data-b>${T("Periksa", "Check")}</button><button class="sim-btn" type="button" data-p>${T("Bantuan", "Help")}</button></div><div data-w aria-live="polite" style="margin-top:.35rem"></div>`;
        const w = li.querySelector("[data-w]"), e = li.querySelector("input"), coba = () => {
          if (buka[i]) return; const v = urai(e.value); if (Number.isNaN(v)) { w.textContent = T("Isi dengan angka, misalnya 2,5.", "Fill in a number, for example 2.5."); return; }
          if (cocok(v, x.j)) { buka[i] = true; e.disabled = true; w.innerHTML = `<b style="color:#0B5C49">${T("Benar.", "Correct.")}</b> ${x.c}`; tanda(); }
          else { const k = Math.abs(v / x.j), ribu = [1000, .001].some((f) => Math.abs(k / f - 1) < .02); w.innerHTML = `<b style="color:#A3302A">${T("Belum tepat.", "Not yet.")}</b> ${ribu ? T("Angkanya sudah benar, tetapi awalan satuannya belum.", "The digits are right, but the unit prefix is not.") : T("Periksa hitunganmu, atau tekan Bantuan.", "Check your work, or press Help.")}`; }
        };
        li.querySelector("[data-b]").addEventListener("click", coba); e.addEventListener("keydown", (k) => { if (k.key === "Enter") coba(); }); li.querySelector("[data-p]").addEventListener("click", () => { if (!buka[i]) w.textContent = x.h; }); $(".tp-soal").appendChild(li);
      }); tanda();
    }
    $("[data-baru]").addEventListener("click", () => { benih = (benih * 48271 + 11) % 2147483647; mulai(); root.scrollIntoView({ block: "start" }); }); mulai(); root.soal = () => S;
  }
  window.__petunjuk = { buat, acakan };
  const ALAT = { penetas, tujuhpetunjuk: tujuh };
  function init() { Object.keys(ALAT).forEach((k) => document.querySelectorAll(`.sim[data-sim="${k}"]`).forEach((r) => { r.classList.add("lt"); ALAT[k](r); })); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
