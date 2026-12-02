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

/* ======================= hero ======================= */
(function () {
  "use strict";
  var J = window.JULIA;
  var fig = J.$("[data-film]");
  if (!fig) return;

  /* Trechos do filme (segundos). Batem com as cenas do roteiro em video-hero/STORYBOARD.json. */
  var FILM_CHAPTERS = [
    {t: 0, label: "O que é um precatório"},
    {t: 3.5, label: "Explorar por estado"},
    {t: 7.5, label: "Escolher a oportunidade"},
    {t: 10.5, label: "As 10 verificações"},
    {t: 14, label: "Definir o aporte"},
    {t: 17.5, label: "Assinar a cessão"},
    {t: 20.5, label: "Acompanhar pelo painel"},
    {t: 24, label: "Receber o pagamento"},
    {t: 28.5, label: "Eu explico. Você decide."}
  ];

  var video = J.$(".film__video", fig);
  var playBtn = J.$("[data-film-play]", fig);
  var userPaused = false;   // a pessoa apertou "Pausar"
  var visible = true;
  var started = false;

  /* Melhor versão que o navegador toca: AV1 10 bits (sem faixas nos degradês) em 1440p nas telas
     grandes, AV1 em 1080p nas demais, e H.264 em 1080p como reserva. Todas a 60 quadros por segundo. */
  /* Celular/tablet em pé recebe o filme vertical (mesma media query do CSS e do <picture>) */
  var portrait = window.matchMedia("(orientation: portrait) and (max-width: 900px)");
  function pickSource() {
    var can = function (t) { return video.canPlayType && video.canPlayType(t) !== ""; };
    var av1 = can('video/mp4; codecs="av01.0.09M.10"');
    if (portrait.matches && video.getAttribute("data-src-v")) {
      return av1 && video.getAttribute("data-src-v-av1") ? video.getAttribute("data-src-v-av1") : video.getAttribute("data-src-v");
    }
    var px = fig.clientWidth * Math.min(window.devicePixelRatio || 1, 2);
    if (av1 && px > 2000 && video.getAttribute("data-src-av1-hd")) return video.getAttribute("data-src-av1-hd");
    if (av1 && video.getAttribute("data-src-av1")) return video.getAttribute("data-src-av1");
    return video.getAttribute("data-src");
  }

  /* Girou o aparelho com o filme tocando: troca de versão no mesmo ponto */
  var onOrient = function () {
    if (!started) return;
    var want = pickSource();
    if (video.getAttribute("src") === want) return;
    var t = video.currentTime || 0;
    video.src = want;
    video.addEventListener("loadedmetadata", function seek() {
      video.removeEventListener("loadedmetadata", seek);
      try { video.currentTime = t; } catch (e) {}
      sync();
    });
  };
  if (portrait.addEventListener) portrait.addEventListener("change", onOrient);

  /* A pílula de "além" só se desenha quando o título aparece (ele fica abaixo do filme) */
  var head = J.$("[data-scene-h1]");
  if (head) J.onceVisible(head, function () { head.classList.add("is-on"); }, 0.3);

  function saveData() {
    var c = navigator.connection;
    return !!(c && c.saveData);
  }
  function autoplayAllowed() {
    return !J.motionOff() && !saveData();
  }

  /* Sem controles na tela: o filme roda em loop contínuo. Só para quando sai da tela
     (economia, imperceptível) ou quando a pessoa usa "Pausar efeitos" no rodapé. */
  function setToggle() {}

  function sync() {
    if (!started) return;
    var shouldPlay = visible && !userPaused && !document.hidden;
    if (shouldPlay && video.paused) video.play().catch(function () {});
    if (!shouldPlay && !video.paused) video.pause();
  }

  function start() {
    if (started) return;
    started = true;
    video.src = pickSource();
    video.hidden = false;
    video.classList.add("is-waiting");
    video.addEventListener("playing", function () {
      video.classList.remove("is-waiting");
      playBtn.hidden = true;
    });
    video.addEventListener("error", fail);
    var p = video.play();
    if (p && p.catch) p.catch(function () {
      // autoplay recusado pelo navegador: volta ao pôster com o botão
      if (!video.error) { started = false; video.hidden = true; playBtn.hidden = false; }
    });
  }

  function fail() {
    started = false;
    video.hidden = true;
    video.removeAttribute("src");
    playBtn.hidden = true;
  }

  playBtn.addEventListener("click", function () {
    userPaused = false;
    setToggle(false);
    start();
    sync();
  });

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].intersectionRatio >= 0.25;
      sync();
    }, {threshold: [0, 0.25, 0.5]}).observe(fig);
  }
  document.addEventListener("visibilitychange", sync);

  /* "Pausar efeitos" do rodapé também pausa o filme */
  document.addEventListener("julia:fx", function () {
    if (J.motionOff()) {
      if (started) { userPaused = true; sync(); }
    } else if (started) { userPaused = false; sync(); }
  });

  /* O vídeo só começa a carregar depois que a página terminou de carregar */
  function boot() {
    if (autoplayAllowed()) start();
    else playBtn.hidden = false;
  }
  if (document.readyState === "complete") boot();
  else window.addEventListener("load", boot);
})();


/* ======================= carteira ======================= */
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


/* ======================= produto ======================= */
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


/* ======================= contrato ======================= */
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


/* ======================= fecho ======================= */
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
