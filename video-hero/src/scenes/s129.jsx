// Peças compartilhadas por s1 (abertura), s2 (coleção) e s9 (assinatura).
// Tudo que atravessa um corte (faísca, caixa menta → pôster, fundo) é função de um relógio global G
// (quadro do filme: s1 = 0..104, s2 = 105..224), para as emendas coincidirem quadro a quadro.
import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {brand} from '../brand';
import {ease, progress, clamp01} from '../lib/motion';
import {Aurora} from '../lib/Kit';
import {TOWERS, SPARK_REST} from '../data';
import {useVSpark} from '../vertical/ctx';

export const D = brand.fonts.display;
export const M = brand.fonts.mono;
export const lerp = (a, b, t) => a + (b - a) * t;
const rad = (d) => (d * Math.PI) / 180;

/* ───────────── fundo ───────────── */
// Aurora preset "a". Em repouso (RINGS_REST) é o mesmo fundo parado de s3 (s345.jsx), do quadro 0 e do
// quadro 959: o loop e a emenda s2→s3 não pulam. s1+s2 respiram (sobe e volta a zero até o fim de s2);
// s9 parte da deriva da trilha s6–s8 (shared678.jsx, T = 435 no quadro 0 de s9) e assenta no repouso.
const RINGS_A = [
  {x: 1540, y: 1180, r: 640, w: 150, color: '53, 192, 139', a: 0.5, dx: -0.5, dy: -0.35, dr: 0.25},
  {x: 240, y: -80, r: 520, w: 130, color: '127, 224, 186', a: 0.22, dx: 0.3, dy: 0.2, dr: 0.15},
];
const ringsWithOffset = (k) => RINGS_A.map((r) => ({x: r.x + r.dx * k, y: r.y + r.dy * k, r: r.r + r.dr * k, w: r.w, color: r.color, a: r.a}));
export const RINGS_REST = ringsWithOffset(0);
// s1+s2 (G = 0..224): deriva em seno que começa e termina em repouso.
export const ringsOpen = (G) => ringsWithOffset(-44 * Math.sin((Math.PI * clamp01(G / 224))));
// s9 (f = 0..104): da deriva da trilha (T = 435 + f) até o repouso, em ease.inOut (velocidade zero no fim).
export const S9_TRACK_T0 = 435;
export const ringsClose = (f) => {
  const k = ease.inOut(clamp01(f / 104));
  return ringsWithOffset((S9_TRACK_T0 + f) * (1 - k));
};
export const Backdrop = ({rings, children}) => <Aurora rings={rings}>{children}</Aurora>;

/* ───────────── câmera (mesma conta do <Camera> do kit: escala em torno do centro) ───────────── */
export const camScale = (f, f1, s1) =>
  interpolate(f, [0, f1], [1, s1], {easing: ease.soft, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
export const camS1 = (f) => camScale(f, 104, 1.04);
export const camS2 = (f) => camScale(f, 119, 1.05);
export const cam = (s, p) => ({x: 960 + (p.x - 960) * s, y: 540 + (p.y - 540) * s});
export const uncam = (s, p) => ({x: 960 + (p.x - 960) / s, y: 540 + (p.y - 540) / s});

/* ───────────── tipografia ───────────── */
// Linha posicionada pela linha de base (mesma convenção de s345.jsx: line-height 1.06, base a 0.871em).
export const BASE = 0.871;
export const Line = ({x = 120, baseline, size, weight = 300, children, style}) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: baseline - BASE * size,
      fontFamily: D,
      fontSize: size,
      fontWeight: weight,
      lineHeight: 1.06,
      letterSpacing: '-0.035em',
      color: brand.txt,
      whiteSpace: 'nowrap',
      display: 'flex',
      columnGap: '0.26em',
      ...style,
    }}
  >
    {children}
  </div>
);

