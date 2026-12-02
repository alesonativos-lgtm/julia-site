/* #carteira: os percentuais (fictícios) contam junto com as barras.
   Sem JS ou sem movimento, o número final já está escrito no HTML. */
(function () {
  "use strict";
  var J = window.JULIA;
  if (!J) return;
  var fig = J.$("[data-rate]");
  if (!fig || J.motionOff()) return;
  var nums = J.$$("[data-rate-n]", fig);

  function fmt(v, dec) {
    return v.toLocaleString("pt-BR", { minimumFractionDigits: dec, maximumFractionDigits: dec });
  }

  J.onceVisible(fig, function () {
    if (J.motionOff()) return;
    nums.forEach(function (el, i) {
      var target = Number(el.getAttribute("data-rate-n"));
      var dec = Number(el.getAttribute("data-rate-dec")) || 0;
      var final = fmt(target, dec);
      var delay = i * 110, dur = 1300, t0 = null;
      el.textContent = fmt(0, dec);
      var step = function (now) {
        if (t0 === null) t0 = now + delay;
        var p = Math.max(0, Math.min(1, (now - t0) / dur));
        var e = 1 - Math.pow(1 - p, 3);
        el.textContent = p < 1 ? fmt(target * e, dec) : final;
        if (p < 1 && !J.motionOff()) requestAnimationFrame(step);
        else el.textContent = final;
      };
      requestAnimationFrame(step);
      /* garantia: se o quadro não vier (aba em segundo plano), o valor final volta sozinho */
      setTimeout(function () { el.textContent = final; }, delay + dur + 400);
    });
  }, 0.25);
})();
