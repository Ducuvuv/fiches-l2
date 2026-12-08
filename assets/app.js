// Mission LAS 2 — interactions (QCM, corrections, lightbox, progression)
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // ---- QCM: <div class="qcm" data-answer="A,C"> <p class="q"> <ol class="opts"><li data-k="A">..</li> <div class="corr">
  $$(".qcm").forEach((q, idx) => {
    const ans = (q.dataset.answer || "").split(/[ ,;]+/).filter(Boolean).map(s => s.toUpperCase());
    const opts = $$("ol.opts > li", q);
    opts.forEach((li, i) => { if (!li.dataset.k) li.dataset.k = String.fromCharCode(65 + i); });
    if (!$(".actions", q)) {
      const bar = document.createElement("div");
      bar.className = "actions";
      bar.innerHTML = '<button class="btn chk">Vérifier</button><button class="btn ghost rst">Recommencer</button><span class="score"></span>';
      const corr = $(".corr", q);
      corr ? q.insertBefore(bar, corr) : q.appendChild(bar);
    }
    opts.forEach(li => li.addEventListener("click", () => { if (!q.classList.contains("done")) li.classList.toggle("sel"); }));
    $(".chk", q).addEventListener("click", () => {
      q.classList.add("done");
      let ok = 0;
      opts.forEach(li => {
        const good = ans.includes(li.dataset.k), sel = li.classList.contains("sel");
        if (good) li.classList.add("good");
        if (sel && !good) li.classList.add("bad");
        if (good === sel) ok++;
      });
      const full = ok === opts.length;
      $(".score", q).textContent = full ? "✔ Tout juste !" : `${ok}/${opts.length} items justes — réponse : ${ans.join(", ") || "aucune"}`;
      $(".score", q).style.color = full ? "#2f9e44" : "#e03131";
    });
    $(".rst", q).addEventListener("click", () => {
      q.classList.remove("done");
      opts.forEach(li => li.classList.remove("sel", "good", "bad"));
      $(".score", q).textContent = "";
    });
  });

  // ---- Exercices ouverts : bouton « Voir la correction » si .corr non-details
  $$(".exo").forEach(e => {
    const c = $(":scope > .corr", e);
    if (c && c.tagName !== "DETAILS") {
      const b = document.createElement("button");
      b.className = "btn ghost"; b.textContent = "Voir la correction"; b.style.marginTop = "8px";
      b.addEventListener("click", () => { const on = c.style.display === "block"; c.style.display = on ? "none" : "block"; b.textContent = on ? "Voir la correction" : "Masquer la correction"; });
      e.insertBefore(b, c);
    }
  });

  // ---- Tout afficher / masquer les corrections
  const allBtn = $("#toggle-all");
  if (allBtn) allBtn.addEventListener("click", () => {
    const show = allBtn.dataset.on !== "1";
    allBtn.dataset.on = show ? "1" : "0";
    allBtn.textContent = show ? "Masquer les corrections" : "Afficher les corrections";
    $$(".exo > .corr").forEach(c => { if (c.tagName === "DETAILS") c.open = show; else c.style.display = show ? "block" : "none"; });
    $$("details.corr").forEach(d => d.open = show);
  });

  // ---- Lightbox
  const lb = document.createElement("div");
  lb.className = "lightbox"; lb.innerHTML = "<img alt=''>";
  document.body.appendChild(lb);
  lb.addEventListener("click", () => lb.classList.remove("on"));
  $$("figure.fig img, .zoomable").forEach(img => img.addEventListener("click", () => { $("img", lb).src = img.src; lb.classList.add("on"); }));
  document.addEventListener("keydown", e => { if (e.key === "Escape") lb.classList.remove("on"); });

  // ---- Progression (chapitres « faits »), stockée localement
  const KEY = "mlas2-done";
  const done = JSON.parse(localStorage.getItem(KEY) || "{}");
  $$("[data-done-id]").forEach(el => {
    const id = el.dataset.doneId;
    const cb = el.querySelector("input[type=checkbox]");
    if (!cb) return;
    cb.checked = !!done[id];
    cb.addEventListener("change", () => { done[id] = cb.checked; localStorage.setItem(KEY, JSON.stringify(done)); });
  });

  // ---- Table des matières auto (h2 du main) dans la nav latérale — titre seul, sans badges
  const toc = $("#toc");
  if (toc) {
    $$("main.sheet h2").forEach((h, i) => {
      if (!h.id) h.id = "s" + (i + 1);
      const c = h.cloneNode(true);
      $$(".imp, .stars, .tag-an, .small", c).forEach(n => n.remove());
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = "#" + h.id;
      a.textContent = c.textContent.replace(/[★☆]/g, "").replace(/\s+/g, " ").trim();
      li.appendChild(a);
      toc.appendChild(li);
    });
  }

  // ---- Barre des matières : garder la matière active visible (mobile)
  const on = $(".topbar nav a.on");
  if (on && on.parentElement.scrollWidth > on.parentElement.clientWidth)
    on.parentElement.scrollLeft = on.offsetLeft - on.parentElement.clientWidth / 2 + on.offsetWidth / 2;

  // ---- Mobile : bouton « Sommaire » qui ouvre / ferme la navigation
  document.body.classList.remove("nav-open");
  const nt = $(".navtoggle");
  if (nt) {
    nt.addEventListener("click", () => document.body.classList.toggle("nav-open"));
    $$(".sidenav a").forEach(a => a.addEventListener("click", () => document.body.classList.remove("nav-open")));
  }
})();