// Palavra revelada por máscara (sobe de baixo) e retirada por máscara (sai por cima). f explícito.
export const MaskWord = ({f, inAt = 0, inDur = 22, outAt = 1e9, outDur = 10, children, style}) => {
  const pin = progress(f, inAt, inDur, ease.out);
  const pout = progress(f, outAt, outDur, ease.in);
  return (
    <span
      style={{
        display: 'inline-block',
        overflow: 'hidden',
        verticalAlign: 'top',
        paddingTop: '0.08em',
        marginTop: '-0.08em',
        paddingBottom: '0.24em',
        marginBottom: '-0.24em',
        ...style,
      }}
    >
      <span style={{display: 'inline-block', transform: `translateY(${(1 - pin) * 130 - pout * 135}%)`, willChange: 'transform'}}>{children}</span>
    </span>
  );
};

// Palavra forte na caixa menta (mesma geometria da Phrase do kit: caixa de 0.1em a 1.02em da linha,
// padding lateral .16em, raio .12em). q 0→1 abre a caixa da esquerda para a direita e a palavra escurece
// exatamente onde a caixa passou. wordOut 0→1 retira só a palavra (sai pela borda de cima da caixa).
// hideBox: some com a caixa (quando um elemento voador assume o lugar dela).
export const BoxWord = ({word, q = 1, wordOut = 0, hideBox = false, tail = null}) => {
  const ty = `translateY(${-wordOut * 1.25}em)`;
  return (
    <span style={{display: 'inline-flex'}}>
      <span style={{position: 'relative', display: 'inline-block', fontWeight: 700, padding: '0 0.16em', margin: '0 -0.04em'}}>
        {/* palavra clara, só à direita da borda da caixa */}
        <span style={{display: 'inline-block', color: brand.txt, clipPath: q >= 1 ? 'inset(0 0 0 100%)' : `inset(-0.3em 0 -0.4em calc(${q} * (100% + 0.32em) - 0.16em))`}}>{word}</span>
        {/* caixa + palavra escura, só à esquerda da borda */}
        <span style={{position: 'absolute', inset: '-0.3em 0 -0.4em 0', clipPath: `inset(0 ${(1 - q) * 100}% 0 0)`}}>
          {!hideBox && (
            <span style={{position: 'absolute', left: 0, right: 0, top: '0.4em', bottom: '0.44em', background: brand.mint, borderRadius: '0.12em'}} />
          )}
          <span style={{position: 'absolute', left: 0, right: 0, top: '0.4em', bottom: 0, overflow: 'hidden'}}>
            <span style={{position: 'absolute', left: '0.16em', top: '-0.1em', color: brand.ink, transform: ty}}>{word}</span>
          </span>
        </span>
      </span>
      {tail && <span>{tail}</span>}
    </span>
  );
};

// Rótulo mono (IBM Plex Mono 500, 28 px, caixa alta, menta 75%), entra e sai por máscara.
export const MonoTag = ({f, children, x = 120, y = 300, inAt = 2, inDur = 18, outAt = 1e9, outDur = 10, color = 'rgba(127,224,186,0.75)', style}) => {
  const pin = progress(f, inAt, inDur, ease.out);
  const pout = progress(f, outAt, outDur, ease.in);
  return (
    <div style={{position: 'absolute', left: x, top: y, overflow: 'hidden', paddingBottom: 4, ...style}}>
      <div
        style={{
          fontFamily: M,
          fontWeight: 500,
          fontSize: 28,
          lineHeight: 1.2,
          letterSpacing: '0.16em',
          textTransform: 'uppercase',
          whiteSpace: 'nowrap',
          color,
          transform: `translateY(${(1 - pin) * 115 - pout * 120}%)`,
        }}
      >
        {children}
      </div>
    </div>
  );
};

