// Pré-visualização isolada da cena s2 (com a camada fixa do filme por cima).
import React from 'react';
import {Composition, registerRoot, AbsoluteFill} from 'remotion';
import timeline from '../timeline.json';
import {FontGate} from '../lib/FontGate';
import {Hud} from '../lib/Hud';
import Scene from '../scenes/S2';
const sc = timeline.SCENES.find((s) => s.id === 's2');
registerRoot(() => (
  <Composition
    id="Scene"
    component={() => (
      <FontGate>
        <AbsoluteFill style={{background: '#0B231D', '--mono': '"IBM Plex Mono", monospace'}}>
          <Scene />
          <Hud tone={sc.tone} />
        </AbsoluteFill>
      </FontGate>
    )}
    durationInFrames={Math.round(sc.dur * 30)}
    fps={30}
    width={1920}
    height={1080}
  />
));
