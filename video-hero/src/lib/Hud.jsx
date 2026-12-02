// Camada fixa do filme: fica por cima de TODOS os quadros, fora da câmera, e nunca pisca no loop.
//   topo-esquerda:  ● EM PRÉ-LANÇAMENTO
//   base-esquerda:  ● SIMULAÇÃO · VALORES ILUSTRATIVOS
// tone: 'light' nas cenas de fundo claro (s4) — o texto passa a tinta escura.
// As cenas NÃO devem desenhar nada nas faixas y < 110 e y > 970 do lado esquerdo (x < 900).
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {brand} from '../brand';
import {mix} from './motion';

const Row = ({children, style, tone, k}) => (
  <div
    style={{
      position: 'absolute',
      left: brand.safe.side,
      display: 'flex',
      alignItems: 'center',
      gap: 14,
      fontFamily: brand.fonts.mono,
      fontWeight: 500,
      fontSize: 28,
      letterSpacing: '0.12em',
      textTransform: 'uppercase',
      color: k !== undefined ? mix('#A9C5B9', '#3C5A4F', k) : tone === 'light' ? '#3C5A4F' : brand.txt2,
      ...style,
    }}
  >
    <span style={{width: 10, height: 10, borderRadius: '50%', background: brand.gold, flexShrink: 0}} />
    {children}
  </div>
);

// k (0→1): mistura contínua do tom claro para o escuro, para acompanhar a transição do fundo.
export const Hud = ({tone, k, disclaimer = 'Simulação · valores ilustrativos'}) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    <Row tone={tone} k={k} style={{top: 48}}>Em pré-lançamento</Row>
    <Row tone={tone} k={k} style={{bottom: 44}}>{disclaimer}</Row>
  </AbsoluteFill>
);
