/* Alat interaktif Bab 15 — Buku Ajar Sistem Tertanam dan Sensor. Tanpa pustaka luar.
   Pemakaian: <div class="sim" data-sim="klinik|sumbu|jarakbaca"></div>
   data-benih="7" untuk urutan yang tetap */
(function () {
  "use strict";
  const EN = typeof document !== "undefined" && (document.documentElement.lang || "").toLowerCase().startsWith("en"), T = (id, en) => (EN ? en : id);
  const K = { navy: "#21346B", teal: "#0E8C6E", red: "#C2413A", ink: "#1D2333", abu: "#5A6072", garis: "#E3E7F1", emas: "#A66A12", biru: "#2F6FE4", kayu: "#8A5A2B" };
  const angka = (x, d = 1, tetap = true) => { let s = (Math.round(Math.abs(x) * 10 ** d + 1e-9) / 10 ** d).toFixed(d); if (x < 0 && +s !== 0) s = "-" + s; if (!tetap && s.includes(".")) s = s.replace(/0+$/, "").replace(/\.$/, ""); const [a, b] = s.replace("-", "−").split("."); return a.replace(/\B(?=(\d{3})+(?!\d))/g, EN ? "," : ".") + (b ? (EN ? "." : ",") + b : ""); };
  const kepala = (j, s) => `<div class="sim-head"><div class="sim-title">${j}</div><div class="sim-sub">${s}</div></div>`;
  const tulis = (x, y, s, w = K.ink, u = 18, a = "middle") => `<text x="${x}" y="${y}" text-anchor="${a}" font-size="${u}" font-weight="700" fill="${w}">${s}</text>`;
  const acakan = (b) => { let s = b % 2147483647 || 1; return () => (s = (s * 48271) % 2147483647) / 2147483647; };
  const tombol = (d, t) => `<button class="sim-btn" type="button" data-${d}>${t}</button>`;
  const pil = (d, v, t) => `<button class="sim-btn lt-pil" type="button" data-${d}="${v}">${t}</button>`;
  const geser = (d, t, a, b, l, v) => `<div class="sim-options"><label>${t} <input type="range" min="${a}" max="${b}" step="${l}" value="${v}" data-${d}></label><b data-t${d} style="white-space:nowrap"></b></div>`;
  const gambarSvg = (h, label, isi) => `<svg viewBox="0 0 640 ${h}" role="img" aria-label="${label}">${isi}</svg>`;

  /* ---------- 1. Klinik kerusakan ---------- */
  // Setiap uji punya beberapa kemungkinan hasil: [hipotesis yang masih bertahan, bunyi hasilnya]. Setiap hipotesis muncul tepat sekali di setiap uji.
  const GANTI = { m: 30, n: ["Ganti semua komponennya", "Replace all components"], h: null };
  const KASUS = [
    { g: ["Pompa tidak menyala, padahal tanahnya kering.", "The pump does not start, although the soil is dry."],
      H: [["pompanya rusak", "the pump is broken"], ["kabel kendali relay lepas", "the control wire of the relay is off"], ["ambang di program salah", "the threshold in the program is wrong"], ["catu daya pompa mati", "the power supply of the pump is dead"]],
      U: [{ m: 1, n: ["Baca keputusan program di Serial Monitor", "Read the program's decision in the Serial Monitor"], h: [[[0, 1, 3], ["Tertulis: menyala.", "It says: on."]], [[2], ["Tertulis: diam.", "It says: off."]]] },
          { m: 1, n: ["Dengarkan bunyi klik relay", "Listen for the click of the relay"], h: [[[0, 3], ["Relaynya berbunyi klik.", "The relay clicks."]], [[1, 2], ["Relaynya diam.", "The relay is silent."]]] },
          { m: 2, n: ["Ukur catu daya pompa", "Measure the power supply of the pump"], h: [[[0, 1, 2], ["Tegangannya normal.", "The voltage is normal."]], [[3], ["Tegangannya 0 V.", "The voltage is 0 V."]]] },
          { m: 5, n: ["Sambungkan pompa ke catu daya cadangan", "Connect the pump to a spare power supply"], h: [[[1, 2, 3], ["Pompanya berputar.", "The pump runs."]], [[0], ["Pompanya tetap diam.", "The pump still does not run."]]] }, GANTI] },
    { g: ["Jarak dari HC-SR04 selalu terbaca 0 cm.", "The distance from the HC-SR04 always reads 0 cm."],
      H: [["kabel Echo putus", "the Echo wire is broken"], ["sensornya tidak mendapat 5 V", "the sensor does not get 5 V"], ["nomor pin di program salah", "a pin number in the program is wrong"], ["tidak ada benda dalam jangkauannya", "there is no object within its range"]],
      U: [{ m: 1, n: ["Letakkan buku 30 cm di depannya", "Place a book 30 cm in front of it"], h: [[[0, 1, 2], ["Tetap 0 cm.", "Still 0 cm."]], [[3], ["Terbaca 30 cm.", "It reads 30 cm."]]] },
          { m: 2, n: ["Ukur tegangan di kaki VCC sensor", "Measure the voltage at the VCC pin of the sensor"], h: [[[0, 2, 3], ["Terbaca 5,0 V.", "It reads 5.0 V."]], [[1], ["Terbaca 0 V.", "It reads 0 V."]]] },
          { m: 4, n: ["Unggah program contoh yang pinnya pasti benar, dengan buku di depannya", "Upload an example program with correct pins, with a book in front"], h: [[[2, 3], ["Jaraknya terbaca.", "The distance is read."]], [[0, 1], ["Tetap 0 cm.", "Still 0 cm."]]] },
          { m: 3, n: ["Uji sambungan kabel Echo", "Test the continuity of the Echo wire"], h: [[[1, 2, 3], ["Multimeter berbunyi.", "The multimeter beeps."]], [[0], ["Multimeter diam.", "The multimeter is silent."]]] }, GANTI] },
    { g: ["Papan memulai ulang setiap beberapa menit.", "The board restarts every few minutes."],
      H: [["tegangannya turun saat pemanas menyala", "the voltage drops when the heater is on"], ["program memakai memori di luar batasnya", "the program uses memory outside its limits"], ["loop() kadang tertahan terlalu lama", "loop() is sometimes held up for too long"]],
      U: [{ m: 1, n: ["Baca catatan sebab mulai ulang", "Read the record of restart causes"], h: [[[0], ["Tertulis: tegangan sempat turun.", "It says: the voltage dropped."]], [[1], ["Tertulis: program rusak.", "It says: the program crashed."]], [[2], ["Tertulis: loop() terlalu lama.", "It says: loop() took too long."]]] },
          { m: 3, n: ["Ukur 5 V sambil menyalakan pemanas", "Measure 5 V while switching the heater on"], h: [[[1, 2], ["Tetap 5,0 V.", "It stays at 5.0 V."]], [[0], ["Turun menjadi 4,0 V.", "It drops to 4.0 V."]]] },
          { m: 15, n: ["Cabut pemanasnya, lalu tunggu", "Disconnect the heater, and then wait"], h: [[[1, 2], ["Papannya tetap memulai ulang.", "The board still restarts."]], [[0], ["Papannya tidak memulai ulang lagi.", "The board no longer restarts."]]] }, GANTI] },
    { g: ["Laporan ke dasbor hilang setiap malam.", "Reports to the dashboard go missing every night."],
      H: [["routernya dimatikan orang", "someone switches the router off"], ["akinya habis", "the battery runs out"], ["dasbornya menolak karena kuotanya habis", "the dashboard refuses because its quota is used up"], ["programnya macet", "the program hangs"]],
      U: [{ m: 1, n: ["Lihat apakah angka di OLED masih berubah pada malam hari", "See whether the number on the OLED still changes at night"], h: [[[0, 2], ["Angkanya masih berubah.", "The number still changes."]], [[1, 3], ["Layarnya mati atau diam.", "The screen is dark or frozen."]]] },
          { m: 2, n: ["Cari Wi-Fi itu dengan ponsel pada malam hari", "Look for that Wi-Fi with a phone at night"], h: [[[1, 2, 3], ["Jaringannya ada.", "The network is there."]], [[0], ["Jaringannya tidak ada.", "The network is not there."]]] },
          { m: 3, n: ["Ukur tegangan aki pada malam hari", "Measure the battery voltage at night"], h: [[[0, 2, 3], ["Tegangannya normal.", "The voltage is normal."]], [[1], ["Tegangannya jauh turun.", "The voltage has dropped a lot."]]] },
          { m: 2, n: ["Kirim satu laporan dari laptop lewat paket data ponsel", "Send one report from a laptop over the phone's mobile data"], h: [[[0, 1, 3], ["Laporannya diterima.", "The report is accepted."]], [[2], ["Laporannya ditolak.", "The report is refused."]]] }, GANTI] },
    { g: ["Suhu dari sensor 2 °C lebih tinggi daripada termometer.", "The sensor reads 2 °C higher than the thermometer."],
      H: [["sensornya belum dikalibrasi", "the sensor has not been calibrated"], ["sensornya terlalu dekat dengan pemanas", "the sensor is too close to the heater"], ["termometernya yang salah", "the thermometer is wrong"]],
      U: [{ m: 2, n: ["Dekatkan sensor ke ujung termometer", "Move the sensor next to the tip of the thermometer"], h: [[[0, 2], ["Selisihnya tetap 2 °C.", "The difference is still 2 °C."]], [[1], ["Selisihnya hilang.", "The difference is gone."]]] },
          { m: 3, n: ["Bandingkan dengan termometer kedua", "Compare with a second thermometer"], h: [[[0, 1], ["Kedua termometer sama.", "Both thermometers agree."]], [[2], ["Kedua termometer berbeda 2 °C.", "The thermometers differ by 2 °C."]]] },
          { m: 10, n: ["Celupkan keduanya ke air es", "Put both of them in ice water"], h: [[[0], ["Sensor 2 °C, termometer 0 °C.", "Sensor 2 °C, thermometer 0 °C."]], [[1], ["Keduanya 0 °C.", "Both read 0 °C."]], [[2], ["Sensor 0 °C, termometer −2 °C.", "Sensor 0 °C, thermometer −2 °C."]]] }, GANTI] }];
  const hasilUji = (u, sebab) => (u.h ? u.h.find(([S]) => S.includes(sebab)) : null);
  const sisa = (kasus, dipakai, sebab) => dipakai.reduce((A, j) => { const r = hasilUji(kasus.U[j], sebab); return r ? A.filter((i) => r[0].includes(i)) : A; }, kasus.H.map((_, i) => i));
  function klinik(root) {
    const r = acakan(+root.dataset.benih || Math.floor(Math.random() * 1e9) + 1), q = (x) => root.querySelector(x), L = EN ? 1 : 0; let k = 0, sebab, dipakai, tebak, skor = { kasus: 0, benar: 0, menit: 0 };
    const baru = () => { sebab = Math.floor(r() * KASUS[k].H.length); dipakai = []; tebak = null; };
    root.innerHTML = kepala(T("Klinik Kerusakan", "The Fault Clinic"), T("Sebabnya hanya satu. Pilih uji untuk mencoret hipotesis, lalu pilih sebabnya.", "There is only one cause. Choose tests to cross out hypotheses, and then choose the cause.")) + `<div class="sim-readout" data-g></div><div style="display:grid;gap:.6rem 1rem;align-items:start;margin:.5rem 0;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr))"><div><div class="sim-sub" style="margin:0 0 .3rem">${T("Uji yang tersedia", "Tests you can do")}</div><div data-u style="display:grid;gap:.45rem"></div></div><div><div class="sim-sub" style="margin:0 0 .3rem">${T("Sebabnya adalah", "The cause is")}</div><div data-h style="display:grid;gap:.45rem"></div></div></div><div class="sim-readout" aria-live="polite" data-r></div><div class="sim-controls">${tombol("lanjut", T("Kasus berikutnya", "Next case"))}</div>`;
    const gaya = "border-radius:.8rem;width:100%;text-align:left;white-space:normal;height:auto;line-height:1.35;padding:.5rem .75rem";
    function gambar() {
      const C = KASUS[k], S = sisa(C, dipakai, sebab), menit = dipakai.reduce((s, j) => s + C.U[j].m, 0), selesai = tebak !== null;
      q("[data-g]").innerHTML = `${T("Kasus", "Case")} ${k + 1} ${T("dari", "of")} ${KASUS.length}. <b>${C.g[L]}</b>`;
      q("[data-u]").innerHTML = C.U.map((u, j) => { const sudah = dipakai.includes(j), h = sudah ? hasilUji(u, sebab) : null; return `<button class="sim-btn" type="button" data-uji="${j}" ${sudah || selesai ? "disabled" : ""} style="${gaya}${sudah ? ";opacity:1;background:#F2F4FA;color:#1D2333" : ""}">${u.n[L]} (${u.m} ${T("menit", u.m === 1 ? "minute" : "minutes")})${sudah ? `<br><b style="color:${h ? K.teal : K.red}">${h ? h[1][L] : T("Alatnya hidup, tetapi sebabnya tidak diketahui.", "The device works, but nobody knows the cause.")}</b>` : ""}</button>`; }).join("");
      q("[data-h]").innerHTML = C.H.map((h, i) => { const coret = !S.includes(i), w = selesai && i === sebab ? `;background:#DDF2EA;border-color:${K.teal};color:#0B5E4A` : selesai && i === tebak ? `;background:#F8DEDB;border-color:${K.red};color:#8E2E27` : ""; return `<button class="sim-btn" type="button" data-hip="${i}" ${selesai ? "disabled" : ""} style="${gaya};opacity:${coret && !(selesai && i === sebab) ? ".55" : "1"}${coret ? ";text-decoration:line-through" : ""}${w}">${h[L]}</button>`; }).join("");
      let t = selesai ? "" : S.length === C.H.length ? T(`${C.H.length} hipotesis masih mungkin.`, `${C.H.length} hypotheses are still possible.`) : S.length > 1 ? T(`Tinggal ${S.length} hipotesis, sesudah ${menit} menit.`, `${S.length} hypotheses are left after ${menit} ${menit === 1 ? "minute" : "minutes"}.`) : T(`Tinggal satu hipotesis, sesudah ${menit} menit. Pilih sebabnya.`, `One hypothesis is left after ${menit} ${menit === 1 ? "minute" : "minutes"}. Choose the cause.`);
      if (selesai) { const benar = tebak === sebab; t = (benar ? (S.length === 1 ? T(`<b>Benar, dan terbukti.</b> Waktunya ${menit} menit.`, `<b>Right, and proven.</b> It took ${menit} ${menit === 1 ? "minute" : "minutes"}.`) : T(`<b>Benar, tetapi belum terbukti.</b> Masih ada ${S.length} hipotesis yang cocok dengan buktimu.`, `<b>Right, but not proven.</b> ${S.length} hypotheses still fit your evidence.`)) : T(`<b>Bukan itu.</b> Sebabnya: ${C.H[sebab][0]}.`, `<b>That is not it.</b> The cause: ${C.H[sebab][1]}.`)) + `<br>${T(`Sejauh ini benar ${skor.benar} dari ${skor.kasus} kasus, dengan total ${skor.menit} menit pengujian.`, `So far ${skor.benar} of ${skor.kasus} cases are right, with ${skor.menit} minutes of testing in total.`)}`; }
      q("[data-r]").innerHTML = t; q("[data-lanjut]").disabled = !selesai; q("[data-lanjut]").textContent = k === KASUS.length - 1 ? T("Mulai lagi dari kasus 1", "Start again from case 1") : T("Kasus berikutnya", "Next case");
    }
    q("[data-u]").addEventListener("click", (e) => { const b = e.target.closest("[data-uji]"); if (!b || b.disabled || tebak !== null) return; dipakai.push(+b.dataset.uji); gambar(); });
    q("[data-h]").addEventListener("click", (e) => { const b = e.target.closest("[data-hip]"); if (!b || b.disabled || tebak !== null) return; tebak = +b.dataset.hip; skor.kasus++; skor.benar += tebak === sebab; skor.menit += dipakai.reduce((s, j) => s + KASUS[k].U[j].m, 0); gambar(); });
    q("[data-lanjut]").addEventListener("click", () => { k = (k + 1) % KASUS.length; if (k === 0) skor = { kasus: 0, benar: 0, menit: 0 }; baru(); gambar(); }); baru(); gambar(); root.lihat = () => ({ k, sebab, skor });
  }

  /* ---------- 2. Grafik yang menipu ---------- */
  const MATI = [172, 178, 169, 181, 175], SEKAT = [183, 190, 179, 188, 185];
  const bohong = (a, b, lo) => ({ gambar: ((b - lo) / (a - lo) - 1) * 100, data: (b / a - 1) * 100, F: ((b - lo) / (a - lo) - 1) / (b / a - 1) });
  function sumbu(root) {
    let awal = 0, titik = false; const q = (x) => root.querySelector(x);
    root.innerHTML = kepala(T("Grafik yang Menipu", "The Chart That Deceives"), T("Datanya tidak pernah berubah. Yang berubah hanya awal sumbunya.", "The data never change. Only the start of the axis does.")) + geser("a", T("Sumbu mulai dari", "Axis starts at"), 0, 170, 5, awal) + `<div class="lt-baris"><span>${T("Tampilkan", "Show")}</span><span>${pil("p", "0", T("batang", "bars"))}${pil("p", "1", T("titik percobaan", "trial points"))}</span></div><div class="lt-svg mk-gambar" data-gb></div><div class="sim-readout" aria-live="polite" data-r></div>`;
    function gambar() {
      const lo = titik ? Math.min(awal, 165) : awal, hi = 200, Y = (v) => 270 - (v - lo) / (hi - lo) * 240, B = bohong(175, 185, lo); let g = "";
      const l = hi - lo > 120 ? 50 : hi - lo > 60 ? 20 : 10, G = [lo]; for (let v = Math.ceil((lo + 1e-9) / l) * l; v <= hi; v += l) if (v - lo > (hi - lo) * .08) G.push(v);
      g += G.map((v) => `<path d="M80 ${Y(v).toFixed(1)} H616" stroke="${v === lo ? K.ink : K.garis}" stroke-width="${v === lo ? 3 : 2}"/>` + tulis(70, (Y(v) + 6).toFixed(1), String(v), v === lo && lo > 0 ? K.red : K.abu, 18, "end")).join("");
      [[230, 175, K.biru, MATI, T("kipas mati", "fan off")], [466, 185, K.emas, SEKAT, T("dengan sekat", "with baffle")]].forEach(([x, m, w, D, s]) => {
        if (!titik) g += `<rect x="${x - 62}" y="${Y(m).toFixed(1)}" width="124" height="${(270 - Y(m)).toFixed(1)}" fill="${w}"/>` + tulis(x, (Y(m) - 9).toFixed(1), String(m), w, 21);
        else g += D.map((v, i) => `<circle cx="${x - 56 + i * 28}" cy="${Y(v).toFixed(1)}" r="8" fill="${w}" stroke="#fff" stroke-width="2"/>`).join("") + `<path d="M${x - 74} ${Y(m).toFixed(1)} H${x + 74}" stroke="${K.ink}" stroke-width="3"/>`;
        g += tulis(x, 300, s, K.ink, 19);
      });
      g += tulis(80, 18, T("waktu pulih (detik)", "recovery time (seconds)"), K.abu, 17, "start");
      q("[data-gb]").innerHTML = gambarSvg(312, T("Grafik waktu pulih 175 dan 185 detik dengan awal sumbu yang bisa diubah", "A chart of the recovery times 175 and 185 seconds with a movable start of the axis"), g); q("[data-ta]").textContent = String(lo);
      const kali = (185 - lo) / (175 - lo);
      q("[data-r]").innerHTML = titik ? T(`Setiap titik satu percobaan, dan garis hitam rata-ratanya. Rentang keduanya 169 sampai 181 dan 179 sampai 190, jadi bertumpang tindih sedikit. Selisih rata-ratanya 10 detik.`, `Each point is one trial, and the black line is the average. The ranges are 169 to 181 and 179 to 190, so they overlap a little. The averages differ by 10 seconds.`) + `<br>${T("Titik dibaca dari letaknya, jadi memotong sumbu tidak menipu seperti pada batang.", "Points are read by their position, so cutting the axis does not deceive as it does with bars.")}`
        : `${T("Batang kedua tampak", "The second bar looks")} <b>${angka(kali, 2, false)} ${T("kali", "times")}</b> ${T("setinggi batang pertama.", "as tall as the first bar.")}<br>${T("Faktor kebohongan", "Lie factor")} = ${angka(B.gambar, 1, false)}% ${T(":", "÷")} ${angka(B.data, 1)}% = <b>${angka(B.F, 1, false)}</b>. ${B.F < 1.05 ? T("Grafiknya jujur.", "The chart is honest.") : B.F < 2 ? T("Kesannya mulai berlebihan.", "The impression is starting to be exaggerated.") : T("Pembacanya tertipu, walaupun semua angkanya benar.", "The reader is deceived, although every number is right.")}`;
      root.querySelectorAll("[data-p]").forEach((x) => x.setAttribute("aria-pressed", String((x.dataset.p === "1") === titik)));
    }
    q("[data-a]").addEventListener("input", (e) => { awal = +e.target.value; gambar(); }); root.querySelectorAll("[data-p]").forEach((x) => x.addEventListener("click", () => { titik = x.dataset.p === "1"; gambar(); })); gambar();
  }

  /* ---------- 3. Dari jarak dua meter ---------- */
  const PT = 25.4 / 72, tinggiHuruf = (pt) => pt * PT * .7, menitBusur = (pt, m) => Math.atan(tinggiHuruf(pt) / (m * 1000)) * 180 / Math.PI * 60, ptMinimal = (m, menit = 10) => m * 1000 * Math.tan(menit / 60 * Math.PI / 180) / (PT * .7);
  function jarakbaca(root) {
    let m = 2, pt = 12; const q = (x) => root.querySelector(x);
    root.innerHTML = kepala(T("Dari Jarak Dua Meter", "From Two Meters Away"), T("Atur jarak dan ukuran huruf. Contoh tulisannya dikaburkan seperti yang dilihat mata yang normal dari jarak itu.", "Set the distance and the letter size. The sample text is blurred the way a normal eye sees it from that distance.")) + geser("m", T("Jarak", "Distance"), .5, 6, .5, m) + geser("p", T("Huruf", "Letters"), 8, 96, 1, pt) + `<div class="lt-svg mk-gambar" data-gb></div><div class="sim-readout" aria-live="polite" data-r></div>`;
    function gambar() {
      const h = tinggiHuruf(pt), b = menitBusur(pt, m), w = b < 5 ? K.red : b < 10 ? K.emas : K.teal, u = Math.max(20, Math.min(54, 20 + (b - 3) * 1.5)), kabur = b >= 10 ? 0 : b >= 5 ? (10 - b) * .45 + .5 : Math.min(8, 3 + (5 - b) * 1.4); let g = "";
      g += `<rect x="24" y="8" width="592" height="110" rx="10" fill="#fff" stroke="${K.navy}" stroke-width="4"/><g style="filter:blur(${kabur.toFixed(1)}px)">` + tulis(320, (66 + u * .33).toFixed(1), T("8 dari 10 lulus", "8 of 10 passed"), K.ink, u.toFixed(0)) + `</g>`;
      const X = (v) => 24 + Math.min(v, 30) / 30 * 592; g += `<rect x="24" y="168" width="${X(5) - 24}" height="26" fill="#F3C4BF"/><rect x="${X(5)}" y="168" width="${X(10) - X(5)}" height="26" fill="#F6DDA6"/><rect x="${X(10)}" y="168" width="${616 - X(10)}" height="26" fill="#BDE3D5"/>` + [5, 10, 20, 30].map((v) => tulis(X(v) - (v === 30 ? 26 : 0), 216, v === 30 ? "30+" : String(v), K.abu, 17)).join("") + `<path d="M${X(b).toFixed(1)} 164 l-11 -18 h22 Z" fill="${w}"/><path d="M${X(b).toFixed(1)} 164 V198" stroke="${w}" stroke-width="5"/>` + tulis(24, 240, T("sudut huruf di mata (menit busur)", "angle of the letter in the eye (minutes of arc)"), K.abu, 17, "start");
      q("[data-gb]").innerHTML = gambarSvg(250, T("Contoh tulisan yang dikaburkan, dan skala sudut huruf dalam menit busur", "A blurred sample text, and a scale of the letter angle in minutes of arc"), g); q("[data-tm]").textContent = `${angka(m, 1, false)} m`; q("[data-tp]").textContent = `${pt} pt`;
      q("[data-r]").innerHTML = `${T("Tinggi huruf besar", "Capital letter height")} <b>${angka(h, 1)} mm</b>, ${T("sudutnya", "angle")} <b>${angka(b, 1)} ${T("menit busur", "minutes of arc")}</b>. ${b < 5 ? T("Mata yang normal tidak bisa membacanya.", "A normal eye cannot read it.") : b < 10 ? T("Terbaca dengan susah payah.", "It can be read with effort.") : T("Terbaca dengan mudah.", "It can be read easily.")}<br>${T(`Paling kecil yang disarankan untuk jarak ini: <b>${Math.ceil(ptMinimal(m) - 1e-9)} pt</b>.`, `Smallest recommended size for this distance: <b>${Math.ceil(ptMinimal(m) - 1e-9)} pt</b>.`)}`;
    }
    q("[data-m]").addEventListener("input", (e) => { m = +e.target.value; gambar(); }); q("[data-p]").addEventListener("input", (e) => { pt = +e.target.value; gambar(); }); gambar();
  }

  if (typeof module !== "undefined" && module.exports) { module.exports = { KASUS, hasilUji, sisa, bohong, tinggiHuruf, menitBusur, ptMinimal, MATI, SEKAT }; return; }
  const alat = { klinik, sumbu, jarakbaca };
  function mulai() { document.querySelectorAll("[data-sim]").forEach((el) => { const f = alat[el.dataset.sim]; if (!f || el.dataset.siap) return; el.dataset.siap = "1"; el.classList.add("lt"); try { f(el); } catch (e) { el.textContent = T("Alat ini tidak bisa dijalankan.", "This tool cannot run."); console.error(e); } }); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mulai); else mulai();
})();
