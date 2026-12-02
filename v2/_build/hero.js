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
