// Fundo da versão vertical: a mesma aurora de anéis do kit, desenhada em coordenadas do quadro 9:16.
// Os anéis chegam em px do quadro horizontal e são levados para o vertical por uma conta fixa
// (darkMap: a mesma em todas as cenas escuras, para a deriva continuar sem salto nos cortes)
// ou pela câmera da metade de baixo (lightMap: o halo claro de s4 fica em volta do anel de verificações).
import React from 'react';
import {brand} from '../brand';
import {ease, progress} from '../lib/motion';

export const VW = 1080;
export const VH = 1920;

// anéis escuros: x comprimido, y esticado (o canto de cima à esquerda e a base continuam com luz)
const darkMap = (x, y, R) => ({x: x * 0.5625, y: y * 1.62 + 60, R: R * 1.08});

const Ring = ({cx, cy, R, w, col, a, light}) => {
  const inner = Math.max(0, R - w);
  const outer = R + w;
  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: cx - outer,
          top: cy - outer,
          width: outer * 2,
          height: outer * 2,
          borderRadius: '50%',
          background: `radial-gradient(circle closest-side, rgba(${col},0) ${(inner / outer) * 100}%, rgba(${col},${a}) ${(R / outer) * 100}%, rgba(${col},0) 100%)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: cx - R,
          top: cy - R,
          width: R * 2,
          height: R * 2,
          borderRadius: '50%',
          border: `1.5px solid rgba(${light ? '9, 102, 71' : '160, 236, 205'}, ${Math.min(0.34, a * 0.55)})`,
          boxShadow: `0 0 18px rgba(${col}, ${a * 0.35})`,
        }}
      />
    </>
  );
};

// f: quadro local da cena (a mesma deriva da Aurora do kit). lightT: {s, tx, ty} da metade de baixo.
// O desenho cobre também uma margem larga em volta do quadro (EX, EY): quando uma cena é empurrada
// (s5 empurra s4) o fundo dela precisa cobrir o quadro da cena inteiro, não só a janela vertical.
const EX = 1400;
const EY = 400;
export const VBackdrop = ({f, rings, lines = [], tone = 'dark', lightT}) => {
  const light = tone === 'light';
  // gradientes em px, centrados como num quadro 1080×1920 que começa em (EX, EY)
  const cx = (x) => x + EX;
  const cy = (y) => y + EY;
  const base = light
    ? `radial-gradient(918px 864px at ${cx(238)}px ${cy(461)}px, ${brand.creamMint} 0%, rgba(221,243,230,0) 62%), linear-gradient(180deg, #FBF9F3 ${EY}px, ${brand.cream} ${EY + VH}px)`
    : `radial-gradient(1296px 883px at ${cx(540)}px ${cy(2150)}px, rgba(53,192,139,0.55) 0%, rgba(53,192,139,0) 60%), linear-gradient(180deg, ${brand.bgDeep} ${EY}px, ${brand.bg} ${EY + 0.46 * VH}px, #0E3A2E ${EY + VH}px)`;
  const L = lightT || {s: 1, tx: 0, ty: 0};
  const map = (x, y, R) => (light ? {x: x * L.s + L.tx, y: y * L.s + L.ty, R: R * L.s} : darkMap(x, y, R));
  return (
    <div style={{position: 'absolute', left: -EX, top: -EY, width: VW + 2 * EX, height: VH + 2 * EY, overflow: 'hidden', background: base}}>
      <div style={{position: 'absolute', left: EX, top: EY, width: VW, height: VH}}>
        {rings.map((r, i) => {
          const R0 = r.r + (r.dr || 0) * f;
          const m = map(r.x + (r.dx || 0) * f, r.y + (r.dy || 0) * f, R0);
          const k = m.R / Math.max(1e-6, R0);
          return (
            <Ring
              key={i}
              cx={m.x}
              cy={m.y}
              R={m.R}
              w={r.w * k}
              col={light ? '53, 192, 139' : r.color}
              a={light ? r.a * 0.5 : r.a}
              light={light}
            />
          );
        })}
      </div>
      {!light && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `radial-gradient(1404px 1536px at ${cx(540)}px ${cy(883)}px, rgba(0,0,0,0) 55%, rgba(3,14,11,0.55) 100%)`,
          }}
        />
      )}
      <div style={{position: 'absolute', left: EX, top: EY, width: VW, height: VH}}>
        {lines.map((l, i) => {
          const p = progress(f, l.delay || 0, l.dur || 40, ease.inOut);
          const R0 = l.r * (0.86 + 0.14 * p) + (l.dr || 0) * f;
          const m = map(l.x, l.y, R0);
          return (
            <div
              key={`l${i}`}
              style={{
                position: 'absolute',
                left: m.x - m.R,
                top: m.y - m.R,
                width: m.R * 2,
                height: m.R * 2,
                borderRadius: '50%',
                border: `1.5px solid rgba(${l.color || '127, 224, 186'}, ${(l.a ?? 0.35) * p})`,
              }}
            />
          );
        })}
      </div>
    </div>
  );
};