/* ───────────── faísca no relógio global ───────────── */
// A rotação da faísca do kit é f·2,2°. Para ela não "virar" nos cortes, cada cena a desenha num relógio
// deslocado: s9 usa o relógio da trilha s6–s8 (T = 435 + f); s1 continua s9 (quadro 0 de s1 = quadro 104
// de s9) e s2 continua s1.
export const SPARK_CLOCK = {s9: S9_TRACK_T0, s1: S9_TRACK_T0 + 104, s2: S9_TRACK_T0 + 104 + 105};
// s3 começa com a faísca a 0° (SparkX sem deslocamento): em s2 o giro ganha 14,27 quadros durante a curva
// sobre a parede (f42–62), e no último quadro de s2 a rotação é 777,27 × 2,2 = 1710° ≡ 0° (estrela de 4 pontas).
export const S2_SPIN = (f) => (777.2727 - 119 - SPARK_CLOCK.s2) * ease.inOut(clamp01((f - 42) / 20));
// path(f) → {x, y, s} em px do quadro (fora da câmera). Gera um key por quadro.
export const keysFrom = (path, f0, f1, off) => {
  const keys = [];
  for (let f = f0; f <= f1; f++) {
    const p = path(f);
    keys.push({f: f + off, x: p.x, y: p.y, s: p.s ?? 1});
  }
  return keys;
};
// Mesma faísca do kit (mesmo desenho, rastro e onda de clique), mas com a rotação num relógio próprio:
// rot = (f + off + spin(f))·2,2°. spin acelera o giro de leve durante um movimento rápido para a rotação
// também casar com a cena seguinte (s2 → s3, que começa com a faísca a 0°).
const STAR = 'M12 0c.9 7.2 4.8 11.1 12 12-7.2.9-11.1 4.8-12 12-.9-7.2-4.8-11.1-12-12 7.2-.9 11.1-4.8 12-12z';
export const ClockSpark = ({path, off = 0, spin = () => 0, clicks = [], size: size0 = 40, color = brand.mint}) => {
  const f = useCurrentFrame();
  const vs = useVSpark(); // versão vertical: reposiciona a faísca no quadro 9:16 (null no filme horizontal)
  if (vs && vs.hide) return null;
  const at = vs ? (t) => {
    const p = path(t);
    return {...p, ...vs.place(p)};
  } : (t) => path(t);
  const here = at(f);
  const size = size0 * (here.k ?? 1);
  const click = clicks.reduce((m, c) => (f >= c && f < c + 8 ? Math.max(m, 1 - (f - c) / 8) : m), 0);
  const sc = (here.s ?? 1) * (1 - click * 0.28);
  const trail = [2, 4, 6, 8].map((d) => ({...at(f - d), d}));
  return (
    <AbsoluteFill style={{pointerEvents: 'none', ...(vs ? {visibility: 'visible'} : {})}}>
      {trail.map((t) => (
        <div
          key={t.d}
          style={{
            position: 'absolute',
            left: t.x - 5,
            top: t.y - 5,
            width: 10,
            height: 10,
            borderRadius: '50%',
            background: color,
            opacity: (0.42 - t.d * 0.045) * Math.min(1, Math.hypot(t.x - here.x, t.y - here.y) / 14),
            transform: `scale(${1 - t.d * 0.08})`,
          }}
        />
      ))}
      {clicks.map((c) => {
        if (f < c || f > c + 18) return null;
        const p = progress(f, c, 18, ease.out);
        const o = at(c);
        return (
          <div
            key={c}
            style={{
              position: 'absolute',
              left: o.x - 46,
              top: o.y - 46,
              width: 92,
              height: 92,
              borderRadius: '50%',
              border: `2.5px solid ${color}`,
              opacity: 1 - p,
              transform: `scale(${0.3 + p * 1.1})`,
            }}
          />
        );
      })}
      <svg
        viewBox="0 0 24 24"
        style={{
          position: 'absolute',
          left: here.x - size / 2,
          top: here.y - size / 2,
          width: size,
          height: size,
          transform: `scale(${sc}) rotate(${(f + off + spin(f)) * 2.2}deg)`,
          filter: `drop-shadow(0 0 ${size * 0.35}px ${color}) drop-shadow(0 0 ${size * 0.9}px rgba(127,224,186,0.55))`,
          overflow: 'visible',
        }}
      >
        <path d={STAR} fill="#F4FFF9" />
      </svg>
    </AbsoluteFill>
  );
};
// Trecho do caminho: de A a B entre g0 e g1 com ease.inOut e arco perpendicular (como o sparkAt do kit).
export const seg = (g, g0, g1, A, B, arc = 0, easing = ease.inOut) => {
  const t = easing(clamp01((g - g0) / Math.max(1e-6, g1 - g0)));
  const dx = B.x - A.x;
  const dy = B.y - A.y;
  const len = Math.hypot(dx, dy) || 1;
  const a = Math.sin(Math.PI * t) * arc;
  return {x: A.x + dx * t + (-dy / len) * a, y: A.y + dy * t + (dx / len) * a};
};
export const breathe = (g, g0) => 1.04 - 0.04 * Math.cos((2 * Math.PI * (g - g0)) / 45);

