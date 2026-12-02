// Cena s1 — abertura: "A *Justiça* mandou o governo pagar" (sem ponto: a faísca é o ponto final).
// Quadro 0 = último quadro de s9 (o bloco de assinatura assentado); um círculo aberto a partir da faísca o apaga.
// Saída: o texto sai por máscara e a caixa menta de "Justiça" vira o pôster da União Federal (continua em s2).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {brand} from '../brand';
import {ease, progress} from '../lib/motion';
import {Camera} from '../lib/Camera';
import {SPARK_REST} from '../data';
import {Backdrop, ringsOpen, Line, MaskWord, BoxWord, MonoTag, ClockSpark, SPARK_CLOCK, FlyingPoster, FL0, pathS1, s1BoxQ} from './s129';
import Lockup from './Lockup';

export const S1_DUR = 105;
const ERASE = {f0: 1, dur: 12, r: 2300};

const ErasedLockup = ({f}) => {
  if (f >= ERASE.f0 + ERASE.dur) return null;
  if (f < ERASE.f0) return <Lockup />; // quadro 0: idêntico ao último quadro de s9
  const p = progress(f, ERASE.f0, ERASE.dur, ease.soft);
  const r = ERASE.r * p;
  const m = `radial-gradient(circle at ${SPARK_REST.x}px ${SPARK_REST.y}px, transparent ${r}px, black ${r + 70}px)`;
  return (
    <>
      <AbsoluteFill style={{WebkitMaskImage: m, maskImage: m}}>
        <Lockup />
      </AbsoluteFill>
      <div
        style={{
          position: 'absolute',
          left: SPARK_REST.x - r,
          top: SPARK_REST.y - r,
          width: r * 2,
          height: r * 2,
          borderRadius: '50%',
          border: `1.5px solid rgba(127,224,186,${0.5 * (1 - p)})`,
        }}
      />
    </>
  );
};

export default function S1() {
  const f = useCurrentFrame();
  return (
    <Backdrop rings={ringsOpen(f)}>
      <Camera keys={[{f: 0, s: 1}, {f: S1_DUR - 1, s: 1.04}]}>
        <MonoTag f={f} y={330} inAt={2} outAt={90}>
          Precatórios · Dívidas do poder público
        </MonoTag>
        <Line baseline={520} size={136}>
          <MaskWord f={f} inAt={2} outAt={90}>
            A
          </MaskWord>
          <MaskWord f={f} inAt={4}>
            <BoxWord word="Justiça" q={s1BoxQ(f)} wordOut={progress(f, 88, 10, ease.in)} hideBox={f >= FL0} />
          </MaskWord>
          <MaskWord f={f} inAt={8} outAt={92}>
            mandou
          </MaskWord>
        </Line>
        <Line baseline={690} size={136}>
          <MaskWord f={f} inAt={14} outAt={92}>
            o
          </MaskWord>
          <MaskWord f={f} inAt={18} outAt={94}>
            governo
          </MaskWord>
          <MaskWord f={f} inAt={22} outAt={94}>
            pagar
          </MaskWord>
        </Line>
      </Camera>
      <ErasedLockup f={f} />
      <FlyingPoster G={f} />
      <ClockSpark path={pathS1} off={SPARK_CLOCK.s1} clicks={[ERASE.f0]} />
    </Backdrop>
  );
}
