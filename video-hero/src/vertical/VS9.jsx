// s9 na versão vertical: a assinatura centrada, escrita direto no quadro 1080×1920 (modo 'both').
// Quadros 0–12: a faísca continua de onde a de s8 estava no quadro vertical e chega à borda do logotipo.
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {ease, progress, clamp01} from '../lib/motion';
import {sparkAt} from '../lib/Kit';
import {Backdrop, ringsClose, ClockSpark, SPARK_CLOCK, seg, breathe, lerp, S9_TRACK_T0} from '../scenes/s129';
import {T9, logoP, boxQ} from '../scenes/Lockup';
import {SPARK_KEYS} from '../scenes/shared678';
import VLockup, {VLOCK, V_REST} from './VLockup';
import {layoutAt, vmap} from './layout';

const L8 = layoutAt(854); // enquadramento do último quadro de s8

export const pathV9 = (f) => {
  const K = VLOCK.sparkK;
  if (f <= T9.logo0) {
    const m = vmap(L8, sparkAt(SPARK_KEYS, S9_TRACK_T0 + f));
    const t = ease.inOut(clamp01(f / T9.logo0));
    const L0 = {x: VLOCK.logo.x0, y: VLOCK.logo.cy};
    return {x: lerp(m.x, L0.x, t), y: lerp(m.y, L0.y, t), s: 1, k: lerp(m.k, K, t)};
  }
  if (f <= T9.logo1) return {x: lerp(VLOCK.logo.x0, VLOCK.logo.x1, logoP(f)), y: VLOCK.logo.cy, s: 1, k: K};
  if (f <= T9.box0)
    return {...seg(f, T9.logo1, T9.box0, {x: VLOCK.logo.x1, y: VLOCK.logo.cy}, {x: VLOCK.box.x0, y: VLOCK.box.cy}, -90), s: 1, k: K};
  if (f <= T9.box1) return {x: lerp(VLOCK.box.x0, VLOCK.box.x1, boxQ(f)), y: VLOCK.box.cy, s: 1, k: K};
  if (f <= 56) return {...seg(f, T9.box1, 56, {x: VLOCK.box.x1, y: VLOCK.box.cy}, V_REST, -16), s: 1, k: K};
  if (f <= 101) return {...V_REST, s: breathe(f, 56), k: K};
  return {...V_REST, s: 1 - 0.2 * progress(f, 101, 3, ease.out), k: K};
};

export default function VS9() {
  const f = useCurrentFrame();
  return (
    <Backdrop rings={ringsClose(f)}>
      <VLockup f={f} />
      <ClockSpark path={pathV9} off={SPARK_CLOCK.s9} />
    </Backdrop>
  );
}
