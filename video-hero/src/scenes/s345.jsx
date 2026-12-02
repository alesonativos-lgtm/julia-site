// Peças compartilhadas pelas cenas s3, s4 e s5 (cartão → verificações → aporte).
// Fica aqui (e não no Kit) para não mexer no kit que as outras cenas usam.
// Tudo determinístico: só depende do frame.
import React from 'react';
import {AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {brand} from '../brand';
import {ease, progress} from '../lib/motion';
import {sparkAt} from '../lib/Kit';
import {useVSpark} from '../vertical/ctx';

export const D = brand.fonts.display;
export const M = brand.fonts.mono;
export const lerp = (a, b, t) => a + (b - a) * t;

// Linha de texto posicionada pela LINHA DE BASE. DM Sans: ascender .992, descender .31 →
// com line-height 1.06 a base fica a 0.871em do topo da caixa da linha.
export const BASE = 0.871;

// Anéis da aurora "a" sem deriva (fundo parado: não pula no corte entre cenas).
export const RINGS_A = [
  {x: 1540, y: 1180, r: 640, w: 150, color: '53, 192, 139', a: 0.5},
  {x: 240, y: -80, r: 520, w: 130, color: '127, 224, 186', a: 0.22},
];

/* ───────────── pôster da União Federal recortado (janela sobre a imagem 660x880) ───────────── */
// crop = {cx, cy, sh}: centro da janela e altura da janela em px da imagem original.
export const CROP = {
  // = object-fit: cover + object-position 50% 62% num quadro 760x270 (cabeçalho do cartão, igual a s2)
  header: {cx: 330, cy: 517.5, sh: 270 / (760 / 660)},
  // 3:4 só com as torres, o sol e as cúpulas (título, coração e logotipo fora do quadro)
  tall: {cx: 330, cy: 530, sh: 460},
  // quadrado 1:1 das torres
  square: {cx: 330, cy: 500, sh: 300},
};
export const lerpCrop = (a, b, t) => ({cx: lerp(a.cx, b.cx, t), cy: lerp(a.cy, b.cy, t), sh: lerp(a.sh, b.sh, t)});

export const PosterWin = ({w, h, crop, radius = 0, style, children}) => {
  const k = h / crop.sh;
  return (
    <div style={{position: 'relative', width: w, height: h, borderRadius: radius, overflow: 'hidden', background: '#9FD3B4', ...style}}>
      <Img
        src={staticFile('posters/uniao-federal.jpg')}
        style={{position: 'absolute', width: 660 * k, height: 880 * k, left: w / 2 - crop.cx * k, top: h / 2 - crop.cy * k, maxWidth: 'none', display: 'block'}}
      />
      {children}
    </div>
  );
};

/* ───────────── câmera (mesma conta do <Camera> do kit, para saber onde as coisas caem na tela) ───────────── */
export const keyVal = (keys, prop, dflt, f, easing = ease.soft) =>
  interpolate(
    f,
    keys.map((k) => k.f),
    keys.map((k) => k[prop] ?? dflt),
    {easing, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}
  );
// cam = {s, r, ox, oy}: tela = O + R(r)·s·(p − O)
export const camMap = (c, x, y) => {
  const a = ((c.r || 0) * Math.PI) / 180;
  const dx = (x - c.ox) * c.s;
  const dy = (y - c.oy) * c.s;
  return {x: c.ox + dx * Math.cos(a) - dy * Math.sin(a), y: c.oy + dx * Math.sin(a) + dy * Math.cos(a)};
};
export const camInv = (c, x, y) => {
  const a = (-(c.r || 0) * Math.PI) / 180;
  const dx = x - c.ox;
  const dy = y - c.oy;
  return {x: c.ox + (dx * Math.cos(a) - dy * Math.sin(a)) / c.s, y: c.oy + (dx * Math.sin(a) + dy * Math.cos(a)) / c.s};
};
// rotateY em torno de (ox, oy) dentro de um contêiner com perspective d e perspective-origin (px, py)
export const projY = (X, Y, ry, {ox, oy, d = 1800, px, py}) => {
  const a = (ry * Math.PI) / 180;
  const dx = X - ox;
  const x1 = ox + dx * Math.cos(a);
  const z = -dx * Math.sin(a);
  const k = d / (d - z);
  return {x: px + (x1 - px) * k, y: py + (Y - py) * k};
};

/* ───────────── s3: geometria compartilhada com s4 ───────────── */
export const S3_DUR = 90;
export const S3_CAM = [{f: 0, s: 1}, {f: S3_DUR - 1, s: 1.04}];
export const s3Cam = (f) => ({s: keyVal(S3_CAM, 's', 1, f), r: 0, ox: 960, oy: 540});
export const CARD = {x: 1000, y: 90, w: 760, h: 900, header: 270};
export const S3_TILT = {ox: CARD.x, oy: 540, d: 1800, px: 1380, py: 540};
export const s3Ry = (f) => -3 * progress(f, 0, 30, ease.out);
// botão "Ver detalhes" (coordenadas locais do cartão)
export const BTN = {x: 452, y: 782, w: 268, h: 76};
// ponto da faísca em cima do botão (local do cartão) e na tela no último quadro de s3
export const S3_SPARK_BTN = {x: BTN.x + BTN.w - 14, y: BTN.y + BTN.h - 12};
export const s3Screen = (lx, ly, f) => {
  const p = projY(CARD.x + lx, CARD.y + ly, s3Ry(f), S3_TILT);
  return camMap(s3Cam(f), p.x, p.y);
};

/* ───────────── s4: geometria compartilhada com s5 ───────────── */
export const S4_DUR = 105;
export const S4_CAM = [{f: 0, s: 1.06, r: 0.8}, {f: 30, s: 1, r: 0}, {f: S4_DUR - 1, s: 1.02, r: 0}];
export const s4Cam = (f) => ({s: keyVal(S4_CAM, 's', 1, f), r: keyVal(S4_CAM, 'r', 0, f), ox: 960, oy: 540});
export const RING = {cx: 1400, cy: 450, r: 240};
export const THUMB4 = {x: RING.cx - 105, y: RING.cy - 140, w: 210, h: 280};
export const STAMP = {cx: 1400, cy: 830};
export const S4_SPARK_REST = {x: 1652, y: 830};

/* ───────────── tipografia: máscara, caixa menta, linha pela base ───────────── */
// Palavra revelada por máscara. p: entrada 0→1 (sobe de baixo). x: saída 0→1 (sai por cima).
export const Mask = ({p = 1, x = 0, children, style}) => (
  <span
    style={{
      display: 'inline-block',
      overflow: 'hidden',
      paddingTop: '0.08em',
      marginTop: '-0.08em',
      paddingBottom: '0.22em',
      marginBottom: '-0.22em',
      verticalAlign: 'top',
      ...style,
    }}
  >
    <span style={{display: 'inline-block', transform: `translateY(${(1 - p) * 128 - x * 132}%)`, willChange: 'transform'}}>{children}</span>
  </span>
);

// Palavra forte na caixa menta. q (0→1) abre a caixa da esquerda para a direita;
// a palavra escurece exatamente onde a caixa já passou (sem troca brusca de cor).
export const BoxWord = ({word, q, color = brand.txt, first = true}) => (
  <span style={{position: 'relative', display: 'inline-block', fontWeight: 700, padding: '0 0.16em', margin: first ? '0 -0.04em 0 0' : '0 -0.04em'}}>
    <span
      style={{
        position: 'absolute',
        inset: '0.1em 0 0.04em 0',
        background: brand.mint,
        borderRadius: '0.12em',
        transformOrigin: 'left center',
        transform: `scaleX(${q})`,
      }}
    />
    <span style={{position: 'relative', color}}>{word}</span>
    <span style={{position: 'absolute', left: '0.16em', top: 0, color: brand.ink, clipPath: `inset(-0.2em calc(${(1 - q) * 100}% - ${q * 0.32 - 0.16}em) -0.3em -0.2em)`}}>{word}</span>
  </span>
);

export const Line = ({x = brand.safe.side, baseline, size, children, gap = '0.26em', color = brand.txt, weight = 300, style}) => (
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
      color,
      display: 'flex',
      columnGap: gap,
      whiteSpace: 'nowrap',
      ...style,
    }}
  >
    {children}
  </div>
);

