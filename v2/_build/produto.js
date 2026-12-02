/* Produto · faixa de pôsteres e Como funciona.
   Sem JavaScript: a faixa corre só com CSS (ou fica parada, com rolagem, sem movimento)
   e a primeira pasta já chega aberta (no celular, todas abertas). */
(function () {
  "use strict";
  var J = window.JULIA;
  if (!J) return;
  var hasIO = "IntersectionObserver" in window;

  /* ---------- Faixa de pôsteres: contínua; só para fora da tela ---------- */
  var band = J.$("[data-posters]");
  if (band) {
    var viewport = J.$(".posters__viewport", band);
    if (hasIO) {
      new IntersectionObserver(function (entries) {
        band.classList.toggle("is-off", !entries[0].isIntersecting);
      }, { rootMargin: "80px 0px" }).observe(band);
    }
    /* "Pausar efeitos": a faixa vira uma fileira parada que rola; ao retomar, volta ao início */
    document.addEventListener("julia:fx", function () {
      if (viewport && !J.motionOff()) viewport.scrollLeft = 0;
    });
  }

  /* ---------- Como funciona: pastas ---------- */
  var root = J.$("[data-folds]");
  if (!root) return;
  var folds = J.$$(":scope > .fold", root);
  var tabs = folds.map(function (f) { return J.$(".fold__tab", f); });
  if (!folds.length) return;
  /* As imagens das telas são preguiçosas e algumas ficam fora do recorte da aba: carrega antes */
  J.onceVisible(root, function () {
    J.$$(".fold__art img", root).forEach(function (img) { img.loading = "eager"; });
  }, 0.01);
  var wide = window.matchMedia("(min-width: 1000px)");
  var current = 0;

  function open(i, opts) {
    var n = folds.length;
    i = (i + n) % n;
    var toggle = opts && opts.toggle;
    folds.forEach(function (f, k) {
      var on = k === i ? (toggle && !wide.matches ? !f.classList.contains("is-open") : true) : false;
      f.classList.toggle("is-open", on);
      tabs[k].setAttribute("aria-expanded", String(on));
    });
    current = i;
  }

  /* Acordeão do celular: quando uma etapa ACIMA fecha, a aba tocada subiria junto e poderia sair
     da tela. Segura a aba no mesmo lugar enquanto a altura anima (o Safari não tem
     "scroll anchoring", então fazemos à mão, com a ancoragem do navegador desligada no intervalo). */
  var html = document.documentElement;
  function holdInPlace(el) {
    var y0 = el.getBoundingClientRect().top;
    var t0 = performance.now();
    html.style.overflowAnchor = "none";
    html.style.scrollBehavior = "auto";   /* a compensação é imediata, não rolagem suave */
    (function step(now) {
      var dy = el.getBoundingClientRect().top - y0;
      if (Math.abs(dy) > .5) window.scrollBy(0, dy);
      if (now - t0 < 650) requestAnimationFrame(step);
      else { html.style.overflowAnchor = ""; html.style.scrollBehavior = ""; }
    })(t0);
  }

  tabs.forEach(function (b, i) {
    b.addEventListener("click", function () {
      if (wide.matches && i === current && folds[i].classList.contains("is-open")) return;
      if (!wide.matches) holdInPlace(b);
      open(i, { toggle: true });
    });
    b.addEventListener("keydown", function (e) {
      var k = e.key, to = null;
      if (k === "ArrowRight" || k === "ArrowDown") to = i + 1;
      else if (k === "ArrowLeft" || k === "ArrowUp") to = i - 1;
      else if (k === "Home") to = 0;
      else if (k === "End") to = folds.length - 1;
      if (to === null) return;
      e.preventDefault();
      to = (to + folds.length) % folds.length;
      open(to);
      tabs[to].focus();
    });
  });

  /* Troca automática a cada ~6 s (só no desktop e com movimento ligado).
     Pausa com mouse ou foco dentro das pastas e quando elas saem da tela. */
  var hovered = false, focused = false, offscreen = true;
  function sync() {
    var auto = wide.matches && !J.motionOff();
    root.classList.toggle("is-auto", auto);
    root.classList.toggle("is-held", hovered || focused || offscreen);
  }
  root.addEventListener("mouseenter", function () { hovered = true; sync(); });
  root.addEventListener("mouseleave", function () { hovered = false; sync(); });
  root.addEventListener("focusin", function () { focused = true; sync(); });
  root.addEventListener("focusout", function (e) {
    if (!root.contains(e.relatedTarget)) { focused = false; sync(); }
  });
  root.addEventListener("animationend", function (e) {
    if (e.animationName !== "fold-fill") return;
    if (!root.classList.contains("is-auto") || root.classList.contains("is-held")) return;
    if (root.contains(document.activeElement)) { focused = true; sync(); return; } /* foco sem evento: segura */
    open(current + 1);
  });
  if (hasIO) {
    new IntersectionObserver(function (entries) {
      offscreen = !entries[0].isIntersecting;
      sync();
    }, { threshold: 0.35 }).observe(root);
  } else {
    offscreen = false;
  }
  if (wide.addEventListener) wide.addEventListener("change", function () {
    /* No celular, ao voltar do desktop, mantém só a pasta atual aberta */
    open(current);
    sync();
  });
  document.addEventListener("julia:fx", sync);
  sync();
})();
