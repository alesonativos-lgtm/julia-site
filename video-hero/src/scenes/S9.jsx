// Cena s9 — assinatura: "Eu explico. Você *decide*" (a faísca é o ponto final).
// Câmera parada em 1,00 a cena inteira: o último quadro é o quadro 0 do filme (pôster do vídeo).
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {ease, progress} from '../lib/motion';
import {sparkAt} from '../lib/Kit';
import {SPARK_REST} from '../data';
import {Backdrop, ringsClose, ClockSpark, SPARK_CLOCK, seg, breathe, lerp} from './s129';
import Lockup, {LOCK, T9, logoP, boxQ} from './Lockup';
import {SPARK_KEYS} from './shared678';

export const S9_DUR = 105;

// Caminho da faísca (px da tela). f0–12: continua a trilha de s8 (sai do saldo e chega à borda do logotipo).
export const pathS9 = (f) => {
  if (f <= T9.logo0) {
    const p = sparkAt(SPARK_KEYS, SPARK_CLOCK.s9 + f);
    return {x: p.x, y: p.y, s: 1};
  }
  if (f <= T9.logo1) return {x: lerp(LOCK.logo.x0, LOCK.logo.x1, logoP(f)), y: LOCK.logo.cy, s: 1};
  if (f <= T9.box0) return {...seg(f, T9.logo1, T9.box0, {x: LOCK.logo.x1, y: LOCK.logo.cy}, {x: LOCK.box.x0, y: LOCK.box.cy}, -60), s: 1};
  if (f <= T9.box1) return {x: lerp(LOCK.box.x0, LOCK.box.x1, boxQ(f)), y: LOCK.box.cy, s: 1};
  if (f <= 56) return {...seg(f, T9.box1, 56, {x: LOCK.box.x1, y: LOCK.box.cy}, SPARK_REST, -14), s: 1};
  if (f <= 101) return {...SPARK_REST, s: breathe(f, 56)};
  // antecipação do clique que dispara no quadro 0 de s1
  return {...SPARK_REST, s: 1 - 0.2 * progress(f, 101, 3, ease.out)};
};

export default function S9() {
  const f = useCurrentFrame();
  return (
    <Backdrop rings={ringsClose(f)}>
      <Lockup f={f} />
      <ClockSpark path={pathS9} off={SPARK_CLOCK.s9} />
    </Backdrop>
  );
}