/* ───────────── parede de pôsteres (s2) e o pôster da União Federal que voa ───────────── */
export const WALL = {cx: 1570, cy: 540, persp: 1800, rx: 8, ry: -20, rz: -4};
export const PW = 300;
export const PH = 400;
export const GAP = 24;
export const slotXY = (row, col) => ({x: -798 + col * (PW + GAP) + PW / 2, y: -624 + row * (PH + GAP) + PH / 2});
export const driftS2 = (f) => -50 * clamp01(f / 119);

// Projeta um ponto (x, y, z) dado no plano de um elemento com pose {rx, ry, rz} cujo centro está em (cx, cy),
// dentro de um contêiner com perspective WALL.persp e perspective-origin (WALL.cx, WALL.cy). Mesma conta do CSS.
export const project = (pose, x, y, z = 0) => {
  let px = x;
  let py = y;
  let pz = z;
  let c = Math.cos(rad(pose.rz || 0));
  let s = Math.sin(rad(pose.rz || 0));
  [px, py] = [px * c - py * s, px * s + py * c];
  c = Math.cos(rad(pose.ry || 0));
  s = Math.sin(rad(pose.ry || 0));
  [px, pz] = [px * c + pz * s, -px * s + pz * c];
  c = Math.cos(rad(pose.rx || 0));
  s = Math.sin(rad(pose.rx || 0));
  [py, pz] = [py * c - pz * s, py * s + pz * c];
  const k = WALL.persp / (WALL.persp - pz);
  return {x: WALL.cx + px * k, y: WALL.cy + py * k, k};
};
// Ponto de um pôster da parede (coordenadas locais do pôster, a partir do centro) → quadro, antes da câmera.
export const wallPt = (f, row, col, lx = 0, ly = 0, z = 0) => {
  const sl = slotXY(row, col);
  const p = project(WALL, sl.x + lx, sl.y + ly, z);
  return {x: p.x + driftS2(f), y: p.y};
};

// Retângulo da caixa de "Justiça" em s1 (px do conteúdo, antes da câmera). Medido do layout de S1.
export const BOX_J = {x: 234.1, y: 415.6, w: 496.3, h: 125.1};
// Parte visível da caixa: a máscara da palavra corta as margens de -0.04em de cada lado (igual à Phrase do kit).
export const BOX_JV = {x: BOX_J.x + 5.44, y: BOX_J.y, w: BOX_J.w - 10.88, h: BOX_J.h};
// Cabeçalho do cartão de oportunidade de s3 (tela, câmera 1,00 no quadro 0 de s3).
export const HEADER = {x: 1000, y: 90, w: 760, h: 270, r: 32};
export const SLOT_UF = slotXY(1, 1);

