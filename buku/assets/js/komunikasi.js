/* Alat interaktif Bab 5 — Buku Ajar Sistem Tertanam dan Sensor. Tanpa pustaka luar.
   Pemakaian: <div class="sim" data-sim="uart|i2c|lomba"></div> */
(function () {
  "use strict";
  const EN = (document.documentElement.lang || "").toLowerCase().startsWith("en"), T = (id, en) => (EN ? en : id);
  const K = { navy: "#21346B", teal: "#0E8C6E", gold: "#B7791F", red: "#C2413A", ink: "#1D2333", abu: "#5A6072", garis: "#DDDCD4", biru: "#A9BBF5" };
  const angka = (x, d = 2) => { let s = (Math.round(x * 10 ** d) / 10 ** d).toFixed(d); if (s.includes(".")) s = s.replace(/0+$/, "").replace(/\.$/, ""); const [a, b] = s.replace("-", "−").split("."); return a.replace(/\B(?=(\d{3})+(?!\d))/g, EN ? "," : ".") + (b ? (EN ? "." : ",") + b : ""); };
  const kepala = (j, s) => `<div class="sim-head"><div class="sim-title">${j}</div><div class="sim-sub">${s}</div></div>`;
  const kotak = (x, y, l, t, w, g = "none", tb = 0) => `<rect x="${x}" y="${y}" width="${l}" height="${t}" rx="9" fill="${w}" stroke="${g}" stroke-width="${tb}"/>`;
  const tulis = (x, y, s, w = K.ink, u = 16, a = "middle", f = "") => `<text x="${x}" y="${y}" text-anchor="${a}" font-size="${u}" font-weight="700" fill="${w}"${f ? ` font-family="${f}"` : ""}>${s}</text>`;
  const MONO = "'JetBrains Mono', ui-monospace, monospace";
  const hx = (a) => "0x" + a.toString(16).toUpperCase().padStart(2, "0"), waktu = (s) => (s >= 1 ? `${angka(s, 1)} s` : s >= 1e-3 ? `${angka(s * 1e3, 1)} ms` : `${angka(s * 1e6, 1)} µs`);

  /* ---------- 1. Bingkai UART ---------- */
  function uart(root) {
    const q = (s) => root.querySelector(s), HR = ["A", "B", "h", "U", "5"], BS = 9600, LJ = [4800, 8640, 9120, 9312, 9600, 9888, 10080, 10560, 19200]; let h = "A";
    root.innerHTML = kepala(T("Bingkai UART", "UART Frame"), T("Pengirim memakai 9.600 baud. Pilih hurufnya, lalu geser laju penerima.", "The sender uses 9,600 baud. Choose a letter, then move the receiver's rate."))
      + `<div class="lt-svg mk-gambar" data-g></div><div class="sim-controls">${HR.map((c) => `<button class="sim-btn lt-pil" type="button" data-h="${c}">${c}</button>`).join("")}</div><div class="sim-options"><label>${T("Penerima", "Receiver")} <input type="range" min="0" max="${LJ.length - 1}" value="4" data-r> <b data-tr></b></label></div><div class="sim-stats" data-s></div><div class="sim-readout" aria-live="polite" data-p></div>`;
    function terima(c, r) { const k = c.charCodeAt(0), B = [0, ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (k >> i) & 1), 1], di = (t) => (t >= 0 && t < 10 ? B[Math.floor(t + 1e-9)] : 1), t = Array.from({ length: 10 }, (_, i) => (i + 0.5) / r), v = t.map(di); let n = 0; for (let i = 0; i < 8; i++) n |= v[i + 1] << i; return { k, B, t, v, n, sah: v[0] === 0 && v[9] === 1 }; }
    function g() {
      const br = LJ[+q("[data-r]").value], r = br / BS, D = terima(h, r), X0 = 66, akhir = Math.max(11.4, 9.5 / r + 0.9), L = 558 / (akhir + 1), x = (t) => X0 + (t + 1) * L, yt = 62, yb = 128; let d = `M${x(-1)} ${yt} H${x(0)}`, lv = 1;
      D.B.forEach((b, i) => { if (b !== lv) d += ` V${b ? yt : yb}`; d += ` H${x(i + 1)}`; lv = b; }); if (!lv) d += ` V${yt}`; d += ` H${x(akhir)}`;
      const latar = `<rect x="${x(0)}" y="48" width="${L}" height="94" fill="#F9D9D6"/><rect x="${x(1)}" y="48" width="${8 * L}" height="94" fill="#EEF1FA"/><rect x="${x(9)}" y="48" width="${L}" height="94" fill="#CDEFE3"/>` + D.B.slice(1, 9).map((b, i) => tulis(x(i + 1.5), 101, b, K.ink, 17)).join("") + tulis(x(0.5), 38, T("mulai", "start"), K.red, 12) + tulis(x(9.5), 38, T("selesai", "stop"), K.teal, 12) + tulis(x(5), 38, T("data", "data"), K.navy, 12);
      const baca = D.t.map((t, i) => `<path d="M${x(t).toFixed(1)} 48 V160" stroke="${K.red}" stroke-width="1.6" stroke-dasharray="3 4"/><circle cx="${x(t).toFixed(1)}" cy="${D.v[i] ? yt : yb}" r="6.4" fill="${K.red}"/>` + (i > 0 && i < 9 ? tulis(x(t).toFixed(1), 178, D.v[i], K.red, 15) : "")).join("");
      q("[data-g]").innerHTML = `<svg viewBox="0 0 640 196" role="img" aria-label="${T("Sinyal UART dan titik baca penerima", "UART signal and the receiver's reading points")}">${latar}<path d="${d}" fill="none" stroke="${K.navy}" stroke-width="4" stroke-linejoin="round"/>${baca}${tulis(58, yt + 5, "HIGH", K.abu, 13, "end")}${tulis(58, yb + 5, "LOW", K.abu, 13, "end")}${tulis(58, 178, T("terbaca", "read"), K.red, 12.5, "end")}</svg>`;
      const cetak = D.n > 32 && D.n < 127, b = cetak ? String.fromCharCode(D.n).replace("&", "&amp;").replace("<", "&lt;") : "?", s = Math.round((r - 1) * 100), benar = D.n === D.k && D.sah;
      root.querySelectorAll("[data-h]").forEach((e) => e.setAttribute("aria-pressed", String(e.dataset.h === h))); q("[data-tr]").textContent = `${angka(br)} (${s > 0 ? "+" : s < 0 ? "−" : ""}${Math.abs(s)}%)`;
      q("[data-s]").innerHTML = `<span>${T("dikirim", "sent")} <b>${h}</b> = ${D.k}</span><span>${T("diterima", "received")} <b>${b}</b> = ${D.n}</span>`;
      q("[data-p]").innerHTML = benar ? (s === 0 ? T("Kedua laju sama. Setiap titik baca jatuh di tengah bitnya.", "Both rates are equal. Every reading point falls in the middle of its bit.") : T("Titik bacanya sudah bergeser, tetapi masih di dalam bit yang benar. Hurufnya masih selamat.", "The reading points have shifted, but they are still inside the right bits. The letter survives."))
        : !D.sah ? T("Bit selesai tidak bernilai 1. Penerima tahu ada yang salah, dan hurufnya kacau.", "The stop bit is not 1. The receiver knows that something is wrong, and the letter is garbled.") : T("Titik bacanya jatuh di bit yang salah. Penerima menampilkan huruf lain tanpa sadar bahwa itu keliru.", "The reading points fall in the wrong bits. The receiver shows another letter without noticing the mistake.");
    }
    root.querySelectorAll("[data-h]").forEach((e) => e.addEventListener("click", () => { h = e.dataset.h; g(); })); q("[data-r]").addEventListener("input", g); g(); root.terima = terima;
  }

  /* ---------- 2. Memanggil Alamat ---------- */
  function i2c(root) {
    const q = (s) => root.querySelector(s), P = [{ n: T("cahaya 1", "light 1"), a: 0x23, on: true, w: "#2F55A4" }, { n: T("cahaya 2", "light 2"), a: 0x23, on: false, w: "#2F55A4" }, { n: "OLED", a: 0x3C, on: true, w: K.teal }, { n: T("gerak", "motion"), a: 0x68, on: false, w: "#7A4FB5" }], AL = [0x23, 0x3C, 0x50, 0x5C, 0x68];
    let S = { panggil: null, pindai: null };
    root.innerHTML = kepala(T("Memanggil Alamat", "Calling an Address"), T("Pasang perangkat di bus, lalu panggil sebuah alamat atau jalankan pemindai.", "Put devices on the bus, then call an address or run the scanner."))
      + `<div class="lt-svg mk-gambar" data-g></div><div class="lt-baris"><span>${T("Terpasang", "On the bus")}</span><span>${P.map((p, i) => `<button class="sim-btn lt-pil" type="button" data-pasang="${i}">${p.n}</button>`).join("")}<button class="sim-btn lt-pil" type="button" data-addr>${T("ADDR 2 ke 3,3 V", "ADDR 2 to 3.3 V")}</button></span></div><div class="lt-baris"><span>${T("Panggil", "Call")}</span><span>${AL.map((a) => `<button class="sim-btn" type="button" data-al="${a}">${hx(a)}</button>`).join("")}<button class="sim-btn sim-primary" type="button" data-pindai>${T("Pindai", "Scan")}</button></span></div><div class="sim-readout" aria-live="polite" data-p></div>`;
    const jawab = (a) => P.filter((p) => p.on && p.a === a), pindai = () => { const o = []; for (let a = 8; a <= 0x77; a++) if (jawab(a).length) o.push(a); return o; };
    function g() {
      const J = S.panggil === null ? [] : jawab(S.panggil), B = P.filter((p) => p.on), yA = 74, yL = 104;
      const alat = B.map((p, i) => { const x = 176 + i * 116, kena = J.includes(p), w = S.panggil === null && !S.pindai ? p.w : kena ? (J.length > 1 ? K.red : K.teal) : S.pindai ? p.w : "#B7BED0"; return `<path d="M${x + 30} ${yA} V146" stroke="${K.teal}" stroke-width="4"/><path d="M${x + 76} ${yL} V146" stroke="${K.gold}" stroke-width="4"/><circle cx="${x + 30}" cy="${yA}" r="6" fill="${K.teal}"/><circle cx="${x + 76}" cy="${yL}" r="6" fill="${K.gold}"/>${kotak(x, 146, 106, 74, w)}${tulis(x + 53, 170, p.n, "#fff", 15)}${kotak(x + 20, 181, 66, 28, "#fff")}${tulis(x + 53, 201, hx(p.a), K.ink, 16)}` + (kena ? `<path d="M${x + 53} 140 V122" stroke="${w}" stroke-width="9" stroke-linecap="round"/><circle cx="${x + 53}" cy="116" r="9" fill="${w}"/>` : ""); }).join("");
      const pg = S.panggil === null ? (S.pindai ? T("0x08 … 0x77", "0x08 … 0x77") : "") : `${hx(S.panggil)}?`;
      q("[data-g]").innerHTML = `<svg viewBox="0 0 640 232" role="img" aria-label="${T("Bus I2C dengan perangkat terpasang", "I2C bus with its devices")}"><path d="M130 ${yA} H624" stroke="${K.teal}" stroke-width="5"/><path d="M130 ${yL} H624" stroke="${K.gold}" stroke-width="5"/>${tulis(146, yA - 10, "SDA", K.teal, 14, "start")}${tulis(146, yL + 20, "SCL", K.gold, 14, "start")}${kotak(14, 50, 118, 80, K.ink)}${tulis(73, 97, "ESP32", "#fff", 19)}${pg ? `${kotak(14, 6, S.pindai ? 150 : 90, 34, "#DCE3FA")}${tulis(S.pindai ? 89 : 59, 29, pg, K.navy, 17)}` : ""}${alat}</svg>`;
      root.querySelectorAll("[data-pasang]").forEach((e) => e.setAttribute("aria-pressed", String(P[+e.dataset.pasang].on))); q("[data-addr]").setAttribute("aria-pressed", String(P[1].a === 0x5C)); let k;
      if (S.pindai) { const o = pindai(), n = B.length; k = o.length ? T(`Pemindai menemukan <b>${o.map(hx).join(", ")}</b>.`, `The scanner found <b>${o.map(hx).join(", ")}</b>.`) + (o.length < n ? " " + T(`Terpasang ${n} perangkat, tetapi hanya ${o.length} alamat yang terlihat. Ada alamat yang bentrok.`, `There are ${n} devices, but only ${o.length} address${o.length > 1 ? "es are" : " is"} visible. Some addresses conflict.`) : "") : T("Tidak ada yang menjawab. Bus-nya kosong.", "Nobody answers. The bus is empty."); }
      else if (S.panggil === null) k = T("Belum ada panggilan. Semua perangkat diam dan mendengarkan.", "No call yet. All devices are silent and listening.");
      else if (!J.length) k = T(`Tidak ada yang menarik SDA ke <code>LOW</code>, jadi tidak ada ACK. Tidak ada perangkat di <b>${hx(S.panggil)}</b>.`, `Nobody pulls SDA <code>LOW</code>, so there is no ACK. There is no device at <b>${hx(S.panggil)}</b>.`);
      else if (J.length > 1) k = T(`Dua perangkat menjawab bersamaan di <b>${hx(S.panggil)}</b>. Datanya bercampur dan tidak bisa dipercaya. Ubah salah satu alamatnya.`, `Two devices answer at the same time at <b>${hx(S.panggil)}</b>. Their data mix and cannot be trusted. Change one of the addresses.`);
      else k = T(`<b>${J[0].n}</b> memberi ACK, lalu mengirim datanya. Perangkat lain tetap diam.`, `<b>${J[0].n}</b> gives an ACK and then sends its data. The other devices stay silent.`);
      q("[data-p]").innerHTML = k;
    }
    root.querySelectorAll("[data-pasang]").forEach((e) => e.addEventListener("click", () => { const p = P[+e.dataset.pasang]; p.on = !p.on; S = { panggil: null, pindai: null }; g(); })); q("[data-addr]").addEventListener("click", () => { P[1].a = P[1].a === 0x23 ? 0x5C : 0x23; P[1].on = true; S = { panggil: null, pindai: null }; g(); });
    root.querySelectorAll("[data-al]").forEach((e) => e.addEventListener("click", () => { S = { panggil: +e.dataset.al, pindai: null }; g(); })); q("[data-pindai]").addEventListener("click", () => { S = { panggil: null, pindai: true }; g(); }); g(); root.keadaan = () => ({ P, S, hasil: pindai() });
  }

  /* ---------- 3. Lomba Tiga Bus ---------- */
  function lomba(root) {
    const q = (s) => root.querySelector(s), M = [[T("suhu, 2 bita", "temperature, 2 bytes"), 2], [T("layar OLED penuh", "full OLED screen"), 1024], [T("layar berwarna penuh", "full color screen"), 153600]], lama = (n) => ({ uart: (10 * n) / 115200, i2c: (9 * n) / 400000, spi: (8 * n) / 40e6 }); let i = 0;
    root.innerHTML = kepala(T("Lomba Tiga Bus", "Race of Three Buses"), T("Pilih kirimannya. Setiap garis tegak berarti seribu kali lebih lama.", "Choose what to send. Every vertical line means a thousand times longer."))
      + `<div class="lt-svg mk-gambar" data-g></div><div class="sim-controls">${M.map((m, j) => `<button class="sim-btn lt-pil" type="button" data-m="${j}">${m[0]}</button>`).join("")}</div><div class="sim-readout" aria-live="polite" data-p></div>`;
    function g() {
      const n = M[i][1], W = lama(n), X = (s) => 112 + (Math.log10(s) + 7) * 53, B = [["UART", T("115.200 baud", "115,200 baud"), W.uart, K.red], ["I2C", "400 kHz", W.i2c, K.teal], ["SPI", "40 MHz", W.spi, K.navy]];
      q("[data-g]").innerHTML = `<svg viewBox="0 0 640 224" role="img" aria-label="${T("Lama pengiriman lewat tiga bus", "Sending time on three buses")}">${[[1e-6, "1 µs"], [1e-3, "1 ms"], [1, "1 s"]].map(([v, t]) => `<path d="M${X(v)} 14 V194" stroke="${K.garis}" stroke-width="2"/>${tulis(X(v), 214, t, K.abu, 14)}`).join("")}${B.map(([a, b, s, w], j) => { const y = 22 + j * 58, l = Math.max(6, X(s) - 112), luar = X(s) < 520; return `${tulis(100, y + 18, a, K.ink, 17, "end")}${tulis(100, y + 36, b, K.abu, 11.5, "end")}${kotak(112, y, l, 38, w)}${tulis(luar ? X(s) + 10 : X(s) - 12, y + 25, waktu(s), luar ? w : "#fff", 16, luar ? "start" : "end")}`; }).join("")}</svg>`;
      root.querySelectorAll("[data-m]").forEach((e) => e.setAttribute("aria-pressed", String(+e.dataset.m === i))); const f = (s) => angka(1 / s < 10 ? 1 / s : Math.floor(1 / s), 1);
      q("[data-p]").innerHTML = i === 0 ? T("Ketiganya selesai jauh sebelum kamu berkedip. Untuk sensor suhu, kecepatan bus tidak penting. Pilih yang kabelnya paling sedikit.", "All three finish long before you can blink. For a temperature sensor, bus speed does not matter. Choose the one with the fewest wires.")
        : i === 1 ? T(`Lewat I2C, layar bisa diperbarui paling cepat sekitar <b>${f(W.i2c)}</b> kali tiap detik. Lewat UART hanya sekitar <b>${f(W.uart)}</b> kali.`, `Over I2C, the screen can be refreshed at most about <b>${f(W.i2c)}</b> times per second. Over UART it is only about <b>${f(W.uart)}</b> times.`)
        : T(`Gambar bergerak memerlukan sekitar 25 gambar tiap detik. SPI sanggup sekitar <b>${f(W.spi)}</b>, sedangkan I2C memerlukan <b>${waktu(W.i2c)}</b> untuk satu gambar saja.`, `Moving pictures need about 25 images per second. SPI manages about <b>${f(W.spi)}</b>, while I2C needs <b>${waktu(W.i2c)}</b> for a single image.`);
    }
    root.querySelectorAll("[data-m]").forEach((e) => e.addEventListener("click", () => { i = +e.dataset.m; g(); })); g(); root.lama = lama;
  }

  const ALAT = { uart, i2c, lomba };
  function init() { for (const k in ALAT) document.querySelectorAll(`.sim[data-sim="${k}"]`).forEach((r) => { r.classList.add("lt"); ALAT[k](r); }); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
