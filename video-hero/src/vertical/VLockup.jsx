// Bloco de assinatura na versão vertical (coordenadas do quadro 1080×1920):
//   logotipo em cima · avatar + "Eu explico." · "Você [decide]" + a faísca como ponto final · linha mono.
// Mesmos tempos (T9), mesmas máscaras e a mesma caixa menta do Lockup horizontal; só a geometria muda.
import React from 'react';
import {spring} from 'remotion';
import {brand} from '../brand';
import {ease, progress} from '../lib/motion';
import {Logo} from '../lib/Kit';
import {Line, MaskWord, BoxWord, M} from '../scenes/s129';
import {Avatar, T9, logoP, boxQ} from '../scenes/Lockup';

const SIZE = 112;
const em = (v) => v * SIZE;
const K = SIZE / 92; // medidas do Lockup horizontal (DM Sans 92 px) levadas para SIZE
const LOGO_W = 600;
const LOGO_H = (LOGO_W * 377.7733) / 885.2675;
const AV = 112;
const AV_GAP = 28;
const LINE1_W = em((97.06 + 23.92 + 288.98) / 92); // "Eu explico."
const B1 = 1092; // linha de base de "Eu explico."
const B2 = 1226; // linha de base de "Você decide"
const MONO_Y = 1300;
const LOGO_CY = 740;
// linha 2: do início de "Você" até a borda direita da caixa = 5,893 em; borda esquerda da caixa = 2,388 em
const BOX_L = em(219.71 / 92);
const BOX_R = em(542.18 / 92);
const SPARK_GAP = 30 * K;
const L2_W = BOX_R + SPARK_GAP + 20 * K;
const L2_X = 540 - L2_W / 2;
const L1_X = 540 - (AV + AV_GAP + LINE1_W) / 2 + AV + AV_GAP;

export const VLOCK = {
  logo: {x0: 540 - LOGO_W / 2, x1: 540 + LOGO_W / 2, cy: LOGO_CY},
  box: {x0: L2_X + BOX_L, x1: L2_X + BOX_R, cy: B2 - 0.308 * SIZE},
  rest: {x: L2_X + BOX_R + SPARK_GAP, y: B2 - 0.152 * SIZE},
  sparkK: K, // faísca do bloco: 40 px × K (mesma proporção em relação à frase)
};
export const V_REST = VLOCK.rest;

export default function VLockup({f = 1e4}) {
  const av = f >= T9.av + 20 ? 1 : spring({frame: f - T9.av, fps: 30, config: {damping: 200}, durationInFrames: 14});
  const [w1, w2, w3, w4] = T9.words;
  const monoP = progress(f, T9.mono, 18, ease.out);
  return (
    <>
      <Logo w={LOGO_W} p={logoP(f)} style={{position: 'absolute', left: 540 - LOGO_W / 2, top: LOGO_CY - LOGO_H / 2}} />
      <Avatar size={AV} p={av} style={{position: 'absolute', left: L1_X - AV - AV_GAP, top: B1 - 0.33 * SIZE - AV / 2}} />
      <Line x={L1_X} baseline={B1} size={SIZE}>
        <MaskWord f={f} inAt={w1}>Eu</MaskWord>
        <MaskWord f={f} inAt={w2}>explico.</MaskWord>
      </Line>
      <Line x={L2_X} baseline={B2} size={SIZE}>
        <MaskWord f={f} inAt={w3}>Você</MaskWord>
        <MaskWord f={f} inAt={w4}>
          <BoxWord word="decide" q={boxQ(f)} />
        </MaskWord>
      </Line>
      <div style={{position: 'absolute', left: 0, right: 0, top: MONO_Y, display: 'flex', justifyContent: 'center'}}>
        <div style={{overflow: 'hidden', paddingBottom: 4}}>
          <div
            style={{
              fontFamily: M,
              fontWeight: 500,
              fontSize: 32,
              lineHeight: 1.2,
              letterSpacing: '0.16em',
              paddingLeft: '0.16em',
              textTransform: 'uppercase',
              whiteSpace: 'nowrap',
              color: brand.txt2,
              transform: `translateY(${(1 - monoP) * 115}%)`,
              willChange: 'transform',
            }}
          >
            Tem risco? Tem. Conheça cada um.
          </div>
        </div>
      </div>
    </>
  );
}
