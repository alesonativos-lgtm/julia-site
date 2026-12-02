// Cena s2 — coleção: "Você vê quem *deve*." sobre a parede de pôsteres da Coleção julIA.
// Entra com a caixa menta de s1 pousando no lugar da União Federal; sai com o pôster virando o cabeçalho
// 760x270 do cartão de s3 (x=1000..1760, y=90..360) e "Você" fixo em x=120 (base 470, 128 px, 300).
import React from 'react';
import {AbsoluteFill, Img, spring, staticFile, useCurrentFrame} from 'remotion';
import {brand} from '../brand';
import {ease, progress, clamp01} from '../lib/motion';
import {Camera} from '../lib/Camera';
import {
  Backdrop,
  ringsOpen,
  Line,
  MaskWord,
  BoxWord,
  MonoTag,
  ClockSpark,
  SPARK_CLOCK,
  S2_SPIN,
  FlyingPoster,
  WALL,
  PW,
  PH,
  slotXY,
  driftS2,
  ufPt,
  ufState,
  pathS2,
  s2BoxQ,
  GRAZE,
  CLICK2,
  EXIT2,
  D,
} from './s129';

export const S2_DUR = 120;
const TX_OUT = 100; // saída do texto ("Você" fica)

const GRID = [
  ['sao-paulo', 'rio-de-janeiro', 'minas-gerais', 'parana', 'ceara'],
  ['bahia', 'uniao-federal', 'pernambuco', 'santa-catarina', 'rio-grande-do-sul'],
  ['goias', 'distrito-federal', 'amazonas', 'para', 'espirito-santo'],
];
// Os 14 outros pôsteres entram do fundo em ondas a partir do lugar onde a caixa pousou.
const OTHERS = GRID.flatMap((row, r) => row.map((slug, c) => ({slug, r, c})))
  .filter((p) => p.slug !== 'uniao-federal')
  .map((p) => ({...p, d: Math.hypot(p.r - 1, p.c - 1)}))
  .sort((a, b) => a.d - b.d || a.c - b.c || a.r - b.r)
  .map((p, i) => ({...p, delay: 2 + i * 2}));

const lift = (f, g) => (g == null ? 0 : progress(f, g - 4, 6, ease.out) * (1 - progress(f, g + 3, 7, ease.inOut)));

