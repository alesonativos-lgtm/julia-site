/* #precatorio — a fila acende em sequência quando entra na tela.
   Sem JS, com movimento reduzido ou com "Pausar efeitos", ela já nasce acesa (estado final, estático). */
(function () {
  "use strict";
  var J = window.JULIA;
  if (!J) return;
  var fila = J.$("[data-timeline]");
  if (!fila) return;
  var list = J.$(".pq-steps", fila) || fila;

  J.$$(".pq-step", fila).forEach(function (li, i) { li.style.setProperty("--i", i); });
  if (J.motionOff()) return;

  var lit = false;
  function lightUp() {
    if (lit) return;
    lit = true;
    fila.classList.remove("is-armed");
    fila.classList.add("is-live");
  }
  function settle() { if (J.motionOff()) lightUp(); }

  fila.classList.add("is-armed");
  /* na vertical (celular) a lista é mais alta que a janela: limiar baixo */
  var vertical = window.matchMedia("(max-width: 959px)").matches;
  J.onceVisible(list, lightUp, vertical ? 0.15 : 0.55);

  /* Se a pessoa pausar os efeitos antes de a fila aparecer, ela não pode ficar apagada */
  document.addEventListener("julia:fx", settle);
  if (J.reducedMotion && J.reducedMotion.addEventListener) J.reducedMotion.addEventListener("change", settle);
})();
