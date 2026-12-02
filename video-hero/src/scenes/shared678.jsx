// Peças compartilhadas por s6 (assina), s7 (acompanha) e s8 (recebe).
// As três cenas são um plano contínuo: o contrato vira o cartão de posição, o painel vira fundo da conta.
// Para as emendas coincidirem, tudo que atravessa um corte (faísca, câmera, cartão, fundo) é função de um
// RELÓGIO DE TRILHA T = frame local + OFF[cena]. T continua a contagem local de s5 (s5 tem 105 quadros),
// então a rotação da faísca e a deriva da aurora seguem sem salto vindo de s5.
import React from 'react';
import {AbsoluteFill, Easing, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {getLength, getPointAtLength} from '@remotion/paths';
import {brand} from '../brand';
import {ease, progress, tween, clamp01, settle} from '../lib/motion';
import {Aurora, Spark, Icon, brl} from '../lib/Kit';
import {DATA} from '../data';

export const D = brand.fonts.display;
export const M = brand.fonts.mono;
export const OFF = {s6: 105, s7: 195, s8: 300};
const lerp = (a, b, t) => a + (b - a) * t;
const rad = (d) => (d * Math.PI) / 180;
// curva da caneta: arranca e pousa sem parar no meio
const PEN = Easing.bezier(0.42, 0.08, 0.58, 0.92);
const pen = (t) => PEN(clamp01(t));

/* ───────────── fundo: aurora preset 'a' com deriva contínua desde s5 ───────────── */
const RINGS_A = [
  {x: 1540, y: 1180, r: 640, w: 150, color: '53, 192, 139', a: 0.5, dx: -0.5, dy: -0.35, dr: 0.25},
  {x: 240, y: -80, r: 520, w: 130, color: '127, 224, 186', a: 0.22, dx: 0.3, dy: 0.2, dr: 0.15},
];
export const TrackAurora = ({off, children}) => (
  <Aurora rings={RINGS_A.map((r) => ({...r, x: r.x + r.dx * off, y: r.y + r.dy * off, r: r.r + r.dr * off}))}>{children}</Aurora>
);

/* ───────────── câmera da trilha (escala + origem por keyframes, contínua nas emendas) ───────────── */
const CAM = [
  {t: 105, s: 1.05, ox: 960, oy: 540}, // s6 f0: casa com o último quadro de s5 (câmera 1,05 centrada)
  {t: 150, s: 1.02, ox: 1400, oy: 540}, // s6 assenta
  {t: 195, s: 1.015, ox: 1400, oy: 560}, // emenda s6→s7
  {t: 300, s: 1.045, ox: 1400, oy: 560}, // emenda s7→s8
  {t: 422, s: 1.06, ox: 1400, oy: 560}, // s8 segura
  {t: 434, s: 1.0, ox: 1400, oy: 560}, // s8 sai: volta a 1,00 para a assinatura centrada
];
export const camAt = (T) => {
  if (T <= CAM[0].t) return CAM[0];
  for (let i = 0; i < CAM.length - 1; i++) {
    const a = CAM[i];
    const b = CAM[i + 1];
    if (T <= b.t) {
      const k = ease.inOut(clamp01((T - a.t) / (b.t - a.t)));
      return {s: lerp(a.s, b.s, k), ox: lerp(a.ox, b.ox, k), oy: lerp(a.oy, b.oy, k)};
    }
  }
  return CAM[CAM.length - 1];
};
export const camPt = (T, p) => {
  const c = camAt(T);
  return {x: c.ox + (p.x - c.ox) * c.s, y: c.oy + (p.y - c.oy) * c.s};
};
export const TrackCamera = ({off, children}) => {
  const f = useCurrentFrame();
  const c = camAt(f + off);
  return (
    <AbsoluteFill style={{transformOrigin: '0 0', transform: `translate(${c.ox}px, ${c.oy}px) scale(${c.s}) translate(${-c.ox}px, ${-c.oy}px)`}}>
      {children}
    </AbsoluteFill>
  );
};

/* ───────────── projeção 3D (mesma matemática do CSS) para a faísca acertar a interface ───────────── */
export const P3 = 1800;
// pose: {rx, ry, rz, s}, O: origem do transform e da perspectiva (px do quadro). z: translateZ do filho.
export const project = (pose, O, x, y, z = 0) => {
  let px = (x - O.x) * (pose.s ?? 1);
  let py = (y - O.y) * (pose.s ?? 1);
  let pz = z;
  const [cz, sz] = [Math.cos(rad(pose.rz || 0)), Math.sin(rad(pose.rz || 0))];
  [px, py] = [px * cz - py * sz, px * sz + py * cz];
  const [cy, sy] = [Math.cos(rad(pose.ry || 0)), Math.sin(rad(pose.ry || 0))];
  [px, pz] = [px * cy + pz * sy, -px * sy + pz * cy];
  const [cx, sx] = [Math.cos(rad(pose.rx || 0)), Math.sin(rad(pose.rx || 0))];
  [py, pz] = [py * cx - pz * sx, py * sx + pz * cx];
  const k = P3 / (P3 - pz);
  return {x: O.x + px * k, y: O.y + py * k};
};
// Camada 3D em tela cheia: perspectiva e origem no ponto O.
export const Stage3D = ({O, pose, children, style}) => (
  <AbsoluteFill style={{perspective: P3, perspectiveOrigin: `${O.x}px ${O.y}px`, ...style}}>
    <AbsoluteFill
      style={{
        transformStyle: 'preserve-3d',
        transformOrigin: `${O.x}px ${O.y}px`,
        transform: `rotateX(${pose.rx || 0}deg) rotateY(${pose.ry || 0}deg) rotateZ(${pose.rz || 0}deg) scale(${pose.s ?? 1})`,
      }}
    >
      {children}
    </AbsoluteFill>
  </AbsoluteFill>
);

/* ───────────── painel (s7/s8): pose do grupo ───────────── */
export const G = {x: 1400, y: 560};
export const groupPose = (T) => {
  const f = T - OFF.s7;
  const a = progress(f, 0, 50, ease.out);
  const drift = progress(f, 50, 55 + 135, (t) => t); // -6 → -3.4 devagar até o fim de s8
  return {rx: lerp(12, 3, a), ry: lerp(-22, -6, a) + drift * 2.6, rz: lerp(3, 0, a), s: lerp(0.88, 0.95, a)};
};

/* ───────────── cartão que se transforma: folha (s5) → contrato (s6) → posição (s7/s8) ───────────── */
export const SHEET = {O: {x: 1400, y: 540}, x: -360, y: -410, w: 720, h: 820};
export const CONTRACT = {O: {x: 1400, y: 540}, x: -330, y: -420, w: 660, h: 840};
export const SLOT = {x: 940 - G.x, y: 468 - G.y, w: 920, h: 420};
export const contractRY = (T) => tween(T - OFF.s6, 0, 46, 6, 2, ease.soft);
// s5 já entrega o cartão vazio do contrato (marfim, rotateY 6°): s6 começa direto no contrato.
export const sheetK = () => 1; // 0 = folha de s5, 1 = contrato
export const morphM = (T) => progress(T, OFF.s6 + 84, 24, ease.inOut); // 0 = contrato, 1 = posição no painel

export const cardPose = (T) => {
  const k = sheetK(T);
  const m = morphM(T);
  const ryC = contractRY(T) * k;
  const c = {
    O: CONTRACT.O,
    x: lerp(SHEET.x, CONTRACT.x, k),
    y: lerp(SHEET.y, CONTRACT.y, k),
    w: lerp(SHEET.w, CONTRACT.w, k),
    h: lerp(SHEET.h, CONTRACT.h, k),
  };
  const gp = groupPose(T);
  return {
    O: {x: lerp(c.O.x, G.x, m), y: lerp(c.O.y, G.y, m)},
    pose: {rx: lerp(0, gp.rx, m), ry: lerp(ryC, gp.ry, m), rz: lerp(0, gp.rz, m), s: lerp(1, gp.s, m)},
    box: {x: lerp(c.x, SLOT.x, m), y: lerp(c.y, SLOT.y, m), w: lerp(c.w, SLOT.w, m), h: lerp(c.h, SLOT.h, m)},
    ivory: k * (1 - m),
    k,
    m,
  };
};
// ponto local do contrato (0..660, 0..840) → quadro (antes da câmera)
export const contractPt = (T, lx, ly) => {
  const cp = cardPose(T);
  return project(cp.pose, cp.O, cp.O.x + cp.box.x + lx, cp.O.y + cp.box.y + ly);
};
// ponto local do cartão de posição (0..920, 0..420) → quadro (antes da câmera)
export const slotPt = (T, lx, ly, z = 0) => project(groupPose(T), G, G.x + SLOT.x + lx, G.y + SLOT.y + ly, z);

/* ───────────── recorte das torres do pôster da União Federal (sem o título) ───────────── */
export const Towers = ({w, h, radius = 16, style}) => {
  const PW = 660;
  const PH = 880;
  const a = w / h;
  let wh = 400;
  let ww = a * wh;
  if (ww > PW) {
    ww = PW;
    wh = PW / a;
  }
  const cx = Math.min(PW - ww / 2, Math.max(ww / 2, 330));
  const cy = Math.min(PH - wh / 2, Math.max(wh / 2, 540));
  const k = h / wh;
  return (
    <div style={{width: w, height: h, borderRadius: radius, overflow: 'hidden', position: 'relative', flexShrink: 0, ...style}}>
      <Img
        src={staticFile(`posters/${DATA.posterSlug}.jpg`)}
        style={{position: 'absolute', width: PW * k, height: PH * k, left: w / 2 - cx * k, top: h / 2 - cy * k, maxWidth: 'none'}}
      />
    </div>
  );
};

/* ───────────── tipografia: palavra revelada e retirada por máscara ───────────── */
// Mede o deslocamento da linha de base dentro de uma caixa line-height:1 (DM Sans).
export const BASE = 0.841;
const MASK_PAD = {top: 0.1, bottom: 0.24};
export const MaskWord = ({children, inAt = 0, inDur = 22, outAt = 1e9, outDur = 12, style, f: fo}) => {
  const fl = useCurrentFrame();
  const f = fo ?? fl;
  const pin = progress(f, inAt, inDur, ease.out);
  const pout = progress(f, outAt, outDur, ease.in);
  const y = (1 - pin) * 130 - pout * 135;
  return (
    <span
      style={{
        display: 'inline-block',
        overflow: 'hidden',
        verticalAlign: 'top',
        paddingTop: `${MASK_PAD.top}em`,
        paddingBottom: `${MASK_PAD.bottom}em`,
        marginTop: `-${MASK_PAD.top}em`,
        marginBottom: `-${MASK_PAD.bottom}em`,
        ...style,
      }}
    >
      <span style={{display: 'inline-block', transform: `translateY(${y}%)`, willChange: 'transform'}}>{children}</span>
    </span>
  );
};

// Palavra forte: caixa menta aberta pela faísca (clip que acompanha a faísca), texto escurece por baixo dela.
export const BoxWord = ({word, q, color = brand.txt}) => (
  <span style={{position: 'relative', display: 'inline-block', fontWeight: 700, padding: '0 0.16em', marginRight: '0.02em'}}>
    <span style={{color}}>{word}</span>
    <span style={{position: 'absolute', inset: 0, clipPath: `inset(-0.2em ${(1 - q) * 100}% -0.3em 0)`}}>
      <span
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: `${BASE - 0.82}em`,
          height: '1.04em',
          background: brand.mint,
          borderRadius: '0.12em',
        }}
      />
      <span style={{position: 'relative', display: 'inline-block', paddingLeft: '0.16em', color: brand.ink}}>{word}</span>
    </span>
  </span>
);