const WallPoster = ({p, f}) => {
  const sl = slotXY(p.r, p.c);
  const sp = spring({frame: f - p.delay, fps: 30, config: {damping: 200}, durationInFrames: 24});
  const L = lift(f, p.slug === 'rio-de-janeiro' ? GRAZE.rj : p.slug === 'pernambuco' ? GRAZE.pe : null);
  const dim = progress(f, CLICK2, 16, ease.out);
  const ex = progress(f, 97 + (4 - p.c) * 2 + p.r * 0.7, 11, ease.in);
  const z = -900 * (1 - sp) + 60 * L - 80 * dim - 120 * ex;
  const s = (0.6 + 0.4 * sp) * (1 + 0.05 * L);
  if (f < p.delay) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: sl.x - PW / 2,
        top: sl.y - PH / 2,
        width: PW,
        height: PH,
        transform: `translate3d(${1700 * ex}px, 0, ${z}px) scale(${s})`,
        opacity: clamp01(sp * 4),
      }}
    >
      <div style={{position: 'absolute', inset: 0, borderRadius: 28, overflow: 'hidden', boxShadow: '0 50px 90px -40px rgba(0,0,0,0.75)'}}>
        <Img src={staticFile(`posters/${p.slug}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', display: 'block'}} />
        <div style={{position: 'absolute', inset: 0, background: `rgba(7,26,21,${0.62 * dim})`}} />
      </div>
      {L > 0.001 && <div style={{position: 'absolute', inset: -5, borderRadius: 33, border: `2px solid rgba(127,224,186,${L})`}} />}
    </div>
  );
};

// Chip de frente para a tela que sai de baixo da borda inferior do pôster da União Federal.
const ExampleChip = ({f}) => {
  const pin = progress(f, CLICK2 + 2, 14, ease.out);
  const pout = progress(f, EXIT2 - 4, 8, ease.in);
  if (pin <= 0 || pout >= 1) return null;
  const G = 105 + f;
  const u = ufState(G);
  const b = ufPt(G, 0, PH / 2); // centro da borda de baixo (tela)
  const H = 64;
  const y = (1 - pin + pout) * -(H + 24);
  return (
    <div style={{position: 'absolute', left: b.x - 400, width: 800, top: b.y - 6, height: H + 40, overflow: 'hidden', display: 'flex', justifyContent: 'center'}}>
      <div
        style={{
          marginTop: 22,
          height: H,
          transform: `translateY(${y}px)`,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 14,
          padding: '0 30px 0 26px',
          borderRadius: H / 2,
          background: 'rgba(10,33,27,0.92)',
          border: `1.5px solid rgba(127,224,186,0.28)`,
          boxShadow: '0 24px 50px -20px rgba(0,0,0,0.8)',
          fontFamily: D,
          fontWeight: 600,
          fontSize: 30,
          letterSpacing: '-0.01em',
          color: brand.txt,
          whiteSpace: 'nowrap',
          boxSizing: 'border-box',
        }}
      >
        <span style={{width: 12, height: 12, borderRadius: '50%', background: brand.gold, flexShrink: 0}} />
        União Federal · exemplo ilustrativo
      </div>
    </div>
  );
};

export default function S2() {
  const f = useCurrentFrame();
  return (
    <Backdrop rings={ringsOpen(105 + f)}>
      <Camera keys={[{f: 0, s: 1}, {f: S2_DUR - 1, s: 1.05}]}>
        <AbsoluteFill style={{transform: `translateX(${driftS2(f)}px)`, perspective: WALL.persp, perspectiveOrigin: `${WALL.cx}px ${WALL.cy}px`}}>
          <div
            style={{
              position: 'absolute',
              left: WALL.cx,
              top: WALL.cy,
              width: 0,
              height: 0,
              transformStyle: 'preserve-3d',
              transform: `rotateX(${WALL.rx}deg) rotateY(${WALL.ry}deg) rotateZ(${WALL.rz}deg)`,
            }}
          >
            {OTHERS.map((p) => (
              <WallPoster key={p.slug} p={p} f={f} />
            ))}
          </div>
        </AbsoluteFill>
      </Camera>
      <ExampleChip f={f} />
      <FlyingPoster G={105 + f} />
      {/* coluna de texto fora da câmera: "Você" fica parado para a emenda com s3 */}
      <MonoTag f={f} y={300} inAt={4} outAt={TX_OUT} outDur={12}>
        Investir · Explorar
      </MonoTag>
      <Line baseline={470} size={128}>
        <MaskWord f={f} inAt={8}>
          Você
        </MaskWord>
        <MaskWord f={f} inAt={12} outAt={TX_OUT} outDur={12}>
          vê
        </MaskWord>
      </Line>
      <Line baseline={620} size={128}>
        <MaskWord f={f} inAt={16} outAt={TX_OUT + 2} outDur={12}>
          quem
        </MaskWord>
        <MaskWord f={f} inAt={20} outAt={TX_OUT + 2} outDur={12}>
          <BoxWord word="deve" q={s2BoxQ(f)} tail="." />
        </MaskWord>
      </Line>
      <MonoTag f={f} y={700} inAt={40} outAt={TX_OUT + 4} outDur={12}>
        Estados e municípios: sob consulta
      </MonoTag>
      <ClockSpark path={pathS2} off={SPARK_CLOCK.s2} spin={S2_SPIN} clicks={[CLICK2]} />
    </Backdrop>
  );
}
