// Montagem do filme. Os tempos vêm de timeline.json; cada cena é um arquivo em src/scenes.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import timeline from './timeline.json';
import {brand} from './brand';
import {sec, progress, ease} from './lib/motion';
import {Blur, CircleWipe, Push, Grain} from './lib/Camera';
import {Hud} from './lib/Hud';
import {SCENES as REG} from './scenes/index';

// Como cada cena entra por cima da anterior (definido em timeline.json → "enter").
const enter = (cfg, node, wipe) => {
  if (!cfg || cfg.type === 'cut') return node;
  if (cfg.type === 'push') return <Push frames={wipe} from={cfg.from || 'bottom'}>{node}</Push>;
  return <CircleWipe frames={wipe} origin={cfg.origin || [960, 540]}>{node}</CircleWipe>;
};

// Camada fixa (pré-lançamento + valores ilustrativos): troca de tom só nas cenas claras.
const HudLayer = () => {
  const f = useCurrentFrame();
  const fps = timeline.fps; // base de tempo do roteiro (30), mesmo quando o vídeo sai a 60
  // O fundo claro de s4 chega por uma máscara vinda da direita e sai por um empurrão:
  // o tom da legenda acompanha essas transições em vez de trocar seco no corte.
  const s4 = timeline.SCENES.find((s) => s.id === 's4');
  const a = sec(s4.start, fps);
  const b = sec(s4.start + s4.dur, fps);
  const k = progress(f, a + 6, 16, ease.inOut) * (1 - progress(f, b + 2, 14, ease.inOut));
  return <Hud k={k} disclaimer={timeline.disclaimer} />;
};

export const Main = ({quality = 'final', shutter = 180, samples, grain = true}) => {
  const fps = timeline.fps; // base de tempo do roteiro (30), mesmo quando o vídeo sai a 60
  const {SCENES: S, wipe} = timeline;
  return (
    <AbsoluteFill style={{background: brand.bg, '--mono': brand.fonts.mono}}>
      <Blur quality={quality} shutter={shutter} samples={samples || (quality === 'final' ? 8 : 1)}>
        {S.map((sc, i) => {
          const Scene = REG[sc.id];
          const extend = i < S.length - 1 ? wipe : 0;
          return (
            <Sequence key={sc.id} from={sec(sc.start, fps)} durationInFrames={sec(sc.dur, fps) + extend}>
              {enter(sc.enter, <Scene />, wipe)}
            </Sequence>
          );
        })}
      </Blur>
      <HudLayer />
      {quality !== 'draft' && grain && <Grain opacity={0.05} />}
      {timeline.audio && <Audio src={staticFile('audio.wav')} />}
    </AbsoluteFill>
  );
};
