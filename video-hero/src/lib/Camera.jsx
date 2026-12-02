// Câmera virtual, transições e acabamento de filme.
import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {CameraMotionBlur} from '@remotion/motion-blur';
import {ease, progress} from './motion';
import {CamCtx, camCtxValue} from '../vertical/ctx';

// Câmera: anima escala/posição/rotação do conteúdo entre keyframes, com easing de câmera.
// keys: [{f: 0, s: 1, x: 0, y: 0, r: 0}, {f: 80, s: 1.08, x: -20, y: 10}]
// Um push-in lento (1.00 → 1.06) em toda cena dá vida a quadros parados sem chamar atenção.
export const Camera = ({keys, children, origin = '50% 50%', easing = ease.soft}) => {
  const f = useCurrentFrame();
  const frames = keys.map((k) => k.f);
  const val = (prop, dflt) =>
    interpolate(f, frames, keys.map((k) => k[prop] ?? dflt), {
      easing,
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
  // CamCtx só informa a conta da câmera (usado pela versão vertical); não muda o desenho.
  const cv = origin === '50% 50%' ? camCtxValue({s: val('s', 1), r: val('r', 0), x: val('x', 0), y: val('y', 0)}) : null;
  return (
    <AbsoluteFill
      style={{
        transformOrigin: origin,
        transform: `translate(${val('x', 0)}px, ${val('y', 0)}px) rotate(${val('r', 0)}deg) scale(${val('s', 1)})`,
        willChange: 'transform',
      }}
    >
      <CamCtx.Provider value={cv}>{children}</CamCtx.Provider>
    </AbsoluteFill>
  );
};

// Motion blur de câmera. É o que faz o movimento parecer filmado e não "animado em CSS".
// Custa render: cada frame é amostrado `samples` vezes. Em draft fica desligado.
export const Blur = ({quality = 'final', samples = 8, shutter = 180, children}) =>
  quality === 'draft' ? (
    <>{children}</>
  ) : (
    <CameraMotionBlur shutterAngle={shutter} samples={samples}>
      {children}
    </CameraMotionBlur>
  );

// Transição circular: a cena nova "abre" de um ponto sobre a anterior. Use no frame 0 da cena.
export const CircleWipe = ({children, frames = 26, origin = [540, 1400]}) => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const maxR = Math.hypot(Math.max(origin[0], width - origin[0]), Math.max(origin[1], height - origin[1]));
  const r = maxR * progress(f, 0, frames, ease.inOut);
  return (
    <AbsoluteFill style={{clipPath: `circle(${r}px at ${origin[0]}px ${origin[1]}px)`}}>{children}</AbsoluteFill>
  );
};

// Transição por empurrão: a cena nova entra deslizando e empurra a anterior.
export const Push = ({children, frames = 22, from = 'bottom'}) => {
  const f = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const p = progress(f, 0, frames, ease.inOut);
  const horizontal = from === 'left' || from === 'right';
  const sign = from === 'bottom' || from === 'right' ? 1 : -1;
  const d = (1 - p) * (horizontal ? width : height) * sign;
  return (
    <AbsoluteFill style={{transform: horizontal ? `translateX(${d}px)` : `translateY(${d}px)`}}>
      {children}
    </AbsoluteFill>
  );
};

// Grão de filme. Fundo chapado e limpo demais entrega "gerado no computador".
// Um grão fino (4–7% de opacidade) com semente por frame resolve, e também evita banding em degradês.
export const Grain = ({opacity = 0.07, size = 1.1}) => {
  const f = useCurrentFrame();
  const id = `grain-${f % 6}`; // 6 variações em loop: pulsa como grão real, sem custo de 1 filtro por frame
  return (
    <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'overlay', opacity}}>
      <svg width="100%" height="100%">
        <filter id={id}>
          <feTurbulence type="fractalNoise" baseFrequency={size} numOctaves="2" seed={f % 6} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter={`url(#${id})`} />
      </svg>
    </AbsoluteFill>
  );
};

// Vinheta sutil para segurar o olhar no centro. Só em cenas escuras ou fotográficas.
export const Vignette = ({strength = 0.35}) => (
  <AbsoluteFill
    style={{
      pointerEvents: 'none',
      background: `radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,${strength}) 100%)`,
    }}
  />
);
