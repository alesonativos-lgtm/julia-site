// s6 · assina — "Você assina." O cartão de s5 vira o contrato de cessão parcial; a faísca abre a caixa
// de "assina", vira a ponta da caneta e confirma com a marca menta da plataforma.
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {ease, progress} from '../lib/motion';
import {OFF, BOX, TrackAurora, TrackCamera, TrackSpark, MonoTag, Line, MaskWord, BoxWord} from './shared678';
import {MorphCard} from './cards678';

export default function S6() {
  const f = useCurrentFrame();
  const T = f + OFF.s6;
  const q = progress(T, BOX.assina.t0, BOX.assina.t1 - BOX.assina.t0, ease.inOut);
  return (
    <TrackAurora off={OFF.s6}>
      <TrackCamera off={OFF.s6}>
        <MorphCard T={T} />
      </TrackCamera>
      <MonoTag inAt={2} outAt={76}>A fração passa a ser sua</MonoTag>
      <Line baseline={470} size={128}>
        <MaskWord inAt={4}>Você</MaskWord>
      </Line>
      <Line baseline={620} size={128}>
        <MaskWord inAt={6} outAt={77}>
          <BoxWord word="assina" q={q} />.
        </MaskWord>
      </Line>
      <TrackSpark off={OFF.s6} />
    </TrackAurora>
  );
}