// Rótulo mono (IBM Plex Mono 500, caixa alta) revelado por máscara.
export const MonoTag = ({children, p = 1, x = 0, color = 'rgba(127,224,186,0.75)', size = 28, style}) => (
  <div style={{position: 'absolute', left: brand.safe.side, overflow: 'hidden', paddingBottom: 4, ...style}}>
    <div
      style={{
        fontFamily: M,
        fontWeight: 500,
        fontSize: size,
        lineHeight: 1.2,
        letterSpacing: '0.16em',
        textTransform: 'uppercase',
        color,
        whiteSpace: 'nowrap',
        transform: `translateY(${(1 - p) * 120 - x * 120}%)`,
      }}
    >
      {children}
    </div>
  </div>
);

/* ───────────── faísca (cópia do Spark do kit com cor de núcleo/brilho configurável) ───────────── */
const STAR = 'M12 0c.9 7.2 4.8 11.1 12 12-7.2.9-11.1 4.8-12 12-.9-7.2-4.8-11.1-12-12 7.2-.9 11.1-4.8 12-12z';
export const SparkX = ({
  keys,
  clicks = [],
  size: size0 = 40,
  color = brand.mint,
  core = '#F4FFF9',
  glow = 'rgba(127,224,186,0.55)',
  from = -30,
  to = 1e9,
  spin0 = 0, // rotação herdada da cena anterior (graus), para a estrela não "girar" no corte
}) => {
  const f = useCurrentFrame();
  const vs = useVSpark(); // versão vertical: reposiciona a faísca no quadro 9:16 (null no filme horizontal)
  if (vs && vs.hide) return null;
  if (f < from || f > to + 10) return null;
  const P = vs ? (p) => ({...p, ...vs.place(p)}) : (p) => p;
  const inP = progress(f, from, 14, ease.out);
  const outP = 1 - progress(f, to, 10, ease.in);
  const here = P(sparkAt(keys, f));
  const size = size0 * (here.k ?? 1);
  const click = clicks.reduce((m, c) => (f >= c && f < c + 8 ? Math.max(m, 1 - (f - c) / 8) : m), 0);
  const sc = here.s * inP * outP * (1 - click * 0.28);
  const trail = [2, 4, 6, 8].map((d) => ({...P(sparkAt(keys, f - d)), d}));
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
            opacity: (0.42 - t.d * 0.045) * inP * outP * Math.min(1, Math.hypot(t.x - here.x, t.y - here.y) / 14),
            transform: `scale(${1 - t.d * 0.08})`,
          }}
        />
      ))}
      {clicks.map((c) => {
        if (f < c || f > c + 18) return null;
        const p = progress(f, c, 18, ease.out);
        const at = P(sparkAt(keys, c));
        return (
          <div
            key={c}
            style={{
              position: 'absolute',
              left: at.x - 46,
              top: at.y - 46,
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
          transform: `scale(${sc}) rotate(${spin0 + f * 2.2}deg)`,
          filter: `drop-shadow(0 0 ${size * 0.35}px ${color}) drop-shadow(0 0 ${size * 0.9}px ${glow})`,
          overflow: 'visible',
        }}
      >
        <path d={STAR} fill={core} />
      </svg>
    </AbsoluteFill>
  );
};

// Ícone de check desenhado (traço que cresce). p 0→1.
export const DrawCheck = ({p, size = 28, color = brand.mint, stroke = 2.4, style}) => (
  <svg viewBox="0 0 24 24" style={{width: size, height: size, flexShrink: 0, overflow: 'visible', ...style}} fill="none">
    <path d="m5 12.5 4.6 4.6L19 7.5" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - p} opacity={p > 0.001 ? 1 : 0} />
  </svg>
);
