// Tipografia cinética. Regra de ouro: texto nunca "aparece" (fade), ele é REVELADO por máscara
// ou montado por letras, com stagger curto. Fade puro é a assinatura de vídeo genérico.
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {ease, progress, tween, stagger} from './motion';

// Linha revelada por máscara: o texto sobe de dentro de uma "janela" invisível.
// Use uma <MaskLine> por linha de título; o overflow:hidden é o que cria o corte limpo.
export const MaskLine = ({children, delay = 0, dur = 24, from = 'up', style}) => {
  const f = useCurrentFrame();
  const p = progress(f, delay, dur, ease.out);
  const dir = from === 'up' ? 1 : -1;
  return (
    <div style={{overflow: 'hidden', paddingBottom: '0.14em', marginBottom: '-0.14em', ...style}}>
      <div style={{transform: `translateY(${(1 - p) * 112 * dir}%)`, willChange: 'transform'}}>
        {children}
      </div>
    </div>
  );
};

// Letra por letra: cada caractere sobe e assenta, escalonado. Bom para palavras curtas e de impacto.
export const Chars = ({text, delay = 0, gap = 1.6, dur = 22, rise = 70, style}) => {
  const f = useCurrentFrame();
  return (
    <span style={{display: 'inline-block', whiteSpace: 'pre', ...style}}>
      {[...text].map((ch, i) => {
        const p = progress(f, delay + i * gap, dur, ease.out);
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              transform: `translateY(${(1 - p) * rise}px)`,
              opacity: Math.min(1, p * 3),
              willChange: 'transform',
            }}
          >
            {ch === ' ' ? ' ' : ch}
          </span>
        );
      })}
    </span>
  );
};

// Palavra por palavra, cada uma com sua máscara.
export const Words = ({text, delay = 0, gap = 4, dur = 24, style, wordStyle}) => (
  <div style={{display: 'flex', flexWrap: 'wrap', columnGap: '0.28em', ...style}}>
    {text.split(' ').map((w, i) => (
      <MaskLine key={i} delay={stagger(i, gap, delay)} dur={dur} style={wordStyle}>
        {w}
      </MaskLine>
    ))}
  </div>
);

// Número que conta. `tabular-nums` evita o "tremido" das larguras variando.
export const Counter = ({from = 0, to = 100, delay = 0, dur = 60, decimals = 0, style, suffix = ''}) => {
  const f = useCurrentFrame();
  const v = tween(f, delay, dur, from, to, ease.soft);
  return (
    <span style={{fontVariantNumeric: 'tabular-nums', ...style}}>
      {v.toFixed(decimals)}
      {suffix}
    </span>
  );
};

// Rótulo mono pequeno (como legendas técnicas de motion). Dá escala e "design de verdade" ao quadro.
export const Label = ({children, delay = 0, style}) => {
  const f = useCurrentFrame();
  const p = progress(f, delay, 18, ease.out);
  return (
    <div
      style={{
        fontFamily: 'var(--mono)',
        fontSize: 26,
        letterSpacing: '0.08em',
        textTransform: 'uppercase',
        opacity: p,
        transform: `translateY(${(1 - p) * 10}px)`,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

// Linha que se desenha da esquerda para a direita (ou de cima para baixo).
export const Rule = ({delay = 0, dur = 30, length = 400, thickness = 3, vertical = false, color = 'currentColor', style}) => {
  const f = useCurrentFrame();
  const p = progress(f, delay, dur, ease.inOut);
  return (
    <div
      style={{
        width: vertical ? thickness : length * p,
        height: vertical ? length * p : thickness,
        background: color,
        ...style,
      }}
    />
  );
};
