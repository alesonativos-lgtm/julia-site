import React from 'react';
import {Composition, Freeze, registerRoot, useCurrentFrame} from 'remotion';
import timeline from './timeline.json';
import {FontGate} from './lib/FontGate';
import {Main} from './Video';
import {Vertical} from './vertical/Vertical';

// Versão vertical (9:16) para celulares: mesma base de 30 e a mesma saída a 60 por Freeze f/2.
const Vertical60 = (p) => {
  const f = useCurrentFrame();
  return (
    <Freeze frame={f / 2}>
      <Vertical {...p} />
    </Freeze>
  );
};

// Versão de 60 quadros por segundo: o roteiro continua na base de 30; cada quadro de saída
// mostra o instante f/2 (quadros fracionados), então o movimento fica duas vezes mais fluido.
const Main60 = (p) => {
  const f = useCurrentFrame();
  return (
    <Freeze frame={f / 2}>
      <Main {...p} />
    </Freeze>
  );
};

const Root = () => {
  const last = timeline.SCENES[timeline.SCENES.length - 1];
  const total = Math.round((last.start + last.dur) * timeline.fps);
  return (
    <>
    <Composition
      id="Main"
      component={(p) => (
        <FontGate>
          <Main {...p} />
        </FontGate>
      )}
      durationInFrames={total}
      fps={timeline.fps}
      width={timeline.width}
      height={timeline.height}
      defaultProps={{quality: 'final'}}
    />
    <Composition
      id="Main60"
      component={(p) => (
        <FontGate>
          <Main60 {...p} />
        </FontGate>
      )}
      durationInFrames={total * 2}
      fps={timeline.fps * 2}
      width={timeline.width}
      height={timeline.height}
      defaultProps={{quality: 'final', shutter: 90, samples: 6, grain: false}}
    />
    <Composition
      id="Vertical"
      component={(p) => (
        <FontGate>
          <Vertical {...p} />
        </FontGate>
      )}
      durationInFrames={total}
      fps={timeline.fps}
      width={1080}
      height={1920}
      defaultProps={{quality: 'final'}}
    />
    <Composition
      id="Vertical60"
      component={(p) => (
        <FontGate>
          <Vertical60 {...p} />
        </FontGate>
      )}
      durationInFrames={total * 2}
      fps={timeline.fps * 2}
      width={1080}
      height={1920}
      defaultProps={{quality: 'final', shutter: 90, samples: 6, grain: false}}
    />
    </>
  );
};

registerRoot(Root);
