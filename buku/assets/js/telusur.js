/* Alat interaktif Lampiran C — Buku Ajar Sistem Tertanam dan Sensor. Tanpa pustaka luar.
   Pemakaian: <div class="sim" data-sim="telusur"></div> */
(function () {
  "use strict";
  const EN = typeof document !== "undefined" && (document.documentElement.lang || "").toLowerCase().startsWith("en"), T = (id, en) => (EN ? en : id);
  const bulat = (x) => Math.trunc(x);   // pembagian int di C++ membuang bagian desimal

  /* Setiap langkah: { b: nomor baris, v: isi semua variabel, u: variabel yang baru berubah, k: penjelasan [id, en], o: teks yang dicetak } */
  function perekam() {
    const L = [], v = {}, o = [];
    return { L, set(b, isi, k) { Object.assign(v, isi); L.push({ b, v: { ...v }, u: Object.keys(isi), k, o: [...o] }); }, hapus(b, n, k) { delete v[n]; L.push({ b, v: { ...v }, u: [], k, o: [...o] }); }, cetak(b, t, k) { o.push(t); L.push({ b, v: { ...v }, u: [], k, o: [...o] }); } };
  }
  const larik = (D) => "{" + D.join(", ") + "}";

  function rataRata() {
    const R = perekam(), D = [620, 655, 640]; let jumlah = 0;
    R.set(0, { data: larik(D) }, ["Tiga laci dibuat dan langsung diisi. Nomornya 0, 1, dan 2.", "Three drawers are made and filled at once. Their numbers are 0, 1, and 2."]);
    R.set(1, { jumlah }, ["Wadah untuk menjumlahkan dimulai dari nol.", "The container for adding starts at zero."]);
    for (let i = 0; i < 3; i++) {
      R.set(2, { i }, i === 0 ? ["i dibuat dengan isi 0. Karena 0 < 3 benar, isi perulangan dijalankan.", "i is made with the value 0. Because 0 < 3 is true, the loop body runs."] : [`i naik menjadi ${i}. Karena ${i} < 3 benar, isi perulangan dijalankan lagi.`, `i goes up to ${i}. Because ${i} < 3 is true, the loop body runs again.`]);
      const lama = jumlah; jumlah += D[i];
      R.set(3, { jumlah }, [`data[${i}] berisi ${D[i]}. Jadi ${lama} ditambah ${D[i]} menjadi ${jumlah}.`, `data[${i}] holds ${D[i]}. So ${lama} plus ${D[i]} becomes ${jumlah}.`]);
    }
    R.hapus(2, "i", ["i naik menjadi 3. Karena 3 < 3 salah, perulangannya selesai, dan i tidak dikenal lagi.", "i goes up to 3. Because 3 < 3 is false, the loop ends, and i is no longer known."]);
    const rata = bulat(jumlah / 3);
    R.set(5, { rata }, [`${jumlah} dibagi 3 adalah 638,33. Keduanya int, jadi bagian desimalnya dibuang.`, `${jumlah} divided by 3 is 638.33. Both are int, so the decimal part is dropped.`]);
    R.cetak(6, String(rata), ["Isi rata dicetak ke Serial Monitor.", "The value of rata is printed to the Serial Monitor."]);
    return R.L;
  }
  function suhu() {
    const R = perekam(), S = [29, 31, 33, 30]; let panas = 0;
    R.set(0, { suhu: larik(S) }, ["Empat bacaan suhu disimpan di laci 0 sampai 3.", "Four temperature readings are stored in drawers 0 to 3."]);
    R.set(1, { panas }, ["Penghitungnya mulai dari nol.", "The counter starts at zero."]);
    for (let i = 0; i < 4; i++) {
      R.set(2, { i }, [`i berisi ${i}. Karena ${i} < 4 benar, isi perulangan dijalankan.`, `i holds ${i}. Because ${i} < 4 is true, the loop body runs.`]);
      if (S[i] > 30) { panas++; R.set(3, { panas }, [`suhu[${i}] adalah ${S[i]}. Karena ${S[i]} > 30 benar, panas bertambah satu.`, `suhu[${i}] is ${S[i]}. Because ${S[i]} > 30 is true, panas goes up by one.`]); }
      else R.set(3, {}, S[i] === 30 ? ["suhu[3] adalah 30. Karena 30 > 30 salah, panas tetap. Tanda > tidak menerima nilai yang sama.", "suhu[3] is 30. Because 30 > 30 is false, panas stays. The sign > does not accept an equal value."] : [`suhu[${i}] adalah ${S[i]}. Karena ${S[i]} > 30 salah, panas tetap.`, `suhu[${i}] is ${S[i]}. Because ${S[i]} > 30 is false, panas stays.`]);
    }
    R.hapus(2, "i", ["i naik menjadi 4. Karena 4 < 4 salah, perulangannya selesai.", "i goes up to 4. Because 4 < 4 is false, the loop ends."]);
    R.cetak(5, String(panas), ["Isi panas dicetak.", "The value of panas is printed."]);
    return R.L;
  }
  function volt() {
    const R = perekam(), a = 1365, v = (3.3 * a) / 4095, w = bulat(a / 4095) * 3.3;
    R.set(6, { bacaan: a }, ["Program mulai di sini. Dua fungsi di atas hanya ditulis, belum dijalankan.", "The program starts here. The two functions above are only written, not run yet."]);
    R.set(7, { a }, ["keVolt dipanggil. Isi bacaan disalin ke a.", "keVolt is called. The value of bacaan is copied into a."]);
    R.set(1, {}, ["3.3 kali 1365 adalah 4504.5, lalu dibagi 4095 menjadi 1.10. Hitungannya desimal sejak awal.", "3.3 times 1365 is 4504.5, and divided by 4095 it becomes 1.10. The calculation is decimal from the start."]);
    R.hapus(7, "a", ["", ""]); R.L.pop();
    R.set(7, { v: v.toFixed(2) }, ["Hasilnya diserahkan kembali dan disimpan di v. Nama a tidak dikenal lagi.", "The result is handed back and stored in v. The name a is no longer known."]);
    R.set(8, { a }, ["salah dipanggil dengan angka yang sama.", "salah is called with the same number."]);
    R.set(4, {}, ["1365 dibagi 4095 dikerjakan dahulu. Keduanya int, jadi hasilnya 0. Lalu 0 kali 3.3 tetap 0.", "1365 divided by 4095 is done first. Both are int, so the result is 0. Then 0 times 3.3 is still 0."]);
    R.hapus(8, "a", ["", ""]); R.L.pop();
    R.set(8, { w: w.toFixed(2) }, ["Hasil yang salah itu disimpan di w, tanpa pesan apa pun.", "That wrong result is stored in w, without any message."]);
    R.cetak(9, v.toFixed(2), ["Isi v dicetak.", "The value of v is printed."]);
    R.cetak(10, w.toFixed(2), ["Isi w dicetak. Rumusnya sama, urutannya berbeda.", "The value of w is printed. The formula is the same, the order is different."]);
    return R.L;
  }
  const PROGRAM = {
    rata: { n: ["Rata-rata", "Average"], kode: ["int data[3] = {620, 655, 640};", "int jumlah = 0;", "for (int i = 0; i < 3; i++) {", "  jumlah += data[i];", "}", "int rata = jumlah / 3;", "Serial.println(rata);"], langkah: rataRata },
    suhu: { n: ["Suhu", "Temperature"], kode: ["int suhu[4] = {29, 31, 33, 30};", "int panas = 0;", "for (int i = 0; i < 4; i++) {", "  if (suhu[i] > 30) panas++;", "}", "Serial.println(panas);"], langkah: suhu },
    volt: { n: ["Volt", "Volts"], kode: ["float keVolt(int a) {", "  return 3.3 * a / 4095;", "}", "float salah(int a) {", "  return a / 4095 * 3.3;", "}", "int bacaan = 1365;", "float v = keVolt(bacaan);", "float w = salah(bacaan);", "Serial.println(v);", "Serial.println(w);"], langkah: volt },
  };
  const aman = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

  function telusur(root) {
    let nama = "rata", n = 0, L = PROGRAM[nama].langkah(); const q = (x) => root.querySelector(x), B = EN ? 1 : 0;
    root.innerHTML = `<div class="sim-head"><div class="sim-title">${T("Telusur Program", "Program Tracer")}</div><div class="sim-sub">${T("Baris yang baru dijalankan diberi warna. Tebak dahulu isi variabelnya, baru tekan Maju.", "The line that has just run is colored. Guess the variables first, and then press Next.")}</div></div>`
      + `<div class="lt-baris"><span>${T("Program", "Program")}</span><span>${Object.entries(PROGRAM).map(([k, p]) => `<button class="sim-btn lt-pil" type="button" data-prog="${k}">${p.n[B]}</button>`).join("")}</span></div>`
      + `<div class="tl-dua"><div class="tl-kode" tabindex="0" role="group" aria-label="${T("Teks program", "Program text")}" data-kode></div><div class="tl-isi"><table class="tl-var"><thead><tr><th scope="col">${T("Variabel", "Variable")}</th><th scope="col">${T("Isinya", "Value")}</th></tr></thead><tbody data-var></tbody></table><div class="tl-layar"><span>Serial Monitor</span><div data-out></div></div></div></div>`
      + `<div class="sim-readout" aria-live="polite" data-r></div><div class="sim-controls"><button class="sim-btn" type="button" data-mundur>${T("Mundur", "Back")}</button><button class="sim-btn" type="button" data-maju>${T("Maju", "Next")}</button><button class="sim-btn" type="button" data-ulang>${T("Mulai lagi", "Start again")}</button></div>`;
    function gambar() {
      const P = PROGRAM[nama], S = n ? L[n - 1] : { b: -1, v: {}, u: [], o: [] };
      q("[data-kode]").innerHTML = P.kode.map((t, i) => `<div class="tl-baris${i === S.b ? " tl-kini" : ""}"><span class="tl-no">${i + 1}</span><code>${aman(t)}</code></div>`).join("");
      const N = Object.keys(S.v); q("[data-var]").innerHTML = N.length ? N.map((k) => `<tr class="${S.u.includes(k) ? "tl-baru" : ""}"><td><code>${k}</code></td><td>${aman(S.v[k])}</td></tr>`).join("") : `<tr><td colspan="2">${T("belum ada", "none yet")}</td></tr>`;
      q("[data-out]").innerHTML = S.o.length ? S.o.map((t) => `<div>${aman(t)}</div>`).join("") : "&nbsp;";
      q("[data-r]").innerHTML = n ? `<b>${T("Langkah", "Step")} ${n} ${T("dari", "of")} ${L.length}, ${T("baris", "line")} ${S.b + 1}.</b> ${aman(S.k[B])}${n === L.length ? ` <b>${T("Program selesai.", "The program is finished.")}</b>` : ""}` : T("Belum ada baris yang dijalankan. Tulis dahulu dugaanmu tentang apa yang akan dicetak.", "No line has run yet. Write down first what you think will be printed.");
      q("[data-mundur]").disabled = n === 0; q("[data-maju]").disabled = n === L.length;
      root.querySelectorAll("[data-prog]").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.prog === nama)));
    }
    root.querySelectorAll("[data-prog]").forEach((x) => x.addEventListener("click", () => { nama = x.dataset.prog; L = PROGRAM[nama].langkah(); n = 0; gambar(); }));
    q("[data-maju]").addEventListener("click", () => { if (n < L.length) n++; gambar(); }); q("[data-mundur]").addEventListener("click", () => { if (n) n--; gambar(); }); q("[data-ulang]").addEventListener("click", () => { n = 0; gambar(); });
    gambar(); root.lihat = () => ({ nama, n, total: L.length });
  }

  if (typeof module !== "undefined" && module.exports) { module.exports = { PROGRAM }; return; }
  function mulai() { document.querySelectorAll('[data-sim="telusur"]').forEach((el) => { if (el.dataset.siap) return; el.dataset.siap = "1"; el.classList.add("lt"); try { telusur(el); } catch (e) { el.textContent = T("Alat ini tidak bisa dijalankan.", "This tool cannot run."); console.error(e); } }); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mulai); else mulai();
})();
