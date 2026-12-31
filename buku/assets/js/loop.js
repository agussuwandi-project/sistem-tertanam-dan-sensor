/* Simulator Pemanas: loop terbuka dan loop tertutup — Buku Ajar Sistem Tertanam dan Sensor. Tanpa pustaka luar.
   Pemakaian: <div class="sim" data-sim="pemanas"></div>
   Model termal orde satu: dT/dt = P·u − h·(T − Ta), langkah 0,5 detik, 0–180 detik.
   Loop terbuka: daya tetap 50% (dikalibrasi untuk 220 V dan pendinginan normal, tunak 160 °C).
   Loop tertutup: termostat nyala-mati, pemanas penuh saat T < 155 °C, mati saat T > 165 °C. */
(function () {
  "use strict";
  const EN = (document.documentElement.lang || "").toLowerCase().startsWith("en"), T_ = (id, en) => (EN ? en : id);
  const NS = "http://www.w3.org/2000/svg";
  const TA = 30, SASARAN = 160, BAWAH = 155, ATAS = 165, P_NOM = 7.8, H_NOM = 0.03, U_TETAP = 0.5;
  const DT = 0.5, T_AKHIR = 180;
  const W = 560, H = 300, KIRI = 48, KANAN = 14, ATAS_PX = 14, BAWAH_PX = 36;
  const TMIN = 20, TMAX = 260;
  const WARNA = { buka: "#C2413A", tutup: "#0E8C6E", target: "#B7791F", grid: "#E4E1D8", teks: "#5A6072" };
  const fx = (t) => KIRI + (t / T_AKHIR) * (W - KIRI - KANAN);
  const fy = (T) => ATAS_PX + (1 - (T - TMIN) / (TMAX - TMIN)) * (H - ATAS_PX - BAWAH_PX);
  const angka = (x, d = 0) => (Math.round(x * 10 ** d) / 10 ** d).toString().replace("-", "−").replace(".", EN ? "." : ",");
  const el = (tag, at = {}, parent) => {
    const e = document.createElementNS(NS, tag);
    for (const k in at) e.setAttribute(k, at[k]);
    if (parent) parent.appendChild(e);
    return e;
  };

  function simulasi(volt, dingin) {
    const P = P_NOM * (volt / 220) ** 2, h = H_NOM * dingin;
    let Tb = TA, Tt = TA, nyala = true;
    const buka = [[0, Tb]], tutup = [[0, Tt]];
    for (let t = DT; t <= T_AKHIR + 1e-9; t += DT) {
      Tb += DT * (P * U_TETAP - h * (Tb - TA));
      if (Tt < BAWAH) nyala = true; else if (Tt > ATAS) nyala = false;
      Tt += DT * (P * (nyala ? 1 : 0) - h * (Tt - TA));
      buka.push([t, Tb]); tutup.push([t, Tt]);
    }
    const rata = (arr) => { const a = arr.filter((p) => p[0] >= T_AKHIR - 30); return a.reduce((s, p) => s + p[1], 0) / a.length; };
    return { buka, tutup, akhirBuka: rata(buka), akhirTutup: rata(tutup), maks: TA + P / h };
  }

  function build(root) {
    root.classList.add("lp");
    root.innerHTML = `
      <div class="sim-head"><div class="sim-title">${T_("Simulator Pemanas: loop terbuka atau loop tertutup?", "Heater Simulator: open loop or closed loop?")}</div>
      <div class="sim-sub">${T_(`Dua pemanas yang sama harus mencapai <b>160 °C</b>. Pemanas <b style="color:${WARNA.buka}">merah</b> memakai daya tetap tanpa sensor (loop terbuka).
      Pemanas <b style="color:${WARNA.tutup}">hijau</b> memakai termostat (loop tertutup). Ganggu keduanya, lalu lihat pemanas mana yang tetap tepat sasaran.`,
      `Two identical heaters have to reach <b>160 °C</b>. The <b style="color:${WARNA.buka}">red</b> one uses fixed power without a sensor (open loop).
      The <b style="color:${WARNA.tutup}">green</b> one uses a thermostat (closed loop). Disturb both and see which one still hits the target.`)}</div></div>
      <div class="lp-wrap"></div>
      <div class="sim-options">
        <label>${T_("Tegangan listrik", "Mains voltage")} <input type="range" min="180" max="240" step="5" value="220" data-volt> <b data-vval>220 V</b></label>
        <label>${T_("Pendinginan", "Cooling")} <input type="range" min="1" max="1.6" step="0.1" value="1" data-dingin> <b data-dval>normal</b></label>
        <button class="sim-btn" type="button" data-reset>${T_("Kondisi normal", "Normal conditions")}</button>
      </div>
      <div class="sim-legend"><span><b style="color:${WARNA.buka}">━</b> ${T_("loop terbuka (daya tetap 50%)", "open loop (fixed 50% power)")}</span>
        <span><b style="color:${WARNA.tutup}">━</b> ${T_("loop tertutup (termostat)", "closed loop (thermostat)")}</span><span><b style="color:${WARNA.target}">┅</b> ${T_("sasaran 160 °C", "target 160 °C")}</span></div>
      <div class="sim-readout" aria-live="polite"></div>`;
    const wrap = root.querySelector(".lp-wrap");
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}`, class: "lp-svg", role: "img", "aria-label": T_("Grafik suhu terhadap waktu untuk dua pemanas", "Graph of temperature against time for the two heaters") }, wrap);
    const gTetap = el("g", {}, svg), gData = el("g", {}, svg);
    for (let T = 40; T <= 260; T += 40) {
      el("line", { x1: KIRI, x2: W - KANAN, y1: fy(T), y2: fy(T), stroke: WARNA.grid }, gTetap);
      el("text", { x: KIRI - 6, y: fy(T) + 4, "text-anchor": "end", "font-size": 11, fill: WARNA.teks }, gTetap).textContent = T;
    }
    for (let t = 0; t <= T_AKHIR; t += 30) {
      el("line", { x1: fx(t), x2: fx(t), y1: ATAS_PX, y2: H - BAWAH_PX, stroke: WARNA.grid }, gTetap);
      el("text", { x: fx(t), y: H - BAWAH_PX + 15, "text-anchor": "middle", "font-size": 11, fill: WARNA.teks }, gTetap).textContent = t;
    }
    el("text", { x: (KIRI + W - KANAN) / 2, y: H - 4, "text-anchor": "middle", "font-size": 12, fill: WARNA.teks }, gTetap).textContent = T_("waktu (detik)", "time (seconds)");
    el("text", { x: 12, y: ATAS_PX + 2, "font-size": 12, fill: WARNA.teks, transform: `rotate(-90 12 ${ATAS_PX + 2})`, "text-anchor": "end" }, gTetap).textContent = T_("suhu (°C)", "temperature (°C)");
    el("rect", { x: KIRI, width: W - KIRI - KANAN, y: fy(ATAS), height: fy(BAWAH) - fy(ATAS), fill: WARNA.target, opacity: 0.12 }, gTetap);
    el("line", { x1: KIRI, x2: W - KANAN, y1: fy(SASARAN), y2: fy(SASARAN), stroke: WARNA.target, "stroke-width": 2, "stroke-dasharray": "6 5" }, gTetap);

    const inV = root.querySelector("[data-volt]"), inD = root.querySelector("[data-dingin]");
    const vVal = root.querySelector("[data-vval]"), dVal = root.querySelector("[data-dval]"), out = root.querySelector(".sim-readout");
    const garis = (pts) => pts.map((p, i) => `${i ? "L" : "M"}${fx(p[0]).toFixed(1)} ${fy(Math.max(TMIN, Math.min(TMAX, p[1]))).toFixed(1)}`).join(" ");

    function gambar() {
      const volt = +inV.value, dingin = +inD.value;
      vVal.textContent = `${volt} V`;
      dVal.textContent = dingin === 1 ? "normal" : dingin >= 1.55 ? T_("kain basah (×1,6)", "damp cloth (×1.6)") : `×${angka(dingin, 1)}`;
      const r = simulasi(volt, dingin);
      gData.innerHTML = "";
      el("path", { d: garis(r.buka), fill: "none", stroke: WARNA.buka, "stroke-width": 3, "stroke-linejoin": "round" }, gData);
      el("path", { d: garis(r.tutup), fill: "none", stroke: WARNA.tutup, "stroke-width": 3, "stroke-linejoin": "round" }, gData);
      const mb = r.akhirBuka - SASARAN, mt = r.akhirTutup - SASARAN;
      const kata = (m) => Math.abs(m) < 3 ? T_("tepat sasaran", "on target")
        : T_(`meleset ${angka(Math.abs(m))} °C ${m < 0 ? "di bawah" : "di atas"} sasaran`, `${angka(Math.abs(m))} °C ${m < 0 ? "below" : "above"} the target`);
      let teks = `${T_("Rata-rata 30 detik terakhir", "Average of the last 30 seconds")}: <b style="color:${WARNA.buka}">${T_("loop terbuka", "open loop")} ${angka(r.akhirBuka)} °C</b> (${kata(mb)}), `
        + `<b style="color:${WARNA.tutup}">${T_("loop tertutup", "closed loop")} ${angka(r.akhirTutup)} °C</b> (${kata(mt)}).`;
      if (r.maks < BAWAH) teks += T_(` Perhatian: pada kondisi ini daya penuh pun hanya sanggup sekitar ${angka(r.maks)} °C. Termostat menyalakan pemanas terus, tetapi sensor tidak bisa menambah daya.`,
        ` Note: under these conditions even full power can only reach about ${angka(r.maks)} °C. The thermostat keeps the heater on, but a sensor cannot add power.`);
      else if (volt === 220 && dingin === 1) teks += T_(" Pada kondisi normal keduanya berhasil. Sekarang turunkan tegangan atau tambah pendinginan.",
        " Under normal conditions both succeed. Now lower the voltage or raise the cooling.");
      out.innerHTML = teks;
    }
    inV.addEventListener("input", gambar);
    inD.addEventListener("input", gambar);
    root.querySelector("[data-reset]").addEventListener("click", () => { inV.value = 220; inD.value = 1; gambar(); });
    gambar();
  }

  function init() { document.querySelectorAll('.sim[data-sim="pemanas"]').forEach(build); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
