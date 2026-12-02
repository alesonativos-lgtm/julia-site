// Montagem da versão vertical (1080×1920, 9:16) do filme da hero. Espelha o Main de src/Video.jsx.
// Nenhuma cena foi reescrita: cada cena (s1–s8) é desenhada em passadas sobre o quadro vertical —
//   1. fundo: a aurora vertical (a Aurora do kit, em modo 'bg', desenha o fundo no quadro 9:16);
//   2. metade de cima: a coluna de texto da cena (x < split), na câmera "top" de layout.js;
//   3. metade de baixo: a interface do app (x > split), na câmera "bottom";
//   4. faísca: uma só, reposicionada no quadro vertical (nunca duplicada pelas duas metades);
//   5. assinatura (s9 e o começo de s1): bloco vertical próprio, escrito direto em 1080×1920.
// A camada fixa (pré-lançamento + valores ilustrativos) é desenhada uma vez, fora das cenas.
import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame} from 'remotion';
import timeline from '../timeline.json';
import {brand} from '../brand';
import {sec, progress, ease, mix} from '../lib/motion';
import {Blur, Grain} from '../lib/Camera';
import {SCENES as REG} from '../scenes/index';
import {VCtx} from './ctx';
import {layoutAt, vmap, BG_SPLIT} from './layout';
import {VS1Content, VS1Overlay} from './VS1';
import VS9 from './VS9';

const fps = timeline.fps;
const ID = {s: 1, tx: 0, ty: 0};
const HALF_IDS = ['s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8'];
const F = 44; // pluma das máscaras no eixo x (px do quadro horizontal)

// s2 (parede de pôsteres): no vertical a parede aparece inteira, inclusive o que no filme horizontal fica
// fora do quadro 1920×1080 (a fileira de cima e a de baixo sangram). Por isso, só nas metades e só em s2,
// a aurora não recorta a cena no quadro horizontal (unclip).
const UNCLIP = ['s2'];
const Scenes = () =>
  timeline.SCENES.filter((sc) => HALF_IDS.includes(sc.id)).map((sc) => {
    const Comp = sc.id === 's1' ? VS1Content : REG[sc.id];
    const body = <Comp />;
    return (
      <Sequence key={sc.id} from={sec(sc.start, fps)} durationInFrames={sec(sc.dur, fps)}>
        {UNCLIP.includes(sc.id) ? (
          <VCtx.Consumer>{(v) => (v && v.mode === 'fg' ? <VCtx.Provider value={{...v, unclip: true}}>{body}</VCtx.Provider> : body)}</VCtx.Consumer>
        ) : (
          body
        )}
      </Sequence>
    );
  });

// Margem em volta do quadro horizontal nas metades durante s2 (px do quadro horizontal): a parede de
// pôsteres passa do quadro 1920×1080 em cima, embaixo e à direita. Fora dessa faixa a caixa é a de sempre.
const S2_PAD = {l: 0, t: 420, r: 900, b: 420};
const PAD_RANGE = [94, 240]; // quadros-base da transição s1→s2 até o fim da transição s2→s3
// Caixa maior (pad) com o quadro 1920×1080 dentro, no mesmo lugar: quadro vertical = p·s + t continua valendo.
const PadBox = ({T, pad, style, children}) => (
  <div
    style={{
      position: 'absolute',
      left: -pad.l,
      top: -pad.t,
      width: 1920 + pad.l + pad.r,
      height: 1080 + pad.t + pad.b,
      transformOrigin: `${pad.l}px ${pad.t}px`,
      transform: `translate(${T.tx}px, ${T.ty}px) scale(${T.s})`,
      ...style,
    }}
  >
    {children}
  </div>
);
// Caixa no tamanho do quadro horizontal (1920×1080), levada ao quadro vertical por T.
const SrcBox = ({T, style, children}) => (
  <div
    style={{
      position: 'absolute',
      left: 0,
      top: 0,
      width: 1920,
      height: 1080,
      transformOrigin: '0 0',
      transform: `translate(${T.tx}px, ${T.ty}px) scale(${T.s})`,
      ...style,
    }}
  >
    {children}
  </div>
);
const maskStyle = (m) => ({WebkitMaskImage: m, maskImage: m});