// Estado do pôster da União Federal no relógio global G (s1: G = f; s2: G = 105 + f).
//   ws: escala do invólucro (acompanha a câmera de s2) · dx: deriva da parede · t: translação no plano
//   pose: rotações · w/h: tamanho · s: escala · rt/rb: raios de cima/baixo · img: revelação da imagem
//   ring: contorno menta 0→1 · shadow: sombra 0→1
export const FL0 = 96; // s1 f96: a caixa começa a voar
export const FL1 = 117; // s2 f12: pousa no lugar da União Federal
export const CLICK2 = 66; // s2: clique no pôster
export const EXIT2 = 104; // s2: começa a virar o cabeçalho do cartão
export const ufState = (G) => {
  const f2 = G - 105;
  const ws = f2 < 0 ? 1 : camS2(f2);
  const dx = f2 < 0 ? 0 : driftS2(f2);
  const sc1 = camS1(FL0);
  const startC = cam(sc1, {x: BOX_JV.x + BOX_JV.w / 2, y: BOX_JV.y + BOX_JV.h / 2}); // centro na tela
  if (G < FL1) {
    const T = ease.inOut(clamp01((G - FL0) / (FL1 - FL0)));
    const Ts = ease.inOut(clamp01((G - FL0) / 13));
    const c0 = uncam(ws, startC); // a mesma posição na tela, nas coordenadas do invólucro
    const t0 = {x: c0.x - WALL.cx - dx, y: c0.y - WALL.cy};
    return {
      ws,
      dx,
      t: {x: lerp(t0.x, SLOT_UF.x, T), y: lerp(t0.y, SLOT_UF.y, T) - 110 * Math.sin(Math.PI * T), z: 160 * Math.sin(Math.PI * T)},
      pose: {rx: WALL.rx * T, ry: WALL.ry * T, rz: WALL.rz * T},
      w: lerp((BOX_JV.w * sc1) / ws, PW, Ts),
      h: lerp((BOX_JV.h * sc1) / ws, PH, Ts),
      s: 1,
      rt: lerp((0.12 * 136 * sc1) / ws, 28, Ts),
      rb: lerp((0.12 * 136 * sc1) / ws, 28, Ts),
      img: progress(f2, 0, 13, ease.out),
      ring: 0,
      shadow: T,
    };
  }
  const click = progress(f2, CLICK2, 12, ease.out);
  const slot = {
    ws,
    dx,
    t: {x: SLOT_UF.x, y: SLOT_UF.y, z: 0},
    pose: {rx: WALL.rx, ry: WALL.ry, rz: WALL.rz},
    w: PW,
    h: PH,
    s: 1 + 0.1 * click,
    rt: 28,
    rb: 28,
    img: 1,
    ring: click,
    shadow: 1,
  };
  if (f2 < EXIT2) return slot;
  // vira o cabeçalho 760x270 do cartão de s3, de frente, em coordenadas de tela
  const T2 = ease.inOut(clamp01((f2 - EXIT2) / (119 - EXIT2)));
  const ws2 = lerp(ws, 1, T2);
  const end = {x: HEADER.x + HEADER.w / 2 - WALL.cx - dx, y: HEADER.y + HEADER.h / 2 - WALL.cy};
  return {
    ws: ws2,
    dx,
    t: {x: lerp(slot.t.x, end.x, T2), y: lerp(slot.t.y, end.y, T2), z: 120 * Math.sin(Math.PI * T2)},
    pose: {rx: lerp(WALL.rx, 0, T2), ry: lerp(WALL.ry, 0, T2), rz: lerp(WALL.rz, 0, T2)},
    w: lerp(PW, HEADER.w, T2),
    h: lerp(PH, HEADER.h, T2),
    s: lerp(slot.s, 1, T2),
    rt: lerp(28, HEADER.r, T2),
    rb: lerp(28, HEADER.r, T2), // s3 recorta o cartão com inset(... round 32px): os 4 cantos ficam redondos
    img: 1,
    ring: 1 - T2,
    shadow: 1 - T2,
  };
};
// Ponto local do pôster voador (a partir do centro, px do elemento) → tela.
export const ufPt = (G, lx, ly) => {
  const u = ufState(G);
  const p = project(u.pose, u.t.x + lx * u.s, u.t.y + ly * u.s, u.t.z);
  return cam(u.ws, {x: p.x + u.dx, y: p.y});
};

