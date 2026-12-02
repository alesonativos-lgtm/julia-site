/* julIA · home — interações */
(function () {
  "use strict";

  var root = document.documentElement;
  root.classList.add("js");

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }

  /* ---------- Preferência de movimento ---------- */
  var mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  var FX_KEY = "julia:pause-fx";
  function readPause() { try { return localStorage.getItem(FX_KEY) === "1"; } catch (e) { return false; } }
  function writePause(v) { try { localStorage.setItem(FX_KEY, v ? "1" : "0"); } catch (e) { /* sem storage */ } }
  var paused = readPause();
  function motionOff() { return paused || mq.matches; }
  function applyPause() {
    root.classList.toggle("no-motion", paused);
    var b = $("[data-fx]");
    if (b) {
      b.setAttribute("aria-pressed", String(paused));
      b.textContent = paused ? "Retomar efeitos" : "Pausar efeitos";
    }
    document.dispatchEvent(new Event("julia:fx"));
  }
  applyPause();

  /* ---------- Header ---------- */
  var nav = $(".nav");
  function onScroll() { nav.classList.toggle("is-scrolled", window.scrollY > 24); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  var burger = $(".nav__burger");
  var mobile = document.getElementById("menu-mobile");
  function setMenu(open) {
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    mobile.hidden = !open;
    root.classList.toggle("menu-open", open);
    if (window.JULIA && window.JULIA.syncBar) window.JULIA.syncBar();
  }
  burger.addEventListener("click", function () { setMenu(burger.getAttribute("aria-expanded") !== "true"); });
  mobile.addEventListener("click", function (e) { if (e.target.closest("a, button")) setMenu(false); });

  /* Link ativo no menu conforme a seção visível */
  var navLinks = $$(".nav__links a");
  if ("IntersectionObserver" in window && navLinks.length) {
    var byId = {};
    navLinks.forEach(function (a) { byId[a.getAttribute("href").slice(1)] = a; });
    var secObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        navLinks.forEach(function (a) { a.classList.remove("is-current"); });
        var link = byId[en.target.id];
        if (link) link.classList.add("is-current");
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(byId).forEach(function (id) { var s = document.getElementById(id); if (s) secObs.observe(s); });
  }

  /* ---------- Entrada de cards (somente deslocamento) ---------- */
  var reveals = $$(".reveal");
  if ("IntersectionObserver" in window && !motionOff()) {
    var revObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        var siblings = $$(":scope > .reveal", el.parentElement);
        el.style.transitionDelay = (Math.max(0, siblings.indexOf(el)) * 90) + "ms";
        el.classList.add("is-in");
        revObs.unobserve(el);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach(function (el) { revObs.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* Executa uma vez quando o elemento entra na tela */
  function onceVisible(el, fn, threshold) {
    if (!el) return;
    if (!("IntersectionObserver" in window)) { fn(); return; }
    var o = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      o.disconnect();
      fn();
    }, { threshold: threshold || 0.4 });
    o.observe(el);
  }


  /* ---------- Faixa do pré-cadastro (só aparece no celular; o CSS decide) ----------
     Mostra depois que os botões da hero saem da tela por cima; some enquanto o #aviso
     (o destino dela) está na tela, no rodapé, e com o menu ou o chat abertos. */
  var mbar = $("[data-mbar]");
  var syncBar = function () {};
  if (mbar) {
    var heroMark = $(".hero__ctas") || $("#inicio");
    var formMarks = $$("#pre-cadastro, #aviso");
    var endMark = $(".footer");
    var barTick = false;
    /* Lido na rolagem (e não por IntersectionObserver): um salto por âncora que passa direto
       pelos marcos, sem cruzá-los na tela, também precisa atualizar a faixa. */
    syncBar = function () {
      barTick = false;
      var vh = window.innerHeight;
      var pastHero = heroMark ? heroMark.getBoundingClientRect().bottom < 0 : window.scrollY > vh;
      /* some enquanto o formulário (o destino dela) está na tela e no rodapé */
      var onForm = formMarks.some(function (m) { var r = m.getBoundingClientRect(); return r.top < vh && r.bottom > 0; });
      var atEnd = onForm || (endMark ? endMark.getBoundingClientRect().top < vh : false);
      var chatOpen = !!$(".chat__panel:not([hidden])");
      var menuOpen = burger.getAttribute("aria-expanded") === "true";
      root.classList.toggle("mbar-on", pastHero && !atEnd && !chatOpen && !menuOpen);
    };
    var queueBar = function () { if (!barTick) { barTick = true; requestAnimationFrame(syncBar); } };
    window.addEventListener("scroll", queueBar, { passive: true });
    window.addEventListener("resize", queueBar, { passive: true });
    syncBar();
    /* tocar no pré-cadastro da faixa: ela sai de cena enquanto a página desce até o formulário */
    mbar.addEventListener("click", function () { root.classList.remove("mbar-on"); });
  }

  /* Utilitários compartilhados com os scripts de cada seção */
  window.JULIA = { $: $, $$: $$, onceVisible: onceVisible, motionOff: motionOff, reducedMotion: mq, syncBar: function () { syncBar(); } };

  /* ---------- Cenas que tocam quando aparecem (hero) ---------- */
  $$("[data-scene]").forEach(function (s) {
    onceVisible(s, function () { s.classList.add("is-on"); }, 0.25);
  });

  /* ---------- Números · contagem ---------- */
  var fmt = new Intl.NumberFormat("pt-BR");
  $$("[data-count]").forEach(function (el) {
    var target = Number(el.getAttribute("data-count"));
    if (motionOff()) return;
    var delay = Number(el.getAttribute("data-count-delay")) || 0;
    if (delay) el.textContent = "0"; /* começa em zero enquanto o cartão entra */
    /* com atraso, o número fica dentro de um cartão recortado: observa a seção */
    onceVisible(delay ? (el.closest("[data-scene]") || el.closest("section")) : el, function () {
      el.textContent = "0";
      setTimeout(function () {
        var t0 = performance.now(), dur = 1400;
        var step = function (now) {
          var p = Math.min(1, (now - t0) / dur);
          var e = 1 - Math.pow(1 - p, 3);
          el.textContent = fmt.format(Math.round(target * e));
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      }, delay);
    }, delay ? 0.2 : 0.6);
  });

  /* ---------- Chat com a julIA ---------- */
  var chat = $("[data-chat]");
  if (chat) {
    var fab = $(".chat__fab", chat);
    var panel = $(".chat__panel", chat);
    var list = $(".chat__list", chat);
    var chipsBox = $(".chat__chips", chat);
    var form = $(".chat__form", chat);
    var input = $("#chat-input");
    var closeBtn = $(".chat__close", chat);
    var lastOpener = null;
    var typing = false;
    var asked = [];

    var RESPOSTAS = {
      diversificar: "Pode ser uma forma de diversificar, porque segue uma lógica diferente da renda fixa e da bolsa: quem paga é o poder público, depois de uma decisão da Justiça, e o valor a receber vem do processo, corrigido conforme a lei. O que varia é o prazo, que é incerto, e o dinheiro fica aplicado até o pagamento. Por isso, faz mais sentido para uma parte da carteira que pode esperar alguns anos.",
      resgate: "Até o pagamento, não há resgate antecipado garantido nem mercado organizado para revender a fração. Por isso, precatório não combina com reserva de emergência nem com dinheiro que você pode precisar em breve.",
      quanto: "Não existe uma proporção única, e eu não faço recomendação de quanto investir. Depende do seu perfil, dos seus objetivos e de quanto tempo você pode esperar. Uma regra de bom senso ajuda: o que você pode precisar no curto prazo fica fora do precatório. Se você tem assessor, vale conversar com ele também.",
      precatorio: "Precatório é uma ordem de pagamento emitida pela Justiça quando um ente público perde uma ação e não cabe mais recurso. O valor entra no orçamento do devedor e o pagamento segue a ordem da fila.",
      funciona: "A julIA negocia o precatório com capital próprio e faz a análise jurídica. Os créditos aprovados são divididos em frações. Você escolhe uma oportunidade, assina a cessão parcial e acompanha tudo comigo até o pagamento cair na sua conta julIA.",
      analise: "Antes de chegar até mim, cada crédito passa por 10 verificações jurídicas feitas pela equipe da julIA, como autenticidade do título, trânsito em julgado e posição na fila. Se um critério não for atendido, o crédito não segue.",
      riscos: "Tem risco, sim. O principal é o prazo: o pagamento depende do orçamento e da fila, então trabalho com estimativas, nunca com datas garantidas. Também existem liquidez, risco jurídico, mudança de regras e a situação do devedor. Explico cada um na seção Riscos.",
      prazo: "Depende do orçamento do devedor e da posição na fila. Cada devedor tem orçamento e fila próprios, então um precatório federal e um municipal podem levar tempos muito diferentes.",
      fundo: "Eu trabalho com cessão parcial de crédito, por contrato civil. Você passa a ter uma parte do direito de receber um precatório específico, identificado no contrato.",
      quem: "Eu sou a julIA, a assistente virtual da sua conta de investimento em precatórios. Minhas respostas são informativas e a decisão é sempre sua.",
      atraso: "Se o ente público atrasar, o prazo se alonga e o valor passa a ser corrigido pelo IPCA acrescido de juros de mora de 2% ao ano. A equipe da julIA usa tecnologia e cruzamento de dados para atualizar a previsão de pagamento, e você recebe um aviso na conta quando ela muda.",
      tributacao: "Incide Imposto de Renda sobre o ganho, que é a diferença entre o valor recebido no pagamento e o valor pago na cessão. No pagamento, o tribunal pode reter parte do imposto na fonte, e esse valor entra na sua declaração anual. O extrato da conta julIA traz as datas e os valores de que o seu contador vai precisar. Converse com ele antes de investir.",
      minimo: "O aporte mínimo previsto é de R$ 1 mil, aplicado em frações de um precatório específico.",
      abre: "Estou em pré-lançamento, ainda sem data anunciada. Deixe seu contato na seção de aviso e você fica sabendo quando eu abrir.",
      antecipar: "Eu sou voltada para quem quer investir. Se você tem um precatório a receber e quer saber sobre antecipação, fale com a @ativosprecatorios.",
      ativos: "Fui criada em Recife, onde precatório é o trabalho de todo dia. São mais de 110 profissionais e mais de 2.000 cessões realizadas.",
      fallback: "Ainda estou aprendendo a responder perguntas abertas. Por enquanto, escolha um dos temas abaixo ou deixe seu contato na seção de aviso para a equipe falar com você."
    };

    var TEMAS = [
      { id: "diversificar", label: "Precatório serve para diversificar?" },
      { id: "precatorio", label: "O que é um precatório?" },
      { id: "riscos", label: "Precatório tem risco?" },
      { id: "resgate", label: "Posso resgatar antes?" },
      { id: "minimo", label: "Quanto preciso para começar?" },
      { id: "quanto", label: "Quanto da carteira colocar?" },
      { id: "funciona", label: "Como a julIA funciona?" },
      { id: "prazo", label: "Quanto tempo leva para receber?" },
      { id: "fundo", label: "Como funciona o contrato?" },
      { id: "abre", label: "Quando a julIA abre?" },
      { id: "quem", label: "Quem é você?" },
      { id: "atraso", label: "E se o governo atrasar?" },
      { id: "antecipar", label: "Tenho um precatório para antecipar" }
    ];

    var REGRAS = [
      ["quanto", ["quanto da", "quanto colocar", "quanto investir", "porcentagem", "proporcao", "quanto devo"]],
      ["resgate", ["resgat", "sacar", "liquidez", "tirar antes", "retirar"]],
      ["diversificar", ["diversif", "carteira", "alem da renda fixa", "renda fixa"]],
      ["fundo", ["fundo", "cvm", "regulad", "contrato"]],
      ["antecipar", ["vender", "tenho um precatorio", "antecip"]],
      ["quem", ["quem e voce", "quem e a julia", "voce e um robo", "assistente", "voce e real", "robo"]],
      ["atraso", ["atras", "nao pagar", "calote"]],
      ["tributacao", ["imposto", "tribut"]],
      ["riscos", ["risco", "seguro", "perder", "garantid"]],
      ["minimo", ["minimo", "aporte", "quanto preciso", "valor para investir", "comecar"]],
      ["abre", ["quando abre", "lancamento", "abrir", "lanca"]],
      ["analise", ["analise", "criterio", "verifica", "juridic", "diligencia"]],
      ["prazo", ["prazo", "demora", "quanto tempo", "fila", "receber"]],
      ["ativos", ["ativos", "empresa", "quem criou", "socio", "recife"]],
      ["funciona", ["funciona", "como invest", "investir", "como faco"]],
      ["precatorio", ["precatorio"]]
    ];

    var classificar = function (texto) {
      var n = texto.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
      for (var i = 0; i < REGRAS.length; i++) {
        for (var k = 0; k < REGRAS[i][1].length; k++) {
          if (n.indexOf(REGRAS[i][1][k]) >= 0) return REGRAS[i][0];
        }
      }
      return null;
    };

    var scrollDown = function () { list.scrollTop = list.scrollHeight; };

    var addMsg = function (de, texto) {
      var li = document.createElement("li");
      li.className = "msg " + (de === "julia" ? "msg--julia" : "msg--pessoa");
      if (de === "julia") {
        var who = document.createElement("span");
        who.className = "sr-only";
        who.textContent = "julIA: ";
        li.appendChild(who);
      }
      li.appendChild(document.createTextNode(texto));
      list.appendChild(li);
      scrollDown();
    };

    var renderChips = function () {
      chipsBox.textContent = "";
      var livres = TEMAS.filter(function (t) { return asked.indexOf(t.id) < 0; }).slice(0, 4);
      livres.forEach(function (t) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "chip";
        b.textContent = t.label;
        b.disabled = typing;
        b.addEventListener("click", function () { responder(t.id, t.label); });
        chipsBox.appendChild(b);
      });
      if (!livres.length) {
        var r = document.createElement("button");
        r.type = "button";
        r.className = "chip chip--ghost";
        r.textContent = "Ver os temas de novo";
        r.addEventListener("click", function () { asked = []; renderChips(); });
        chipsBox.appendChild(r);
      }
    };

    var responder = function (id, textoPessoa) {
      if (typing) return;
      openChat();
      var resposta = (id && RESPOSTAS[id]) || RESPOSTAS.fallback;
      if (id && asked.indexOf(id) < 0) asked.push(id);
      addMsg("pessoa", textoPessoa);
      typing = true;
      renderChips();
      var dots = document.createElement("li");
      dots.className = "typing";
      dots.setAttribute("aria-label", "julIA está digitando");
      dots.innerHTML = "<i></i><i></i><i></i>";
      list.appendChild(dots);
      scrollDown();
      setTimeout(function () {
        dots.remove();
        typing = false;
        addMsg("julia", resposta);
        renderChips();
      }, motionOff() ? 300 : 1100);
    };

    var openChat = function (opener) {
      if (!panel.hidden) return;
      lastOpener = opener || document.activeElement;
      panel.hidden = false;
      fab.setAttribute("aria-expanded", "true");
      fab.setAttribute("aria-label", "Fechar conversa com a julIA");
      syncBar();
      scrollDown();
      /* No toque, o foco vai para a conversa (e não para o campo): o teclado não sobe
         por cima dos temas sugeridos. Com mouse e teclado, o campo já chega focado. */
      var touch = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
      setTimeout(function () {
        if (touch) { panel.tabIndex = -1; panel.focus({ preventScroll: true }); }
        else input.focus();
      }, 30);
    };
    var closeChat = function () {
      if (panel.hidden) return;
      panel.hidden = true;
      fab.setAttribute("aria-expanded", "false");
      fab.setAttribute("aria-label", "Abrir conversa com a julIA");
      syncBar();
      if (lastOpener && document.contains(lastOpener)) lastOpener.focus(); else fab.focus();
    };

    addMsg("julia", "Oi, eu sou a julIA. Posso te ajudar a entender se precatório faz sentido para a sua carteira, como funciona e quais são os riscos. Por onde começamos?");
    renderChips();

    fab.addEventListener("click", function () { if (panel.hidden) openChat(fab); else closeChat(); });
    closeBtn.addEventListener("click", closeChat);
    $$("[data-chat-open]").forEach(function (b) { b.addEventListener("click", function () { openChat(b); }); });
    $$("[data-chat-start]").forEach(function (b) {
      b.addEventListener("click", function () {
        lastOpener = b;
        if (asked.indexOf("diversificar") < 0) responder("diversificar", "Quero ver se faz sentido para a minha carteira");
        else openChat(b);
      });
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var t = input.value.trim();
      if (!t || typing) return;
      input.value = "";
      responder(classificar(t), t);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape") return;
      if (!panel.hidden) { closeChat(); return; }
      if (!mobile.hidden) { setMenu(false); burger.focus(); }
    });
  }

  /* ---------- Formulários de pré-cadastro (somente front-end) ----------
     Há dois na página (#pre-cadastro e #aviso). Cada um mostra o próprio erro e a própria
     confirmação; quando um é enviado, o outro também passa a mostrar a confirmação. */
  var signups = $$("[data-signup]");
  var showDone = function () {
    signups.forEach(function (f) {
      var box = f.closest("[data-signup-scope], .signup") || f.parentElement;
      var okEl = box && box.querySelector("[data-signup-ok]");
      f.hidden = true;
      if (okEl) okEl.hidden = false;
    });
  };
  signups.forEach(function (signup) {
    var err = signup.querySelector("[data-form-error]");
    var box = signup.closest("[data-signup-scope], .signup") || signup.parentElement;
    var ok = box && box.querySelector("[data-signup-ok]");
    signup.addEventListener("submit", function (e) {
      e.preventDefault();
      var nome = signup.elements.nome, email = signup.elements.email, consent = signup.elements.consentimento;
      var msgs = [];
      [nome, email].forEach(function (f) { f.removeAttribute("aria-invalid"); });
      if (!nome.value.trim()) { msgs.push("Informe seu nome."); nome.setAttribute("aria-invalid", "true"); }
      if (!email.value.trim() || !email.checkValidity()) { msgs.push("Informe um e-mail válido."); email.setAttribute("aria-invalid", "true"); }
      if (!consent.checked) msgs.push("Marque o aceite para receber as comunicações.");
      if (msgs.length) {
        err.textContent = msgs.join(" ");
        err.hidden = false;
        var first = signup.querySelector("[aria-invalid=true]") || consent;
        first.focus();
        return;
      }
      err.hidden = true;
      /* TODO: enviar os dados para o serviço de cadastro antes de publicar */
      showDone();
      if (ok) ok.focus();
    });
  });

  /* ---------- Pausar efeitos ---------- */
  var fxBtn = $("[data-fx]");
  if (fxBtn) {
    fxBtn.addEventListener("click", function () {
      paused = !paused;
      writePause(paused);
      applyPause();
      if (paused) {
        reveals.forEach(function (el) { el.classList.add("is-in"); });
        $$("[data-count]").forEach(function (el) { el.textContent = fmt.format(Number(el.getAttribute("data-count"))); });
      }
    });
  }
})();