const Passes = ({only}) => {
  const G = useCurrentFrame();
  const L = layoutAt(G);
  const bgSplit = G >= BG_SPLIT[0] && G < BG_SPLIT[1];
  const hidden = {visibility: 'hidden'};

  // 1. fundo
  const bgPass = (T, key, style, clip = false) => (
    <AbsoluteFill key={key} style={style}>
      <SrcBox T={T} style={hidden}>
        <VCtx.Provider value={{mode: 'bg', T, lightT: L.bot, clip}}>
          <Scenes />
        </VCtx.Provider>
      </SrcBox>
    </AbsoluteFill>
  );
  // Nas transições com recorte (s3→s4, círculo) e empurrão (s4→s5) o fundo depende da câmera de cada
  // metade: a de cima cobre o quadro todo e a de baixo entra por cima na mesma costura ysep das metades.
  const bg = bgSplit
    ? [
        bgPass(ID, 'bg0'),
        bgPass(L.top, 'bgT', undefined, true),
        bgPass(L.bot, 'bgB', maskStyle(`linear-gradient(to bottom, transparent ${L.ysep - L.fe}px, #000 ${L.ysep + L.fe}px)`), true),
      ]
    : [bgPass(ID, 'bg')];

  // 2 e 3. metades (conteúdo + o mesmo fundo vertical, opaco, para cobrir a cena de baixo nas transições)
  // Em x: faixas topX vão para cima e o resto para baixo (pluma F para dentro de cada faixa).
  // Em y: a metade de cima termina e a de baixo começa na costura ysep (quadro vertical), pluma fe.
  const yTopEnd0 = (L.ysep - L.fe - L.top.ty) / L.top.s;
  const yTopEnd1 = (L.ysep + L.fe - L.top.ty) / L.top.s;
  const yBot0 = (L.ysep - L.fe - L.bot.ty) / L.bot.s;
  const yBot1 = (L.ysep + L.fe - L.bot.ty) / L.bot.s;
  const [byEnd, bfEnd] = L.botEnd;
  const bands = (iv, inside, o = 0) => {
    // gradiente 0/1 em x: dentro das faixas iv = inside, fora = !inside; a pluma fica do lado "visível"
    const on = inside ? '#000' : 'transparent';
    const off = inside ? 'transparent' : '#000';
    const st = [];
    for (const [a0, b0, fa = F] of iv) {
      const a = a0 + o;
      const b = b0 + o;
      // fa: pluma da borda esquerda da faixa (0 = borda seca, usada na borda do empurrão s4 → s5)
      if (inside) st.push(`${off} ${a}px`, `${on} ${a + fa}px`, `${on} ${b - F}px`, `${off} ${b}px`);
      else st.push(`${off} ${a - fa}px`, `${on} ${a}px`, `${on} ${b}px`, `${off} ${b + F}px`);
    }
    return `linear-gradient(to right, ${off} -10000px, ${st.join(', ')}, ${off} 10000px)`;
  };
  const padded = G > PAD_RANGE[0] && G < PAD_RANGE[1];
  const half = (T, mx, my, key) =>
    padded ? (
      // as máscaras ficam na caixa com margem: as coordenadas dos degradês andam pad.l / pad.t
      <PadBox key={key} T={T} pad={S2_PAD} style={maskStyle(mx(S2_PAD.l))}>
        <AbsoluteFill style={maskStyle(my(S2_PAD.t))}>
          <div style={{position: 'absolute', left: S2_PAD.l, top: S2_PAD.t, width: 1920, height: 1080}}>
            <VCtx.Provider value={{mode: 'fg', T, lightT: L.bot}}>
              <Scenes />
            </VCtx.Provider>
          </div>
        </AbsoluteFill>
      </PadBox>
    ) : (
      <SrcBox key={key} T={T} style={maskStyle(mx(0))}>
        <AbsoluteFill style={maskStyle(my(0))}>
          <VCtx.Provider value={{mode: 'fg', T, lightT: L.bot}}>
            <Scenes />
          </VCtx.Provider>
        </AbsoluteFill>
      </SrcBox>
    );
  const top = half(
    L.top,
    (o) => bands(L.topX, true, o),
    (o) => `linear-gradient(to bottom, #000 ${yTopEnd0 + o}px, transparent ${yTopEnd1 + o}px)`,
    'top'
  );
  const bottom = half(
    L.bot,
    (o) => bands(L.topX, false, o),
    (o) => `linear-gradient(to bottom, transparent ${yBot0 + o}px, #000 ${yBot1 + o}px, #000 ${byEnd - bfEnd + o}px, transparent ${byEnd + o}px)`,
    'bottom'
  );

  // 4. faísca (uma só)
  const spark = (
    <SrcBox T={ID} style={hidden}>
      <VCtx.Provider value={{mode: 'spark', map: (p) => vmap(L, p)}}>
        <Scenes />
      </VCtx.Provider>
    </SrcBox>
  );

  return (
    <AbsoluteFill>
      {(!only || only.includes('bg')) && bg}
      {(!only || only.includes('top')) && top}
      {(!only || only.includes('bottom')) && bottom}
      {(!only || only.includes('spark')) && spark}
      {/* 5. assinatura vertical (s9) e o começo de s1 */}
      <VCtx.Provider value={{mode: 'both', T: ID}}>
        <Sequence from={0} durationInFrames={105}>
          <VS1Overlay />
        </Sequence>
        {/* 106 e não 105: no último quadro a 60 fps (959,5) o motion blur amostra em 960,25–960,46; com 105 a
            assinatura sumiria nesse quadro e o loop piscaria. Depois de 104 o VS9 só segura o quadro final. */}
        <Sequence from={855} durationInFrames={106}>
          <VS9 />
        </Sequence>
      </VCtx.Provider>
    </AbsoluteFill>
  );
};

