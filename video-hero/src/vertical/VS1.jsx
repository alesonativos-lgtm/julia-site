// s1 na versão vertical.
//   VS1Content: o texto de s1 (e a caixa que voa) sem o bloco de assinatura e sem a faísca — vai nas metades.
//   VS1Overlay: em coordenadas verticais, o bloco de assinatura vertical apagado pelo círculo que abre da
//               faísca (quadros 0–13) e a faísca de s1 inteira (começa no ponto final do bloco vertical, como
//               o último quadro de VS9, e depois segue o caminho de s1 levado para o quadro vertical).
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {ease, progress} from '../lib/motion';
import {Camera} from '../lib/Camera';
import {
  Backdrop, ringsOpen, Line, MaskWord, BoxWord, MonoTag, ClockSpark, SPARK_CLOCK, FlyingPoster, FL0,
  pathS1, s1BoxQ, seg, cam, camS1, S1P, lerp,
} from '../scenes/s129';
import VLockup, {V_REST, VLOCK} from './VLockup';
import {layoutAt, vmap} from './layout';

const S1_DUR = 105;
const ERASE = {f0: 1, dur: 12, r: 2300};

export function VS1Content() {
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
      <FlyingPoster G={f} />
    </Backdrop>
  );
}

// caminho da faísca de s1 no quadro vertical (k = escala da faísca)
export const pathV1 = (f) => {
  const K = VLOCK.sparkK;
  if (f <= 4) return {...V_REST, s: 0.8 + 0.2 * progress(f, 1, 5, ease.out), k: K};
  if (f <= 20) {
    const J = vmap(layoutAt(f), cam(camS1(f), S1P.jL));
    const t = ease.inOut((f - 4) / 16);
    return {...seg(f, 4, 20, V_REST, J, -170), s: 1, k: lerp(K, J.k, t)};
  }
  const p = pathS1(f);
  const m = vmap(layoutAt(f), p);
  return {x: m.x, y: m.y, s: p.s ?? 1, k: m.k};
};

const ErasedVLockup = ({f}) => {
  if (f >= ERASE.f0 + ERASE.dur) return null;
  if (f < ERASE.f0) return <VLockup />;
  const p = progress(f, ERASE.f0, ERASE.dur, ease.soft);
  const r = ERASE.r * p;
  const m = `radial-gradient(circle at ${V_REST.x}px ${V_REST.y}px, transparent ${r}px, black ${r + 70}px)`;
  return (
    <>
      <AbsoluteFill style={{WebkitMaskImage: m, maskImage: m}}>
        <VLockup />
      </AbsoluteFill>
      <div
        style={{
          position: 'absolute',
          left: V_REST.x - r,
          top: V_REST.y - r,
          width: r * 2,
          height: r * 2,
          borderRadius: '50%',
          border: `1.5px solid rgba(127,224,186,${0.5 * (1 - p)})`,
        }}
      />
    </>
  );
};

export function VS1Overlay() {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <ErasedVLockup f={f} />
      <ClockSpark path={pathV1} off={SPARK_CLOCK.s1} clicks={[ERASE.f0]} />
    </AbsoluteFill>
  );
}