// Linha de texto posicionada pela LINHA DE BASE (x, baseline) no quadro.
export const Line = ({x = 120, baseline, size, weight = 300, children, style}) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: baseline - BASE * size,
      fontFamily: D,
      fontSize: size,
      fontWeight: weight,
      lineHeight: 1,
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

// Rótulo mono do topo da coluna (x=120), entra e sai por máscara.
export const MonoTag = ({children, y = 300, inAt = 2, outAt = 1e9, outDur = 12}) => {
  const f = useCurrentFrame();
  const pin = progress(f, inAt, 18, ease.out);
  const pout = progress(f, outAt, outDur, ease.in);
  return (
    <div style={{position: 'absolute', left: 120, top: y, overflow: 'hidden', paddingBottom: 4}}>
      <div
        style={{
          fontFamily: M,
          fontWeight: 500,
          fontSize: 28,
          letterSpacing: '0.16em',
          textTransform: 'uppercase',
          color: 'rgba(127,224,186,0.75)',
          lineHeight: 1.2,
          transform: `translateY(${(1 - pin) * 115 - pout * 120}%)`,
        }}
      >
        {children}
      </div>
    </div>
  );
};

// Bloco revelado por máscara de baixo para cima (para linhas de interface).
export const Up = ({at = 0, dur = 20, outAt = 1e9, outDur = 10, children, style, dist = 105, f: fo}) => {
  const fl = useCurrentFrame();
  const f = fo ?? fl;
  const pin = progress(f, at, dur, ease.out);
  const pout = progress(f, outAt, outDur, ease.in);
  return (
    <div style={{overflow: 'hidden', paddingBottom: '0.12em', marginBottom: '-0.12em', ...style}}>
      <div style={{transform: `translateY(${(1 - pin) * dist - pout * dist}%)`}}>{children}</div>
    </div>
  );
};