// Camada fixa no quadro 9:16: topo-esquerda e base-esquerda, a 72 px das bordas, corpo 34 px.
const Row = ({children, style, k}) => (
  <div
    style={{
      position: 'absolute',
      left: 72,
      display: 'flex',
      alignItems: 'center',
      gap: 16,
      fontFamily: brand.fonts.mono,
      fontWeight: 500,
      fontSize: 34,
      lineHeight: 1.2,
      letterSpacing: '0.12em',
      textTransform: 'uppercase',
      whiteSpace: 'nowrap',
      color: mix('#A9C5B9', '#3C5A4F', k),
      ...style,
    }}
  >
    <span style={{width: 12, height: 12, borderRadius: '50%', background: brand.gold, flexShrink: 0}} />
    {children}
  </div>
);
const VHud = () => {
  const f = useCurrentFrame();
  // mesmo tom da legenda do Main: escurece só no fundo claro de s4 (acompanhando a máscara e o empurrão)
  const s4 = timeline.SCENES.find((s) => s.id === 's4');
  const a = sec(s4.start, fps);
  const b = sec(s4.start + s4.dur, fps);
  const k = progress(f, a + 6, 16, ease.inOut) * (1 - progress(f, b + 2, 14, ease.inOut));
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      <Row k={k} style={{top: 72}}>Em pré-lançamento</Row>
      <Row k={k} style={{bottom: 72}}>{timeline.disclaimer}</Row>
    </AbsoluteFill>
  );
};

// only: só para conferência (ex.: ['bg']); vazio = filme completo
export const Vertical = ({quality = 'final', shutter = 180, samples, grain = true, only}) => (
  <AbsoluteFill style={{background: brand.bg, '--mono': brand.fonts.mono}}>
    <Blur quality={quality} shutter={shutter} samples={samples || (quality === 'final' ? 8 : 1)}>
      <Passes only={only} />
    </Blur>
    <VHud />
    {quality !== 'draft' && grain && <Grain opacity={0.05} />}
  </AbsoluteFill>
);
