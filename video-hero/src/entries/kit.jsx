import React from 'react';
import {Composition, registerRoot, AbsoluteFill} from 'remotion';
import {FontGate} from '../lib/FontGate';
import Scene from '../scenes/KitTest';

registerRoot(() => (
  <Composition
    id="Scene"
    component={() => (
      <FontGate>
        <AbsoluteFill style={{background: '#0B231D', '--mono': '"IBM Plex Mono", monospace'}}>
          <Scene />
        </AbsoluteFill>
      </FontGate>
    )}
    durationInFrames={130}
    fps={30}
    width={1920}
    height={1080}
  />
));
