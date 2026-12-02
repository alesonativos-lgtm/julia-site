// Enquadramento da versão vertical (1080×1920). Cada cena do filme horizontal é desenhada duas vezes:
//   top    = coluna de texto (x < split), em cima
//   bottom = interface do app (x > split), embaixo
// Cada metade é uma "câmera" própria: quadro vertical = p·s + (tx, ty), p em px do quadro 1920×1080.
// As duas metades se encontram numa costura horizontal (ysep, px do quadro vertical) com pluma fe; como
// o fundo de cada metade é a MESMA aurora vertical, a costura não aparece.
// Os valores ficam parados durante a cena e mudam com ease.inOut só nas janelas de transição (TRANS), que
// caem sobre as saídas/entradas que as cenas já fazem: assim os elementos que atravessam um corte (o "Você"
// fixo, o pôster que vira cabeçalho, o cartão que vira contrato…) continuam batendo quadro a quadro.
import {ease, clamp01, progress} from '../lib/motion';
import {ufCorner} from '../scenes/s129';

const lerp = (a, b, t) => a + (b - a) * t;

// Texto: margem esquerda 72 px (x=120 do quadro → 72); y 300 → 190.
const TOP = {s: 1, tx: -48, ty: -110};
// As câmeras de s3, s4 e s5 empurram o texto para a esquerda; tx compensa para ele não encostar na borda.
const SCN = {
  // s1 não tem interface: o texto vai inteiro para a metade "de baixo" (split = −∞), centrado no quadro.
  // Assim a caixa menta de "Justiça" que voa até a parede de pôsteres (s1 f96 → s2 f12) fica na MESMA
  // metade do começo ao fim, e é só a câmera dessa metade que viaja até o enquadramento da parede.
  s1: {
    top: TOP, // vazia em s1 (já no lugar de s2)
    bot: {s: 0.8, tx: -4, ty: 860 - 530 * 0.8},
    split: -1e4, zone: [-3e4, -2e4], ysep: 0, fe: 26, botEnd: [1080, 80],
  },
  s2: {
    top: TOP,
    // parede inteira (as 3 fileiras completas, só sangra à direita): x 905 → 60; a parede vai de y ≈ −162
    // (topo da coluna da direita) a ≈ 1190 no quadro horizontal → 662..1771, entre a nota e a legenda de baixo
    bot: {s: 0.82, tx: 60 - 905 * 0.82, ty: 662 + 162 * 0.82},
    split: 880, zone: [830, 940], ysep: 640, fe: 20, botEnd: [1235, 40],
  },
  s3: {
    top: {...TOP, tx: -24},
    bot: {s: 1.15, tx: 540 - 1380 * 1.15, ty: 690 - 90 * 1.15}, // cartão 760×900 → 874×1035
    split: 850, zone: [700, 990], ysep: 630, fe: 40, botEnd: [1080, 30],
  },
  s4: {
    top: {s: 1, tx: -20, ty: -60}, // "10 verificações jurídicas." + linha de risco: y 200..940 → 140..880
    bot: {s: 1.1, tx: 540 - 1400 * 1.1, ty: 935 - 170 * 1.1}, // anel + selo: y 170..870 → 935..1705
    split: 960, zone: [820, 1110], ysep: 902, fe: 16, botEnd: [1080, 30],
  },
  s5: {
    top: {s: 1, tx: -10, ty: -60}, // mesma altura de s4 (o empurrão é na horizontal); sobe na saída de s5
    bot: {s: 1.15, tx: 540 - 1400 * 1.15, ty: 740 - 130 * 1.15}, // folha 720×820 → 828×943
    split: 930, zone: [820, 1030], ysep: 672, fe: 34, botEnd: [1080, 30],
  },
  s6: {
    top: TOP,
    bot: {s: 1.15, tx: 540 - 1400 * 1.15, ty: 700 - 130 * 1.15}, // contrato 660×840 (mesma câmera de s5)
    split: 900, zone: [700, 1060], ysep: 630, fe: 40, botEnd: [1080, 30],
  },
  s7: {
    top: TOP,
    bot: {s: 1.04, tx: 540 - 1400 * 1.04, ty: 690 - 100 * 1.04}, // painel 920×920
    split: 905, zone: [870, 945], ysep: 630, fe: 40, botEnd: [1080, 30],
  },
  s8: {
    top: TOP,
    bot: {s: 1, tx: 540 - 1392, ty: 650 - 24}, // pílula dourada (936 px) inteira: x 72..1008, y 650
    split: 925, zone: [890, 975], ysep: 608, fe: 30, botEnd: [1080, 30],
  },
};
SCN.s9 = SCN.s8;