/* ───────────── faísca da trilha ───────────── */
// Posições da caixa menta das frases (x da borda esquerda / direita, y no meio da caixa).
export const BOX = {
  assina: {x0: 115, x1: 497, y: 579, t0: OFF.s6 + 10, t1: OFF.s6 + 24},
  acompanha: {x0: 115, x1: 800, y: 579, t0: OFF.s7 + 6, t1: OFF.s7 + 22},
};

// Assinatura abstrata (coordenadas locais do contrato).
export const SIG_AT = {x: 50, y: 636};
export const SIG_PATH =
  'M 6 62 C 10 40 16 8 24 6 C 30 4 30 40 34 58 C 38 30 46 4 54 6 C 62 8 58 44 62 60 C 66 50 74 40 82 42 C 92 44 88 58 80 58 C 72 58 76 44 90 46 C 100 48 98 58 106 58 C 116 58 118 40 126 40 C 132 40 130 52 138 54 C 150 56 160 8 172 6 C 182 4 186 22 170 32 C 160 38 176 40 186 58 C 192 66 200 46 210 44 C 222 42 222 60 210 60 C 200 60 204 44 220 46 C 232 48 236 58 246 54 C 258 50 262 14 270 12 C 276 10 272 40 268 60 C 274 46 286 40 292 48 C 296 54 294 60 304 58 C 314 56 318 44 328 44 C 338 44 336 58 326 58 C 316 58 322 44 340 50 C 352 54 356 62 350 70 C 340 82 200 84 60 72';
