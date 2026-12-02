import {useEffect, useState} from 'react';
import {delayRender, continueRender} from 'remotion';
import {FONT_LOADS} from '../brand';

// Segura a renderização até as fontes carregarem de verdade.
export const FontGate = ({children}) => {
  const [handle] = useState(() => delayRender('fontes'));
  useEffect(() => {
    Promise.all(FONT_LOADS.map((f) => document.fonts.load(f)))
      .then(() => document.fonts.ready)
      .finally(() => continueRender(handle));
  }, [handle]);
  return children;
};