export const FlyingPoster = ({G}) => {
  if (G < FL0) return null;
  const u = ufState(G);
  const ringLen = u.ring;
  return (
    <AbsoluteFill style={{transformOrigin: '960px 540px', transform: `scale(${u.ws})`, pointerEvents: 'none'}}>
      <AbsoluteFill style={{transform: `translateX(${u.dx}px)`, perspective: WALL.persp, perspectiveOrigin: `${WALL.cx}px ${WALL.cy}px`}}>
        <div
          style={{
            position: 'absolute',
            left: WALL.cx - u.w / 2,
            top: WALL.cy - u.h / 2,
            width: u.w,
            height: u.h,
            transform: `rotateX(${u.pose.rx}deg) rotateY(${u.pose.ry}deg) rotateZ(${u.pose.rz}deg) translate3d(${u.t.x}px, ${u.t.y}px, ${u.t.z}px) scale(${u.s})`,
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: `${u.rt}px ${u.rt}px ${u.rb}px ${u.rb}px`,
              overflow: 'hidden',
              background: brand.mint,
              boxShadow: `0 50px 90px -40px rgba(0,0,0,${0.75 * u.shadow})`,
            }}
          >
            {u.img > 0 && (
              <Img
                src={staticFile('posters/uniao-federal.jpg')}
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: TOWERS.objectPosition,
                  display: 'block',
                  clipPath: `inset(${(1 - u.img) * 100}% 0 0 0)`,
                }}
              />
            )}
          </div>
          {ringLen > 0.001 && (
            <svg style={{position: 'absolute', left: -7, top: -7, width: u.w + 14, height: u.h + 14, overflow: 'visible'}}>
              <rect
                x={1.5}
                y={1.5}
                width={u.w + 11}
                height={u.h + 11}
                rx={u.rt + 6}
                fill="none"
                stroke={brand.mint}
                strokeWidth={3}
                pathLength={1}
                strokeDasharray={`${Math.min(1, ringLen)} 1`}
                opacity={Math.min(1, ringLen * 1.5)}
              />
            </svg>
          )}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ───────────── caminhos da faísca de s1 e s2 (px da tela) ───────────── */
// s1: pontos no conteúdo (antes da câmera)
export const S1P = {
  jL: {x: BOX_J.x, y: BOX_J.y + BOX_J.h / 2}, // borda esquerda de "Justiça"
  jR: {x: BOX_J.x + BOX_J.w, y: BOX_J.y + BOX_J.h / 2},
  jTR: {x: BOX_JV.x + BOX_JV.w, y: BOX_JV.y}, // canto de cima à direita da caixa
  stop: {x: 1092, y: 676}, // ponto final depois de "pagar"
};
export const S1_BOX = {q0: 22, q1: 38};
export const s1BoxQ = (f) => ease.inOut(clamp01((f - S1_BOX.q0) / (S1_BOX.q1 - S1_BOX.q0)));
export const ufCorner = (G, sx, sy) => {
  const u = ufState(G);
  return ufPt(G, (sx * u.w) / 2, (sy * u.h) / 2);
};
export const pathS1 = (f) => {
  const c = (p) => cam(camS1(f), p);
  if (f <= 4) return {...SPARK_REST, s: 0.8 + 0.2 * progress(f, 1, 5, ease.out)};
  if (f <= 20) return {...seg(f, 4, 20, SPARK_REST, c(S1P.jL), 190), s: 1};
  if (f <= S1_BOX.q0) return {...c(S1P.jL), s: 1};
  if (f <= S1_BOX.q1 + 2) {
    const q = s1BoxQ(f);
    return {...c({x: lerp(S1P.jL.x, S1P.jR.x, q), y: S1P.jL.y}), s: 1};
  }
  if (f <= 54) return {...seg(f, 40, 54, c(S1P.jR), c(S1P.stop), -130), s: 1};
  if (f <= 88) return {...c(S1P.stop), s: breathe(f, 54)};
  if (f <= FL0) return {...seg(f, 88, FL0, c(S1P.stop), cam(camS1(FL0), S1P.jTR), 70), s: breathe(88, 54)};
  return {...ufCorner(f, 1, -1), s: 1};
};