const SIG_LEN = getLength(SIG_PATH);
export const SIG = {t0: OFF.s6 + 32, t1: OFF.s6 + 56, len: SIG_LEN};
export const sigP = (T) => pen((T - SIG.t0) / (SIG.t1 - SIG.t0));
export const MARK = {lx: 560, ly: 710, t: OFF.s6 + 60};

// Linha do tempo do cartão de posição: nós em coordenadas locais do cartão.
export const NODES = [90, 350, 610, 850];
export const NODE_Y = 292;
export const RIDE = {t0: OFF.s7 + 46, t1: OFF.s7 + 58}; // nó 1 → nó 3
export const LAST = {t0: OFF.s8 + 14, t1: OFF.s8 + 38}; // nó 3 → nó 4 (s8)
export const lastP = (T) => progress(T, LAST.t0, LAST.t1 - LAST.t0, ease.inOut);

// Conta (s8): cartão 860x540 em x=980..1840, y=220..760.
export const ACC = {x: 980, y: 220, w: 860, h: 540, O: {x: 1410, y: 490}};
export const accPose = (T) => {
  const f = T - OFF.s8;
  const p = progress(f, 44, 24, ease.out);
  return {p, rx: lerp(14, 0, p), ry: -4, z: lerp(-500, 0, p), ty: lerp(120, 0, p)};
};
export const accPt = (T, lx, ly) => {
  const a = accPose(T);
  return project({rx: a.rx, ry: a.ry, rz: 0, s: 1}, ACC.O, ACC.x + lx, ACC.y + ly + a.ty, a.z);
};
export const MERGE = {t: OFF.s8 + 66, lx: 526, ly: 145}; // onde o token entra no saldo (ponta direita do token)
export const REST = {lx: 640, ly: 145}; // à direita do saldo final

