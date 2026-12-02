// Primitivas de movimento. Tudo aqui é determinístico: o mesmo frame sempre gera a mesma imagem.
import {Easing, spring} from 'remotion';

// Curvas. A diferença entre "feito no After" e "feito por IA" mora muito aqui:
// movimento profissional ataca rápido e pousa devagar (expo/quint-out), nunca linear nem bounce genérico.
export const ease = {
  out: Easing.bezier(0.16, 1, 0.3, 1), // expo-out. Padrão para tudo que ENTRA.
  inOut: Easing.bezier(0.76, 0, 0.24, 1), // expo-in-out. Câmera, wipes, trocas de cena.
  in: Easing.bezier(0.7, 0, 0.84, 0), // expo-in. Só para SAÍDAS (acelera para fora).
  soft: Easing.bezier(0.33, 1, 0.68, 1), // cubic-out. Movimentos longos e calmos (câmera, barras).
  linear: (t) => t, // só para rotação contínua e loops
};

export const clamp01 = (v) => Math.min(1, Math.max(0, v));

// Progresso 0→1 de um movimento que começa em `start` e dura `dur` frames, já com easing.
export const progress = (frame, start, dur, easing = ease.out) =>
  easing(clamp01((frame - start) / dur));

// Valor interpolado entre from e to usando o progresso acima.
export const tween = (frame, start, dur, from, to, easing = ease.out) =>
  from + (to - from) * progress(frame, start, dur, easing);

// Segundos → frames.
export const sec = (s, fps = 30) => Math.round(s * fps);

// Spring sem quique (damping alto). Use `bounce` só quando a marca pede energia.
export const settle = (frame, fps, delay = 0, config = {damping: 200}) =>
  spring({frame: frame - delay, fps, config});
export const bounce = (frame, fps, delay = 0) =>
  spring({frame: frame - delay, fps, config: {damping: 14, stiffness: 140, mass: 0.7}});

// Atraso escalonado: item i entra `gap` frames depois do anterior.
export const stagger = (i, gap = 3, base = 0) => base + i * gap;

// Mistura de cores hex (para fundos que "respiram" entre duas cores).
export const mix = (a, b, t) => {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [r1, g1, b1] = p(a);
  const [r2, g2, b2] = p(b);
  const m = (x, y) => Math.round(x + (y - x) * t);
  return `rgb(${m(r1, r2)},${m(g1, g2)},${m(b1, b2)})`;
};
