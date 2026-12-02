// Bloco de assinatura de s9 ("Eu explico. Você decide" + logotipo + linha de risco).
// s9 anima com o próprio quadro (f); s1 o desenha assentado (f grande) sob a máscara radial dos primeiros quadros.
// A faísca NÃO faz parte do bloco: cada cena a desenha em SPARK_REST (src/data.js), o ponto final da frase.
import React from 'react';
import {Img, spring, staticFile} from 'remotion';
import {brand} from '../brand';
import {ease, progress, clamp01} from '../lib/motion';
import {Logo} from '../lib/Kit';
import {Line, MaskWord, BoxWord, M} from './s129';

// Geometria (px do quadro, câmera 1,00). Larguras medidas no navegador (DM Sans 92 px, -0.035em):
// "Eu" 97,06 · "explico." 288,98 · "Você" 199,47 · "decide" (700) 293,03 · espaço entre palavras .26em.
const SIZE = 92;
const BASELINE = 690;
const AV = 96; // avatar
const AV_GAP = 28;
const TEXT_TO_BOX_RIGHT = 976.06; // do início do texto à borda direita da caixa de "decide"
const TEXT_TO_BOX_LEFT = 653.59;
const SPARK_GAP = 30; // centro da faísca depois da borda da caixa (o "ponto final")
const GROUP_W = AV + AV_GAP + TEXT_TO_BOX_RIGHT + SPARK_GAP + 20; // + meia faísca
const GROUP_X = 960 - GROUP_W / 2;
const TEXT_X = GROUP_X + AV + AV_GAP;
const LOGO_W = 480;
const LOGO_H = (LOGO_W * 377.7733) / 885.2675;

export const LOCK = {
  logo: {x0: 960 - LOGO_W / 2, x1: 960 + LOGO_W / 2, cy: 370},
  box: {x0: TEXT_X + TEXT_TO_BOX_LEFT, x1: TEXT_X + TEXT_TO_BOX_RIGHT, cy: BASELINE - 0.308 * SIZE},
  rest: {x: TEXT_X + TEXT_TO_BOX_RIGHT + SPARK_GAP, y: 676},
};

// Tempos de s9 (quadro local).
export const T9 = {logo0: 12, logo1: 32, box0: 38, box1: 50, av: 16, words: [18, 22, 26, 30], mono: 30};
export const logoP = (f) => ease.inOut(clamp01((f - T9.logo0) / (T9.logo1 - T9.logo0)));
export const boxQ = (f) => ease.inOut(clamp01((f - T9.box0) / (T9.box1 - T9.box0)));

export const Avatar = ({size = AV, p = 1, style}) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: '50%',
      position: 'relative',
      transform: `scale(${0.6 + 0.4 * p})`,
      clipPath: `circle(${Math.min(60, p * 62)}% at 50% 50%)`,
      ...style,
    }}
  >
    <div style={{position: 'absolute', inset: 0, borderRadius: '50%', overflow: 'hidden', background: 'radial-gradient(circle at 50% 35%, #D6F2E4 0%, #9FD8BE 100%)'}}>
      <Img src={staticFile('julia-avatar.webp')} style={{position: 'absolute', width: size * 1.6, height: size * 1.6, left: size * 0.5 - size * 0.8, top: -size * 0.13, maxWidth: 'none'}} />
    </div>
    <div style={{position: 'absolute', inset: -1, borderRadius: '50%', border: `2px solid ${brand.mint}`}} />
  </div>
);

export default function Lockup({f = 1e4}) {
  const av = f >= T9.av + 20 ? 1 : spring({frame: f - T9.av, fps: 30, config: {damping: 200}, durationInFrames: 14});
  const [w1, w2, w3, w4] = T9.words;
  const monoP = progress(f, T9.mono, 18, ease.out);
  return (
    <>
      <Logo w={LOGO_W} p={logoP(f)} style={{position: 'absolute', left: 960 - LOGO_W / 2, top: LOCK.logo.cy - LOGO_H / 2}} />
      <Avatar p={av} style={{position: 'absolute', left: GROUP_X, top: BASELINE - 0.33 * SIZE - AV / 2}} />
      <Line x={TEXT_X} baseline={BASELINE} size={SIZE}>
        <MaskWord f={f} inAt={w1}>Eu</MaskWord>
        <MaskWord f={f} inAt={w2}>explico.</MaskWord>
        <MaskWord f={f} inAt={w3}>Você</MaskWord>
        <MaskWord f={f} inAt={w4}>
          <BoxWord word="decide" q={boxQ(f)} />
        </MaskWord>
      </Line>
      <div style={{position: 'absolute', left: 0, right: 0, top: 800 - 17, display: 'flex', justifyContent: 'center'}}>
        <div style={{overflow: 'hidden', paddingBottom: 4}}>
          <div
            style={{
              fontFamily: M,
              fontWeight: 500,
              fontSize: 28,
              lineHeight: 1.2,
              letterSpacing: '0.16em',
              paddingLeft: '0.16em',
              textTransform: 'uppercase',
              whiteSpace: 'nowrap',
              color: brand.txt2,
              transform: `translateY(${(1 - monoP) * 115}%)`,
              willChange: 'transform', // mesma rasterização em s9 e em s1 (o loop precisa ser idêntico)
            }}
          >
            Tem risco? Tem. Conheça cada um.
          </div>
        </div>
      </div>
    </>
  );
}