const buildSpark = () => {
  const keys = [];
  const push = (t, p, arc = 0) => keys.push({f: t, x: p.x, y: p.y, arc});
  const scr = (t, p) => camPt(t, p);
  // s6: vem do botão "Confirmar valor" de s5, abre a caixa de "assina"
  push(OFF.s6 + 0, {x: 124, y: 580}); // onde s5 deixa a faísca (fora da câmera, início da linha 2)
  push(BOX.assina.t0, {x: BOX.assina.x0, y: BOX.assina.y});
  push(BOX.assina.t1, {x: BOX.assina.x1, y: BOX.assina.y});
  // vai até o início da linha de assinatura
  const s0 = getPointAtLength(SIG_PATH, 0);
  push(SIG.t0, scr(SIG.t0, contractPt(SIG.t0, SIG_AT.x + s0.x, SIG_AT.y + s0.y)), 110);
  // é a ponta da caneta
  for (let t = SIG.t0 + 1; t <= SIG.t1; t++) {
    const pt = getPointAtLength(SIG_PATH, SIG.len * sigP(t));
    push(t, scr(t, contractPt(t, SIG_AT.x + pt.x, SIG_AT.y + pt.y)));
  }
  // pula para a marca de confirmação e descansa nela
  push(MARK.t, scr(MARK.t, contractPt(MARK.t, MARK.lx, MARK.ly)), 60);
  for (let t = MARK.t + 8; t <= OFF.s6 + 80; t += 4) push(t, scr(t, contractPt(t, MARK.lx + 46, MARK.ly - 46)));
  // s7: abre a caixa de "acompanha"
  push(BOX.acompanha.t0, {x: BOX.acompanha.x0, y: BOX.acompanha.y}, 170);
  push(BOX.acompanha.t1, {x: BOX.acompanha.x1, y: BOX.acompanha.y});
  // voa até o nó 1 e percorre a linha até o nó 3
  for (let t = RIDE.t0; t <= RIDE.t1; t++) {
    const p = (t - RIDE.t0) / (RIDE.t1 - RIDE.t0);
    push(t, scr(t, slotPt(t, lerp(NODES[0], NODES[2], p), NODE_Y)), t === RIDE.t0 ? 90 : 0);
  }
  // fica como o núcleo pulsante do nó 3
  for (let t = RIDE.t1 + 2; t < LAST.t0; t += 2) push(t, scr(t, slotPt(t, NODES[2], NODE_Y)));
  // s8: completa o último trecho
  for (let t = LAST.t0; t <= LAST.t1 + 6; t++) {
    const p = lastP(t);
    push(t, scr(t, slotPt(t, lerp(NODES[2], NODES[3], p), NODE_Y)));
  }
  // carrega o token num arco alto até o saldo
  push(MERGE.t, scr(MERGE.t, accPt(MERGE.t, MERGE.lx, MERGE.ly)), 180);
  // descansa à direita do saldo
  push(OFF.s8 + 84, scr(OFF.s8 + 84, accPt(OFF.s8 + 84, REST.lx, REST.ly)), -40);
  for (let t = OFF.s8 + 94; t <= OFF.s8 + 122; t += 10) push(t, scr(t, accPt(t, REST.lx, REST.ly)));
  // saída: arco até a borda esquerda do logotipo de s9 (480 px centrado em 960,370)
  push(OFF.s8 + 135 + 12, {x: 722, y: 372}, 160);
  return keys;
};
export const SPARK_KEYS = buildSpark();
export const SPARK_CLICKS = [MARK.t, LAST.t1, MERGE.t];

