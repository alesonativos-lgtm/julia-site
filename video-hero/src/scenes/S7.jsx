// s7 · acompanha — "Você acompanha." O contrato pousa como cartão de posição e o painel se monta em 3D
// em volta dele; a faísca percorre a linha do tempo até "Na fila de pagamento" e a julIA avisa.
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {ease, progress} from '../lib/motion';
import {OFF, BOX, TrackAurora, TrackCamera, TrackSpark, MonoTag, Line, MaskWord, BoxWord} from './shared678';
import {MorphCard, Dashboard} from './cards678';

export default function S7() {
  const f = useCurrentFrame();
  const T = f + OFF.s7;
  const q = progress(T, BOX.acompanha.t0, BOX.acompanha.t1 - BOX.acompanha.t0, ease.inOut);
  return (
    <TrackAurora off={OFF.s7}>
      <TrackCamera off={OFF.s7}>
        <Dashboard T={T} />
        <MorphCard T={T} />
      </TrackCamera>
      <MonoTag inAt={2} outAt={88}>Início · Seus investimentos</MonoTag>
      <Line baseline={470} size={128}>
        <MaskWord inAt={-100} outAt={90}>Você</MaskWord>
      </Line>
      <Line baseline={620} size={128}>
        <MaskWord inAt={4} outAt={92}>
          <BoxWord word="acompanha" q={q} />.
        </MaskWord>
      </Line>
      <TrackSpark off={OFF.s7} />
    </TrackAurora>
  );
}
