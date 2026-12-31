/* Alat interaktif Bab 4 — Buku Ajar Sistem Tertanam dan Sensor. Tanpa pustaka luar.
   Pemakaian: <div class="sim" data-sim="cpu|pwm|kejar|pantul"></div> */
(function () {
  "use strict";
  const EN = (document.documentElement.lang || "").toLowerCase().startsWith("en"), T = (id, en) => (EN ? en : id);
  const K = { navy: "#21346B", teal: "#0E8C6E", gold: "#B7791F", red: "#C2413A", ink: "#1D2333", abu: "#5A6072", garis: "#DDDCD4", biru: "#A9BBF5" };
  const angka = (x, d = 2) => { let s = (Math.round(x * 10 ** d) / 10 ** d).toFixed(d); if (s.includes(".")) s = s.replace(/0+$/, "").replace(/\.$/, ""); const [a, b] = s.replace("-", "−").split("."); return a.replace(/\B(?=(\d{3})+(?!\d))/g, EN ? "," : ".") + (b ? (EN ? "." : ",") + b : ""); };
  const kepala = (j, s) => `<div class="sim-head"><div class="sim-title">${j}</div><div class="sim-sub">${s}</div></div>`;
  const kotak = (x, y, l, t, w, g = "none", tb = 0) => `<rect x="${x}" y="${y}" width="${l}" height="${t}" rx="9" fill="${w}" stroke="${g}" stroke-width="${tb}"/>`;
  const tulis = (x, y, s, w = K.ink, u = 16, a = "middle", f = "") => `<text x="${x}" y="${y}" text-anchor="${a}" font-size="${u}" font-weight="700" fill="${w}"${f ? ` font-family="${f}"` : ""}>${s}</text>`;
  const MONO = "'JetBrains Mono', ui-monospace, monospace";
  /* tombol tekan yang bisa ditahan dengan jari, tetikus, atau spasi */
  function tekan(b, turun, naik) {
    let on = false; const t = (e) => { if (e.cancelable && e.type !== "pointerdown") e.preventDefault(); if (!on) { on = true; b.setAttribute("aria-pressed", "true"); turun(); } }, n = () => { if (on) { on = false; b.setAttribute("aria-pressed", "false"); naik(); } };
    b.style.touchAction = "none"; b.style.userSelect = "none"; b.addEventListener("pointerdown", (e) => { try { b.setPointerCapture(e.pointerId); } catch (_) {} t(e); }); for (const x of ["pointerup", "pointercancel", "lostpointercapture"]) b.addEventListener(x, n);
    b.addEventListener("keydown", (e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) t(e); }); b.addEventListener("keyup", (e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); n(); } }); b.addEventListener("blur", n); b.addEventListener("contextmenu", (e) => e.preventDefault());
  }

  /* ---------- 1. Di Dalam CPU ---------- */
  function cpu(root) {
    const q = (s) => root.querySelector(s), sk = T("skor", "score"), P = [
      [T("baca = digitalRead(4);", "read = digitalRead(4);"), "gpio"], [T("if (baca == LOW)", "if (read == LOW)"), "sram"], [`  ${sk} = ${sk} + 1;`, "sram"], [`digitalWrite(23, ${sk} % 2);`, "gpio"], [T("ulangi loop()", "repeat loop()"), "flash"]];
    root.innerHTML = kepala(T("Di Dalam CPU", "Inside the CPU"), T("Setiap baris dikerjakan dalam tiga langkah: ambil, uraikan, jalankan. Tekan Langkah untuk melihatnya.", "Every line is done in three steps: fetch, decode, execute. Press Step to watch them."))
      + `<div class="lt-svg mk-gambar" data-g></div><div class="sim-controls"><button class="sim-btn sim-primary" type="button" data-l>${T("Langkah", "Step")}</button><button class="sim-btn" type="button" data-p>${T("Satu putaran", "One loop")}</button><button class="sim-btn lt-pil" type="button" data-t aria-pressed="false">${T("Tombol ditahan", "Hold the button")}</button><button class="sim-btn" type="button" data-u>${T("Ulang", "Reset")}</button></div><div class="sim-readout" aria-live="polite" data-r></div>`;
    let S; const awal = () => { S = { i: 0, f: 0, baca: null, skor: 0, led: 0, tahan: false, n: 0, kata: T("Belum ada yang dikerjakan. CPU siap mengambil baris pertama dari flash.", "Nothing has been done yet. The CPU is ready to fetch the first line from flash.") }; };
    function langkah() {
      const [, tuju] = P[S.i], b = P[S.i][0].trim(); S.n++;
      if (S.f === 0) { S.nyala = "flash"; S.kata = T(`<b>Ambil.</b> CPU mengambil baris ${S.i + 1} dari flash: <code>${b}</code>`, `<b>Fetch.</b> The CPU fetches line ${S.i + 1} from flash: <code>${b}</code>`); S.f = 1; return; }
      if (S.f === 1) { S.nyala = "cpu"; S.kata = `<b>${T("Uraikan.", "Decode.")}</b> ` + [T("Artinya: tanyakan keadaan pin D4 kepada GPIO, lalu simpan jawabannya.", "It means: ask the GPIO about pin D4, then store the answer."), T("Artinya: bandingkan isi <code>baca</code> dengan <code>LOW</code>. Kalau tidak sama, baris 3 dilewati.", "It means: compare <code>read</code> with <code>LOW</code>. If they differ, skip line 3."), T(`Artinya: ambil <code>${sk}</code> dari SRAM, tambah satu, simpan lagi.`, `It means: take <code>${sk}</code> from SRAM, add one, store it again.`), T(`Artinya: LED menyala kalau <code>${sk}</code> ganjil, padam kalau genap.`, `It means: the LED is on if <code>${sk}</code> is odd, off if it is even.`), T("Artinya: kembali ke baris 1.", "It means: go back to line 1.")][S.i]; S.f = 2; return; }
      S.nyala = tuju; let ke = S.i + 1; const j = `<b>${T("Jalankan.", "Execute.")}</b> `;
      if (S.i === 0) { S.baca = S.tahan ? "LOW" : "HIGH"; S.kata = j + T(`GPIO menjawab <code>${S.baca}</code>, karena tombol ${S.tahan ? "ditahan" : "dilepas"}. Jawaban itu ditulis di SRAM.`, `The GPIO answers <code>${S.baca}</code>, because the button is ${S.tahan ? "held" : "released"}. The answer is written in SRAM.`); S.nyala = "gpio sram"; }
      else if (S.i === 1) { const y = S.baca === "LOW"; ke = y ? 2 : 3; S.kata = j + (y ? T("Benar, isinya <code>LOW</code>. Lanjut ke baris 3.", "True, it is <code>LOW</code>. Go on to line 3.") : T("Tidak benar, isinya <code>HIGH</code>. Baris 3 dilewati.", "False, it is <code>HIGH</code>. Line 3 is skipped.")); }
      else if (S.i === 2) { S.skor++; S.kata = j + T(`Nilai <code>${sk}</code> di SRAM sekarang ${S.skor}.`, `The value of <code>${sk}</code> in SRAM is now ${S.skor}.`); }
      else if (S.i === 3) { S.led = S.skor % 2; S.kata = j + T(`Pin D23 menjadi ${S.led ? "<code>HIGH</code>, LED menyala" : "<code>LOW</code>, LED padam"}.`, `Pin D23 becomes ${S.led ? "<code>HIGH</code>, the LED is on" : "<code>LOW</code>, the LED is off"}.`); }
      else { ke = 0; S.kata = j + T("Satu putaran selesai. CPU mulai lagi dari baris 1.", "One loop is finished. The CPU starts again at line 1."); }
      S.i = ke; S.f = 0; S.lalu = true;
    }
    function g() {
      const n = (k) => (S.nyala || "").split(" ").includes(k), kt = (k, x, y, l, t, w) => kotak(x, y, l, t, n(k) ? w : "#fff", n(k) ? K.gold : K.garis, n(k) ? 5 : 2.4), tahap = S.f === 0 && S.lalu ? 2 : S.f - 1;
      q("[data-g]").innerHTML = `<svg viewBox="0 0 640 330" role="img" aria-label="${T("Flash, CPU, SRAM, dan GPIO", "Flash, CPU, SRAM, and GPIO")}">
        ${kt("flash", 14, 14, 330, 190, "#DDF3EA")}${tulis(30, 40, "flash", K.teal, 17, "start")}${P.map(([b], i) => (i === S.i && S.f ? kotak(24, 50 + i * 29, 310, 27, "#FBE6BF") : i === S.i ? kotak(24, 50 + i * 29, 310, 27, "none", K.gold, 2) : "") + tulis(34, 69 + i * 29, `${i + 1} ${b.replace(/</g, "&lt;").replace(/^ {2}/, "\u00a0\u00a0")}`, K.ink, 14.5, "start", MONO)).join("")}
        ${kt("cpu", 372, 14, 254, 130, "#DCE3FA")}${tulis(499, 46, "CPU", K.navy, 22)}${[T("ambil", "fetch"), T("uraikan", "decode"), T("jalankan", "execute")].map((s, i) => { const x = 382 + i * 80; return kotak(x, 70, 74, 48, tahap === i ? K.navy : "#EEF1FA") + tulis(x + 37, 99, s, tahap === i ? "#fff" : K.abu, 14); }).join("")}
        ${kt("sram", 14, 220, 330, 96, "#FBE6BF")}${tulis(30, 246, "SRAM", K.gold, 17, "start")}${tulis(94, 290, `${T("baca", "read")} = ${S.baca || "?"}`, K.ink, 17, "middle", MONO)}${tulis(258, 290, `${sk} = ${S.skor}`, K.ink, 19, "middle", MONO)}
        ${kt("gpio", 372, 160, 254, 156, "#F9E3E0")}${tulis(388, 186, "GPIO", K.red, 17, "start")}
        <rect x="406" y="${S.tahan ? 228 : 220}" width="44" height="26" rx="5" fill="${K.teal}"/><rect x="390" y="242" width="76" height="28" rx="6" fill="#3A3F4E"/>${tulis(428, 298, "D4", K.ink, 15)}
        ${S.led ? '<circle cx="562" cy="236" r="40" fill="#E5383B" opacity=".2"/>' : ""}<path d="M542 258 V234 a20 20 0 0 1 40 0 V258 Z" fill="${S.led ? "#E5383B" : "#C9CDDA"}"/><rect x="536" y="254" width="52" height="11" rx="4" fill="${S.led ? "#E5383B" : "#C9CDDA"}"/>${tulis(562, 298, "D23", K.ink, 15)}</svg>`;
      q("[data-r]").innerHTML = S.kata;
    }
    q("[data-l]").addEventListener("click", () => { langkah(); g(); }); q("[data-p]").addEventListener("click", () => { let k = 0; do langkah(); while (!(S.i === 0 && S.f === 0) && ++k < 30); g(); });
    q("[data-t]").addEventListener("click", (e) => { S.tahan = !S.tahan; e.currentTarget.setAttribute("aria-pressed", S.tahan); g(); }); q("[data-u]").addEventListener("click", () => { awal(); q("[data-t]").setAttribute("aria-pressed", "false"); g(); }); awal(); g(); root.keadaan = () => S;
  }

  /* ---------- 2. Gelombang PWM ---------- */
  function pwm(root) {
    const F = [1, 2, 5, 10, 25, 50, 100, 200, 500, 1000], q = (s) => root.querySelector(s);
    root.innerHTML = kepala(T("Gelombang PWM", "PWM Wave"), T("Geser nilai <code>analogWrite()</code> dan frekuensinya. Pinnya ESP32, 3,3 V.", "Move the <code>analogWrite()</code> value and the frequency. The pin is an ESP32 pin, 3.3 V."))
      + `<div class="lt-svg mk-gambar" data-g></div><div class="sim-options"><label>${T("Nilai", "Value")} <input type="range" min="0" max="255" value="128" data-n> <b data-tn></b></label><label>${T("Frekuensi", "Frequency")} <input type="range" min="0" max="${F.length - 1}" value="9" data-f> <b data-tf></b></label></div><div class="sim-stats" data-s></div><div class="sim-readout" aria-live="polite" data-p></div>`;
    let id = 0; const tenang = matchMedia("(prefers-reduced-motion: reduce)").matches;
    function g() {
      const n = +q("[data-n]").value, f = F[+q("[data-f]").value], D = n / 255, X = 58, L = 376 / 4, y0 = 172, y1 = 46, yr = y0 - (y0 - y1) * D; let d = `M${X} ${y0}`;
      if (n === 0) d += ` H${X + 4 * L}`; else if (n === 255) d = `M${X} ${y1} H${X + 4 * L}`; else for (let i = 0; i < 4; i++) d += ` H${X + i * L} V${y1} H${(X + (i + D) * L).toFixed(1)} V${y0}`; if (n && n < 255) d += ` H${X + 4 * L}`;
      const isi = n ? [0, 1, 2, 3].map((i) => `<rect x="${X + i * L}" y="${y1}" width="${D * L}" height="${y0 - y1}" fill="#DCE3FA"/>`).join("") : "";
      q("[data-g]").innerHTML = `<svg viewBox="0 0 580 222" role="img" aria-label="${T("Gelombang PWM dan LED", "PWM wave and LED")}">${isi}<path d="${d}" fill="none" stroke="${K.navy}" stroke-width="4.5" stroke-linejoin="miter"/><path d="M${X} ${yr} H${X + 4 * L}" stroke="${K.gold}" stroke-width="3.6" stroke-dasharray="8 6"/>${tulis(48, y1 + 6, EN ? "3.3 V" : "3,3 V", K.abu, 14, "end")}${tulis(48, y0 + 5, "0 V", K.abu, 14, "end")}${tulis(X + 2 * L, 206, `${T("satu periode", "one period")} ${angka(1000 / f, 1)} ms`, K.abu, 14)}<g data-led><circle cx="512" cy="112" r="52" fill="#FF4246" data-h/><path d="M489 134 V104 a23 23 0 0 1 46 0 V134 Z" fill="#FF4246" data-b/><rect x="482" y="130" width="60" height="13" rx="5" fill="#FF4246" data-b/></g><path d="M503 143 V178 M521 143 V168" stroke="#A9AFBF" stroke-width="5"/></svg>`;
      const led = (t) => { const w = `rgb(${Math.round(92 + 163 * t)},${Math.round(30 + 36 * t)},${Math.round(34 + 36 * t)})`; root.querySelectorAll("[data-b]").forEach((e) => e.setAttribute("fill", w)); q("[data-h]").setAttribute("opacity", (0.32 * t).toFixed(3)); };
      clearInterval(id); if (f >= 60 || tenang || n === 0 || n === 255) led(Math.pow(D, 0.45)); else { const t0 = performance.now(); led(1); id = setInterval(() => { if (!root.isConnected) return clearInterval(id); led(((performance.now() - t0) * f / 1000) % 1 < D ? 1 : 0); }, 8); }
      q("[data-tn]").textContent = n; q("[data-tf]").textContent = `${angka(f)} Hz`; q("[data-s]").innerHTML = `<span>${T("siklus kerja", "duty cycle")} <b>${angka(D * 100, 1)}%</b></span><span>${T("rata-rata", "average")} <b>${angka(D * 3.3)} V</b></span>`;
      q("[data-p]").innerHTML = f >= 100 ? T("Kedipannya terlalu cepat untuk dilihat, jadi LED tampak menyala terus dengan terang yang berbeda.", "The blinking is too fast to see, so the LED looks steadily lit at a different brightness.") : f >= 50 ? T("Di sekitar sini kedipannya mulai terasa mengganggu, terutama kalau kamu menggerakkan mata.", "Around here the flicker starts to be annoying, especially when you move your eyes.") : T("Kedipannya terlihat jelas. Rata-ratanya tetap sama, tetapi matamu melihat LED menyala dan padam.", "The blinking is easy to see. The average is still the same, but your eyes see the LED going on and off.");
    }
    for (const k of ["n", "f"]) q(`[data-${k}]`).addEventListener("input", g); g();
  }

  /* ---------- 3. Dua Program, Satu Tombol ---------- */
  function kejar(root) {
    const q = (s) => root.querySelector(s), LAMA = 12000;
    root.innerHTML = kepala(T("Dua Program, Satu Tombol", "Two Programs, One Button"), T("Kedua program mengedipkan LED setiap 500 ms dan menghitung tekanan. Tekan Mulai, lalu tekan tombolnya.", "Both programs blink an LED every 500 ms and count presses. Press Start, then press the button."))
      + `<div class="lt-svg mk-gambar" data-g></div><div class="sim-controls"><button class="sim-btn sim-primary" type="button" data-m>${T("Mulai", "Start")}</button><button class="sim-btn lt-pil" type="button" data-t aria-pressed="false" style="min-width:9.5rem;min-height:3rem;font-size:1.05rem">${T("Tombol", "Button")}</button></div><div class="sim-stats"><span>${T("tekananmu", "your presses")} <b data-n>0</b></span><span><code>delay()</code> <b data-a>0</b></span><span><code>millis()</code> <b data-b>0</b></span></div><div class="sim-readout" aria-live="polite" data-p></div>`;
    let S = { jalan: false, t: 0, P: [], A: 0, B: 0, k: 0 }, raf = 0, t0 = 0;
    const X = (t) => 96 + (t / LAMA) * 526, turun = () => { if (S.jalan) S.P.push([S.t, null]); g(); }, naik = () => { const p = S.P[S.P.length - 1]; if (p && p[1] === null) p[1] = S.t; g(); };
    function hitung(sampai) { S.B = S.P.length; for (; (S.k + 1) * 1000 <= sampai; ) { S.k++; const w = S.k * 1000, p = S.P.find(([a, b]) => a <= w && (b === null || b >= w)); if (p) S.A++; } }
    function g() {
      const led = Math.floor(S.t / 500) % 2 === 0 && S.jalan, baris = (y, nm, w, padat) => `${tulis(12, y + 6, nm, w, 16, "start")}<path d="M96 ${y + 26} H622" stroke="${K.garis}" stroke-width="3"/>${Array.from({ length: 24 }, (_, i) => (i % 2 ? "" : `<rect x="${X(i * 500)}" y="${y - 12}" width="${526 / 24 - 1}" height="13" rx="3" fill="${i * 500 <= S.t && S.t > 0 ? "#F2B84B" : "#EEEBE0"}"/>`)).join("")}${S.P.map(([a, b]) => { const e = b === null ? S.t : b, kena = padat || Array.from({ length: 13 }, (_, i) => i * 1000).some((v) => v > 0 && v <= S.t && a <= v && e >= v); return `<rect x="${X(a).toFixed(1)}" y="${y + 14}" width="${Math.max(3, X(e) - X(a)).toFixed(1)}" height="24" rx="3" fill="${kena ? "#7FD3BD" : "#F1AFA9"}"/>`; }).join("")}${padat ? (S.t > 0 ? `<path d="M96 ${y + 26} H${X(S.t).toFixed(1)}" stroke="${K.ink}" stroke-width="5" stroke-dasharray="2 3"/>` : "") : Array.from({ length: 12 }, (_, i) => (i + 1) * 1000).filter((v) => v <= S.t).map((v) => `<circle cx="${X(v)}" cy="${y + 26}" r="6.5" fill="${K.ink}"/>`).join("")}`;
      q("[data-g]").innerHTML = `<svg viewBox="0 0 640 206" role="img" aria-label="${T("Dua garis waktu", "Two timelines")}">${baris(34, "delay()", K.red, false)}${baris(114, "millis()", K.teal, true)}${S.t > 0 ? `<path d="M${X(S.t).toFixed(1)} 14 V172" stroke="${K.navy}" stroke-width="2.4"/>` : ""}${[0, 3, 6, 9, 12].map((v) => tulis(X(v * 1000), 196, `${v} s`, K.abu, 14)).join("")}</svg>`;
      q("[data-n]").textContent = S.P.length; q("[data-a]").textContent = S.A; q("[data-b]").textContent = S.B; q("[data-t]").disabled = !S.jalan;
    }
    function selesai() { S.jalan = false; cancelAnimationFrame(raf); q("[data-m]").textContent = T("Mulai lagi", "Start again"); const n = S.P.length; q("[data-p]").innerHTML = n ? T(`Kamu menekan ${n} kali. Program dengan <code>delay()</code> menghitung <b>${S.A}</b>, karena hanya melihat tombol pada titik hitam, sekali setiap detik. Program dengan <code>millis()</code> menghitung <b>${S.B}</b>.`, `You pressed ${n} times. The program with <code>delay()</code> counted <b>${S.A}</b>, because it looks at the button only at the black dots, once per second. The program with <code>millis()</code> counted <b>${S.B}</b>.`) : T("Tidak ada tekanan yang tercatat. Coba lagi dan tekan tombolnya selama garis berjalan.", "No presses were recorded. Try again and press the button while the line is moving."); }
    function mulai() { cancelAnimationFrame(raf); S = { jalan: true, t: 0, P: [], A: 0, B: 0, k: 0 }; q("[data-m]").textContent = T("Ulang", "Restart"); q("[data-p]").innerHTML = T("Tekan tombolnya sekarang. Waktunya 12 detik.", "Press the button now. You have 12 seconds."); t0 = performance.now(); const l = (t) => { S.t = Math.min(LAMA, Math.max(0, t - t0)); hitung(S.t); if (S.t >= LAMA) { naik(); selesai(); g(); return; } g(); raf = requestAnimationFrame(l); }; g(); raf = requestAnimationFrame(l); }
    q("[data-m]").addEventListener("click", mulai); tekan(q("[data-t]"), turun, naik); q("[data-p]").innerHTML = T("Titik hitam menandai saat program melihat tombol. Balok hijau berarti tekanan terbaca, balok merah berarti terlewat.", "Black dots mark when a program looks at the button. A green bar means the press was read, a red bar means it was missed."); g(); root.keadaan = () => S;
  }

  /* ---------- 4. Tombol yang Memantul ---------- */
  function pantul(root) {
    const TG = [1, 2, 3, 5, 8, 12, 20, 40], q = (s) => root.querySelector(s); let S = { n: 0, tepi: 0, saring: 0, E: null };
    root.innerHTML = kepala(T("Tombol yang Memantul", "The Bouncing Button"), T("Setiap tekanan memantul dengan cara yang berbeda. Bandingkan hitungan mentah dengan hitungan setelah debounce.", "Every press bounces in a different way. Compare the raw count with the count after debouncing."))
      + `<div class="lt-svg mk-gambar" data-g></div><div class="sim-controls"><button class="sim-btn sim-primary" type="button" data-t>${T("Tekan sekali", "Press once")}</button><button class="sim-btn" type="button" data-s>${T("Tekan 10 kali", "Press 10 times")}</button><button class="sim-btn" type="button" data-u>${T("Ulang", "Reset")}</button></div><div class="sim-options"><label>${T("Waktu tenang", "Quiet time")} <input type="range" min="0" max="${TG.length - 1}" value="6" data-w> <b data-tw></b></label></div><div class="sim-stats"><span>${T("tekanan", "presses")} <b data-n></b></span><span>${T("tanpa debounce", "without debounce")} <b data-a></b></span><span>${T("dengan debounce", "with debounce")} <b data-b></b></span></div><div class="sim-readout" aria-live="polite" data-p></div>`;
    const buat = () => { const n = 2 * (1 + Math.floor(Math.random() * 4)) + 1, akhir = 0.8 + Math.random() * 5.2, E = [0]; for (let i = 1; i < n; i++) E.push(E[i - 1] + (0.25 + Math.random()) * (1 + (Math.random() < 0.25 ? 1.4 : 0))); const k = akhir / (E[n - 1] || 1); return E.map((e) => e * k); };
    function nilai(E, w) { let c = 0; const D = []; for (let i = 0; i < E.length; i++) { const batas = E[i + 1] ?? Infinity; if (batas - E[i] >= w) { const low = i % 2 === 0; if (low && !(D.length && D[D.length - 1][1] === "L")) { c++; D.push([E[i] + w, "L"]); } else if (!low) D.push([E[i] + w, "H"]); } } return [Math.ceil(E.length / 2), c, D.filter((d) => d[1] === "L").map((d) => d[0])]; }
    const w = () => TG[+q("[data-w]").value];
    function satu() { S.E = buat(); const [a, b] = nilai(S.E, w()); S.n++; S.tepi += a; S.saring += b; }
    function g() {
      const LB = 46, X = (t) => 62 + ((t + 3) / LB) * 556; let isi = "", kata;
      if (S.E) { const [a, b, D] = nilai(S.E, w()); let d = `M${X(-3)} 44`, v = 0; for (const e of S.E) { d += ` H${X(e).toFixed(1)} V${v ? 44 : 150}`; v = 1 - v; } d += ` H${X(LB - 3)}`; const z = S.E[S.E.length - 1];
        isi = `<rect x="${X(0)}" y="26" width="${(X(z) - X(0)).toFixed(1)}" height="132" fill="#F9D9D6"/><path d="${d}" fill="none" stroke="${K.navy}" stroke-width="3.2"/>${S.E.filter((_, i) => i % 2 === 0).map((e) => `<path d="M${X(e).toFixed(1)} 8 v11 m-5 -6 l5 7 l5 -7" fill="none" stroke="${K.red}" stroke-width="2.4"/>`).join("")}${D.filter((t) => t < LB - 3).map((t) => `<path d="M${X(t).toFixed(1)} 30 V158" stroke="${K.teal}" stroke-width="3" stroke-dasharray="6 5"/><circle cx="${X(t).toFixed(1)}" cy="158" r="7" fill="${K.teal}"/>`).join("")}`;
        kata = T(`Tekanan ini punya <b>${a}</b> tepi turun dan memantul selama ${angka(z, 1)} ms. Dengan waktu tenang ${w()} ms, tekanan ini dihitung <b>${b}</b> kali.`, `This press has <b>${a}</b> falling edges and bounces for ${angka(z, 1)} ms. With a quiet time of ${w()} ms, it is counted <b>${b}</b> time${b === 1 ? "" : "s"}.`) + (b === 1 ? "" : " " + T("Waktu tenangnya terlalu singkat.", "The quiet time is too short.")); }
      else { isi = `<path d="M${X(-3)} 44 H${X(LB - 3)}" stroke="${K.navy}" stroke-width="3.2"/>`; kata = T("Panah merah menandai tepi turun. Titik hijau menandai saat tekanan dianggap sah.", "Red arrows mark falling edges. A green dot marks when a press is accepted."); }
      q("[data-g]").innerHTML = `<svg viewBox="0 0 640 206" role="img" aria-label="${T("Sinyal tombol", "Button signal")}">${isi}${tulis(52, 50, "HIGH", K.abu, 14, "end")}${tulis(52, 155, "LOW", K.abu, 14, "end")}<path d="M62 170 H618" stroke="${K.garis}" stroke-width="2.4"/>${[0, 10, 20, 30, 40].map((v) => tulis(X(v), 194, `${v} ms`, K.abu, 14)).join("")}</svg>`;
      q("[data-n]").textContent = S.n; q("[data-a]").textContent = S.tepi; q("[data-b]").textContent = S.saring; q("[data-tw]").textContent = `${w()} ms`; q("[data-p]").innerHTML = kata;
    }
    q("[data-t]").addEventListener("click", () => { satu(); g(); }); q("[data-s]").addEventListener("click", () => { for (let i = 0; i < 10; i++) satu(); g(); }); q("[data-u]").addEventListener("click", () => { S = { n: 0, tepi: 0, saring: 0, E: null }; g(); }); q("[data-w]").addEventListener("input", () => { S.n = S.tepi = S.saring = 0; if (S.E) { const [a, b] = nilai(S.E, w()); S.n = 1; S.tepi = a; S.saring = b; } g(); }); g(); root.nilaiPantul = nilai; root.keadaan = () => S;
  }

  const ALAT = { cpu, pwm, kejar, pantul };
  function init() { for (const k in ALAT) document.querySelectorAll(`.sim[data-sim="${k}"]`).forEach((r) => { r.classList.add("lt"); ALAT[k](r); }); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
