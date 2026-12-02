/* Dúvidas · os três temas viram abas. Sem JavaScript, tudo aparece em sequência. */
(function () {
  "use strict";
  var J = window.JULIA;
  var faq = J.$("[data-faq]");
  if (!faq) return;
  var list = J.$("[data-faq-tabs]", faq);
  var tabs = J.$$("[role=tab]", list);
  var groups = J.$$("[data-faq-group]", faq);
  if (!list || tabs.length !== groups.length) return;

  // o painel some da tela, mas a busca do navegador (Ctrl+F) ainda encontra o texto
  var untilFound = "onbeforematch" in document.body;

  function select(i, focus) {
    tabs.forEach(function (t, k) {
      var on = k === i;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
      if (on) groups[k].removeAttribute("hidden");
      else groups[k].setAttribute("hidden", untilFound ? "until-found" : "");
    });
    if (focus) tabs[i].focus();
  }

  groups.forEach(function (g, k) {
    g.setAttribute("role", "tabpanel");
    g.setAttribute("aria-labelledby", tabs[k].id);
    g.tabIndex = -1;
    // a busca do navegador abriu um tema escondido: a aba acompanha
    g.addEventListener("beforematch", function () { select(k, false); });
  });

  tabs.forEach(function (t, k) {
    t.addEventListener("click", function () { select(k, false); });
    t.addEventListener("keydown", function (e) {
      var n = tabs.length, to = null;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") to = (k + 1) % n;
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") to = (k - 1 + n) % n;
      else if (e.key === "Home") to = 0;
      else if (e.key === "End") to = n - 1;
      if (to === null) return;
      e.preventDefault();
      select(to, true);
    });
  });

  // links para uma pergunta (#precatorio, #contrato, #faq-ficha…) abrem o tema e a resposta
  function fromHash(scroll) {
    var id = location.hash.slice(1);
    if (!id) return false;
    var t;
    try { t = document.getElementById(decodeURIComponent(id)); } catch (e) { return false; }
    if (!t || !faq.contains(t)) return false;
    var k = groups.findIndex(function (g) { return g.contains(t); });
    if (k < 0) return false;
    select(k, false);
    if (t.tagName === "DETAILS") t.open = true;
    if (scroll) t.scrollIntoView({ block: "start" });
    return true;
  }

  list.hidden = false;
  faq.classList.add("is-tabbed");
  if (!fromHash(false)) select(0, false);
  window.addEventListener("hashchange", function () { fromHash(true); });
  window.addEventListener("load", function () { fromHash(true); });
})();