// A faísca vive no relógio da trilha (Sequence com from negativo), sem reentrar nas emendas.
export const TrackSpark = ({off}) => (
  <Sequence from={-off} layout="none">
    <Spark keys={SPARK_KEYS} clicks={SPARK_CLICKS} from={-1e6} />
  </Sequence>
);

/* ───────────── peças do painel ───────────── */
export const Avatar = ({size, ring = false, style}) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: '50%',
      overflow: 'hidden',
      flexShrink: 0,
      boxShadow: ring ? `0 0 0 2px ${brand.mint}` : 'none',
      background: brand.chip,
      ...style,
    }}
  >
    <Img src={staticFile('julia-avatar.webp')} style={{width: '100%', height: '100%', objectFit: 'cover', display: 'block'}} />
  </div>
);

export const card = {
  background: brand.card,
  border: `1.5px solid ${brand.line}`,
  boxShadow: '0 40px 80px -30px rgba(0,0,0,0.6)',
  boxSizing: 'border-box',
  color: brand.txt,
  fontFamily: D,
};

export const Chip = ({children, icon, tone = 'mint', h = 48, size = 26, style}) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 10,
      height: h,
      padding: '0 20px 0 16px',
      borderRadius: h / 2,
      boxSizing: 'border-box',
      fontFamily: D,
      fontWeight: 600,
      fontSize: size,
      letterSpacing: '-0.01em',
      whiteSpace: 'nowrap',
      background: tone === 'mint' ? brand.mint : 'rgba(217,200,170,0.08)',
      color: tone === 'mint' ? brand.ink : brand.goldLight,
      border: tone === 'mint' ? 'none' : `1.5px solid ${brand.goldLight}`,
      ...style,
    }}
  >
    {icon && <Icon name={icon} size={size * 0.95} stroke={2.4} />}
    {children}
  </div>
);

// Nó da linha do tempo. state: 'done' | 'current' | 'todo'. fill 0→1 preenche; check 0→1 desenha.
export const Node = ({state, fill = 1, check = 1, pulse = 0}) => {
  const S = 34;
  const done = state === 'done';
  return (
    <div style={{position: 'relative', width: S, height: S}}>
      {pulse > 0 && pulse < 1 && (
        <div
          style={{
            position: 'absolute',
            left: S / 2 - 22,
            top: S / 2 - 22,
            width: 44,
            height: 44,
            borderRadius: '50%',
            border: `2px solid ${brand.mint}`,
            transform: `scale(${0.4 + pulse * 1.6})`,
            opacity: 1 - pulse,
          }}
        />
      )}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: '50%',
          background: brand.card,
          border: `2.5px solid ${state === 'todo' ? brand.txt3 : brand.mint}`,
          boxSizing: 'border-box',
        }}
      />
      <div style={{position: 'absolute', inset: 0, borderRadius: '50%', background: brand.mint, transform: `scale(${done ? fill : state === 'current' ? 0.42 : 0})`}} />
      {done && (
        <svg viewBox="0 0 24 24" style={{position: 'absolute', left: 6, top: 6, width: S - 12, height: S - 12}} fill="none" stroke={brand.ink} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
          <path d="m5 12 5 5 9-10" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - check} />
        </svg>
      )}
    </div>
  );
};

export const fmtBRL = (v) => brl(v, 2);
