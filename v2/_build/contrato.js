/* Análise jurídica · as 10 verificações se desenham em sequência e o número acompanha.
   Sem JavaScript, com movimento desligado e ao fim da sequência: todos os checks desenhados e "10/10". */
(function () {
  "use strict";
  var J = window.JULIA;
  if (!J) return;
  var list = J.$("[data-checks]");
  if (!list) return;

  var scope = list.closest("section") || document;
  var counter = J.$("[data-check-count]", scope);
  var items = J.$$("li", list);
  var total = items.length;
  var timers = [];
  var state = "final"; /* final → armed → running → final */

  function pad(n) { return n < 10 ? "0" + n : String(n); }
  function show(n) { if (counter) counter.textContent = n >= total ? String(total) : pad(n); }

  function finish() {
    timers.forEach(clearTimeout);
    timers = [];
    items.forEach(function (li) { li.classList.add("is-ok"); });
    show(total);
    state = "final";
  }

  /* O HTML já chega no estado final; só arma a sequência se houver movimento. */
  if (!total || J.motionOff() || !("IntersectionObserver" in window)) return;

  items.forEach(function (li) { li.classList.remove("is-ok"); });
  list.classList.add("is-armed");
  show(0);
  state = "armed";

  function run() {
    if (state !== "armed") return;
    if (J.motionOff()) { finish(); return; }
    state = "running";
    items.forEach(function (li, i) {
      timers.push(setTimeout(function () {
        li.classList.add("is-ok");
        show(i + 1);
        if (i === total - 1) { timers = []; state = "final"; }
      }, 380 + i * 240));
    });
  }

  /* Dispara com a lista (alta no celular: limiar baixo) ou com o número, o que aparecer primeiro,
     para o "00/10" nunca ficar parado na tela. */
  J.onceVisible(list, run, 0.12);
  if (counter) J.onceVisible(counter.parentElement, run, 0.6);

  /* "Pausar efeitos", mudança da preferência do sistema e impressão levam direto ao estado final. */
  function settle() { if (state !== "final" && J.motionOff()) finish(); }
  document.addEventListener("julia:fx", settle);
  if (J.reducedMotion) {
    if (J.reducedMotion.addEventListener) J.reducedMotion.addEventListener("change", settle);
    else if (J.reducedMotion.addListener) J.reducedMotion.addListener(settle);
  }
  window.addEventListener("beforeprint", function () { if (state !== "final") finish(); });
})();