// Janelas de transição [g0, g1] (quadro global, base 30 fps) entre a cena a e a cena b.
const TRANS = [
  {g0: 94, g1: 122, a: 's1', b: 's2'}, // a câmera de baixo leva a caixa até a parede (ver layoutAt)
  {g0: 209, g1: 239, a: 's2', b: 's3'},
  {g0: 315, g1: 341, a: 's3', b: 's4'}, // máscara circular para o claro
  {g0: 420, g1: 442, a: 's4', b: 's5'}, // empurrão
  {g0: 514, g1: 540, a: 's5', b: 's6'},
  {g0: 604, g1: 632, a: 's6', b: 's7'},
  {g0: 712, g1: 736, a: 's7', b: 's8'},
];
const STARTS = [['s1', 0], ['s2', 105], ['s3', 225], ['s4', 315], ['s5', 420], ['s6', 525], ['s7', 615], ['s8', 720], ['s9', 855]];
const sceneAt = (G) => {
  let id = 's1';
  for (const [k, g] of STARTS) if (G >= g) id = k;
  return id;
};

const mixT = (A, B, t) => ({s: lerp(A.s, B.s, t), tx: lerp(A.tx, B.tx, t), ty: lerp(A.ty, B.ty, t)});
const mixArr = (A, B, t) => A.map((v, i) => lerp(v, B[i], t));
const mixScene = (A, B, t) => ({
  top: mixT(A.top, B.top, t),
  bot: mixT(A.bot, B.bot, t),
  split: lerp(A.split, B.split, t),
  zone: mixArr(A.zone, B.zone, t),
  ysep: lerp(A.ysep, B.ysep, t),
  fe: lerp(A.fe, B.fe, t),
  botEnd: mixArr(A.botEnd, B.botEnd, t),
});

export const layoutAt = (G) => {
  let L = null;
  for (const w of TRANS) {
    if (G >= w.g0 && G <= w.g1) L = mixScene(SCN[w.a], SCN[w.b], ease.inOut(clamp01((G - w.g0) / (w.g1 - w.g0))));
  }
  if (!L) L = mixScene(SCN[sceneAt(G)], SCN[sceneAt(G)], 0);
  // s1 → s2: a divisa texto | interface e a costura só abrem atrás da caixa que voa (ela nunca troca de
  // metade): split fica à esquerda da borda esquerda dela e ysep acima da borda de cima.
  if (G >= 105 && G <= 122) {
    const c = [ufCorner(G, -1, -1), ufCorner(G, -1, 1), ufCorner(G, 1, -1)];
    const left = Math.min(c[0].x, c[1].x);
    const topY = Math.min(c[0].y, c[2].y) * L.bot.s + L.bot.ty;
    L.split = Math.min(SCN.s2.split, left - 40);
    L.zone = [L.split - 50, L.split + 60]; // = zona de s2 quando split chega a 880; a faísca (no canto da caixa) fica embaixo
    L.ysep = Math.min(SCN.s2.ysep, topY - 50);
    L.fe = SCN.s2.fe;
  }
  // Faixas de x (px do quadro horizontal) que vão para a metade de cima; o resto vai para a de baixo.
  L.topX = [[-1e4, L.split]];
  // s4 → s5: s5 entra empurrando s4 para a esquerda (s5 em x + 1920·(1−p), s4 em x − 672·p). Cada cena
  // tem a própria divisa texto | interface, então a divisa anda junto com cada uma delas.
  if (G >= 420 && G < 443) {
    const p = progress(G - 420, 0, 22, ease.inOut);
    const E = 1920 * (1 - p); // borda esquerda de s5
    L.topX = [[-1e4, Math.min(965 - 672 * p, E)], [E, E + 925, 0]]; // borda do empurrão: sem pluma
  }
  return L;
};

export const apply = (T, p) => ({x: p.x * T.s + T.tx, y: p.y * T.s + T.ty});

// Ponto da tela horizontal → quadro vertical, para a faísca: na coluna de texto usa a câmera de cima, na
// interface a de baixo, e na faixa entre as duas (zone) mistura as duas — a faísca desce de verdade do
// texto até o app, em vez de sumir de uma metade e reaparecer na outra.
const smooth = (t) => t * t * (3 - 2 * t);
export const vmap = (L, p) => {
  const w = smooth(clamp01((p.x - L.zone[0]) / (L.zone[1] - L.zone[0])));
  const a = apply(L.top, p);
  const b = apply(L.bot, p);
  return {x: lerp(a.x, b.x, w), y: lerp(a.y, b.y, w), k: lerp(L.top.s, L.bot.s, w)};
};

// Faixa em que a passada de fundo é dividida em duas (só nas transições com recorte/empurrão: s3→s4→s5).
export const BG_SPLIT = [315, 443];