// s2: o texto fica fora da câmera (para "Você" ficar fixo em x=120 até s3); a parede está dentro.
export const S2P = {
  deveL: {x: 465.9, y: 580.6},
  deveR: {x: 793.7, y: 580.6},
};
export const S2_BOX = {q0: 24, q1: 40};
export const s2BoxQ = (f) => ease.inOut(clamp01((f - S2_BOX.q0) / (S2_BOX.q1 - S2_BOX.q0)));
export const S2_CURVE = {f0: 42, f1: 62};
// Catmull-Rom pelos pontos [texto → Rio de Janeiro → Pernambuco → União Federal]
const crom = (p0, p1, p2, p3, t) => {
  const t2 = t * t;
  const t3 = t2 * t;
  const k = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
  return {x: k(p0.x, p1.x, p2.x, p3.x), y: k(p0.y, p1.y, p2.y, p3.y)};
};
const curveU = (f) => 3 * ease.inOut(clamp01((f - S2_CURVE.f0) / (S2_CURVE.f1 - S2_CURVE.f0)));
// quadros em que a faísca passa por cima do RJ (u = 1) e de PE (u = 2): é quando eles se levantam
const crossAt = (u0) => {
  for (let f = S2_CURVE.f0; f <= S2_CURVE.f1; f += 0.25) if (curveU(f) >= u0) return f;
  return S2_CURVE.f1;
};
export const GRAZE = {rj: crossAt(1), pe: crossAt(2)};
export const S2_CLICK_AT = {lx: 0, ly: 26}; // ponto do clique no pôster (um pouco abaixo do centro)
export const pathS2 = (f) => {
  if (f < 0) return pathS1(f + 105);
  const G = 105 + f;
  const cs = camS2(f);
  const wall = (row, col, lx = 0, ly = 0) => cam(cs, wallPt(f, row, col, lx, ly));
  const ufClick = () => ufPt(G, S2_CLICK_AT.lx, S2_CLICK_AT.ly);
  if (f <= 12) return {...ufCorner(G, 1, -1), s: 1};
  if (f <= 14) return {...ufCorner(FL1, 1, -1), s: 1};
  if (f <= S2_BOX.q0) return {...seg(f, 14, S2_BOX.q0, ufCorner(FL1, 1, -1), S2P.deveL, 120), s: 1};
  if (f <= S2_CURVE.f0) {
    const q = s2BoxQ(f);
    return {x: lerp(S2P.deveL.x, S2P.deveR.x, q), y: S2P.deveL.y, s: 1};
  }
  if (f <= S2_CURVE.f1) {
    const pts = [S2P.deveR, wall(0, 1, 0, 40), wall(1, 2, 0, -10), ufClick()];
    const u = curveU(f);
    const i = Math.min(2, Math.floor(u));
    const P = (j) => pts[Math.max(0, Math.min(3, j))];
    return {...crom(P(i - 1), P(i), P(i + 1), P(i + 2), u - i), s: 1};
  }
  // depois do clique, descansa no pôster; na saída monta no canto de cima à esquerda (12 px para dentro),
  // que termina em (1012, 102): o primeiro key da faísca de s3.
  const corner = () => {
    const u = ufState(G);
    return ufPt(G, -u.w / 2 + 12, -u.h / 2 + 12);
  };
  if (f <= 100) return {...ufClick(), s: f < CLICK2 ? 1 : breathe(f, CLICK2)};
  if (f <= 107) return {...seg(f, 100, 107, ufClick(), corner(), -50), s: breathe(100, CLICK2)};
  return {...corner(), s: 1};
};
