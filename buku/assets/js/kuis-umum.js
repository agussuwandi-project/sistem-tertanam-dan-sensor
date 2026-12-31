/* Kuis Kilat umum — Buku Ajar UVERS. Tanpa pustaka luar.
   Pemakaian (di blok {=html}):
   <div class="sim" data-kuis="umum" data-judul="Kuis Kilat: ...">
     <script type="application/json">{"opsi": {"a": "Lancip", "b": "Siku"}, "soal": [{"q": "...", "a": "a", "why": "..."}]}</script>
   </div> */
(function () {
  "use strict";
  const EN = (document.documentElement.lang || "").toLowerCase().startsWith("en"), T = (id, en) => (EN ? en : id);
  function build(root) {
    let data;
    try { data = JSON.parse(root.querySelector('script[type="application/json"]').textContent); } catch (e) { return; }
    const opsi = data.opsi, soal = data.soal;
    let skor = 0;
    root.innerHTML = `<div class="sim-head"><div class="sim-title">${root.dataset.judul || T("Kuis Kilat", "Quick Quiz")}</div>
      <div class="sim-sub">${T("Pilih satu jawaban untuk tiap butir. Penjelasan muncul setelah kamu menjawab.", "Choose one answer for each item. The explanation appears after you answer.")}</div></div>
      <ol class="kuis-list"></ol><div class="kuis-score" aria-live="polite">${T("Skor", "Score")}: 0 / ${soal.length}</div>`;
    const list = root.querySelector(".kuis-list"), sc = root.querySelector(".kuis-score");
    soal.forEach((it) => {
      const li = document.createElement("li");
      li.innerHTML = `<div class="kuis-q">${it.q}</div><div class="kuis-opts"></div><div class="kuis-why" hidden></div>`;
      const box = li.querySelector(".kuis-opts"), why = li.querySelector(".kuis-why");
      Object.keys(opsi).forEach((k) => {
        const b = document.createElement("button");
        b.className = "sim-btn"; b.type = "button"; b.textContent = opsi[k];
        b.addEventListener("click", () => {
          if (li.dataset.done) return;
          li.dataset.done = "1";
          const benar = k === it.a;
          if (benar) skor++;
          b.classList.add(benar ? "kuis-ok" : "kuis-no");
          if (!benar) box.querySelector(`[data-k="${it.a}"]`).classList.add("kuis-ok");
          why.hidden = false;
          why.innerHTML = `${benar ? T("Tepat.", "Correct.") : `${T("Belum tepat. Jawaban yang tepat:", "Not quite. The correct answer is")} <b>${opsi[it.a]}</b>.`} ${it.why}`;
          sc.textContent = `${T("Skor", "Score")}: ${skor} / ${soal.length}`;
        });
        b.dataset.k = k;
        box.appendChild(b);
      });
      list.appendChild(li);
    });
  }
  function init() { document.querySelectorAll('.sim[data-kuis="umum"]').forEach(build); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
