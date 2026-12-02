// s8 · recebe — "Quando a União paga, você recebe." Cenário rotulado ANTES de o dinheiro se mover:
// a pílula dourada declara a condição, o último trecho da linha se completa, e o valor proporcional entra
// na conta julIA em branco neutro, sem pulo nem brilho, com as ressalvas legíveis.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {brand} from '../brand';
import {ease, progress, tween, clamp01} from '../lib/motion';
import {sparkAt, Icon} from '../lib/Kit';
import {DATA} from '../data';
import {
  D,
  OFF,
  ACC,
  accPose,
  P3,
  MERGE,
  LAST,
  SPARK_KEYS,
  TrackAurora,
  TrackCamera,
  TrackSpark,
  MonoTag,
  Line,
  MaskWord,
  BoxWord,
  Up,
  card,
  fmtBRL,
} from './shared678';
import {MorphCard, Dashboard, lbl} from './cards678';

const lerp = (a, b, t) => a + (b - a) * t;
const GOLD = brand.goldLight;
const EXIT = 122; // começo da saída (12 f até o último quadro, 134)

// Conta julIA (simulada): cartão 860x540, rotateY -4.
const Account = ({f, T}) => {
  const a = accPose(T);
  const out = progress(f, EXIT, 10, ease.in);
  const bal = tween(f, MERGE.t - OFF.s8, 40, 0, DATA.projetado, ease.soft);
  const caption = {...lbl, whiteSpace: 'nowrap'};
  if (f < 44) return null;
  return (
    <AbsoluteFill style={{perspective: P3, perspectiveOrigin: `${ACC.O.x}px ${ACC.O.y}px`}}>
      <div
        style={{
          ...card,
          position: 'absolute',
          left: ACC.x,
          top: ACC.y,
          width: ACC.w,
          height: ACC.h,
          borderRadius: 34,
          padding: 0,
          overflow: 'hidden',
          background: 'linear-gradient(160deg, #174C3E 0%, #10302A 70%)',
          transformOrigin: `${ACC.O.x - ACC.x}px ${ACC.O.y - ACC.y}px`,
          transform: `translate3d(0, ${a.ty}px, ${a.z - out * 700}px) rotateX(${a.rx}deg) rotateY(${a.ry}deg)`,
          opacity: clamp01((f - 44) / 6) * (1 - out),
          filter: out > 0 ? `blur(${out * 8}px)` : 'none',
          boxShadow: '0 60px 120px -40px rgba(0,0,0,0.75)',
        }}
      >
        {/* anel tênue, como no cartão de saldo do app */}
        <div style={{position: 'absolute', right: -170, top: -230, width: 620, height: 620, borderRadius: '50%', border: '1.5px solid rgba(127,224,186,0.10)', background: 'radial-gradient(circle, rgba(127,224,186,0.07) 0%, rgba(127,224,186,0) 65%)'}} />
        <Up f={f} at={50} style={{position: 'absolute', left: 32, top: 40}}>
          <div style={{fontSize: 30, lineHeight: '38px', color: brand.txt2}}>
            Saldo em conta · <span style={{color: GOLD}}>simulado</span>
          </div>
        </Up>
        <MaskWord
          f={f}
          inAt={53}
          style={{position: 'absolute', left: 32, top: 100, fontFamily: D, fontSize: 96, fontWeight: 700, lineHeight: 1, letterSpacing: '-0.03em', color: brand.txt, fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap'}}
        >
          {fmtBRL(bal)}
        </MaskWord>
        <div style={{position: 'absolute', left: 32, right: 32, top: 226, height: 1.5, background: 'rgba(244,247,245,0.10)', transformOrigin: 'left', transform: `scaleX(${progress(f, 52, 20, ease.inOut)})`}} />
        <Up f={f} at={56} dist={110} style={{position: 'absolute', left: 32, top: 250}}>
          <div style={{width: 796, height: 124, borderRadius: 22, background: 'rgba(7,26,21,0.38)', border: `1.5px solid ${brand.lineSoft}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 20, padding: '0 26px 0 22px'}}>
            <div style={{width: 68, height: 68, borderRadius: 18, background: brand.chip, color: brand.mint, display: 'grid', placeItems: 'center', flexShrink: 0}}>
              <Icon name="down" size={34} stroke={2.2} />
            </div>
            <div style={{flex: 1, minWidth: 0}}>
              <div style={{display: 'flex', alignItems: 'baseline', justifyContent: 'space-between'}}>
                <div style={{fontSize: 32, fontWeight: 700, letterSpacing: '-0.02em', whiteSpace: 'nowrap'}}>Pagamento de precatório</div>
                <div style={{fontSize: 38, fontWeight: 700, letterSpacing: '-0.02em', color: brand.mint, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums'}}>+ {DATA.projetadoTxt}</div>
              </div>
              <div style={{...lbl, marginTop: 4}}>proporcional à sua fração</div>
            </div>
          </div>
        </Up>
        <Up f={f} at={59} style={{position: 'absolute', left: 32, top: 402}}>
          <div style={caption}>inclui os {DATA.aporteTxt2} aportados · antes de impostos</div>
        </Up>
        <Up f={f} at={62} style={{position: 'absolute', left: 32, top: 442}}>
          <div style={caption}>prazo e valor reais podem variar</div>
        </Up>
      </div>
    </AbsoluteFill>
  );
};

// Token "+ R$ 1.299,60 · simulado": nasce do nó 4 e é carregado pela faísca até o saldo.
const TOKEN = {w: 486, h: 62};
const Token = ({f, T}) => {
  if (f < 40 || f > MERGE.t - OFF.s8 + 8) return null;
  const sp = sparkAt(SPARK_KEYS, T);
  const birth = progress(f, 40, 7, ease.out);
  const travel = progress(f, 44, 22, ease.inOut);
  const merge = progress(f, MERGE.t - OFF.s8, 7, ease.in);
  // no nascimento, o token fica acima do nó (canto direito na margem interna do cartão);
  // no voo, a faísca vai na ponta direita dele.
  const right = sp.x + lerp(30, -14, travel);
  const cy = sp.y + lerp(-58, 0, travel) + merge * 10;
  return (
    <div
      style={{
        position: 'absolute',
        left: right - TOKEN.w,
        top: cy - TOKEN.h / 2,
        width: TOKEN.w,
        height: TOKEN.h,
        transformOrigin: '92% 100%',
        transform: `scale(${lerp(0.35, 1, birth)})`,
        clipPath: `inset(${merge * 50}% 0 ${merge * 50}% ${(1 - birth) * 60}% round ${TOKEN.h / 2}px)`,
      }}
    >
      <div
        style={{
          width: '100%',
          height: '100%',
          borderRadius: TOKEN.h / 2,
          background: brand.mint,
          color: brand.ink,
          fontFamily: D,
          fontWeight: 700,
          fontSize: 36,
          letterSpacing: '-0.02em',
          display: 'grid',
          placeItems: 'center',
          whiteSpace: 'nowrap',
          boxShadow: '0 16px 40px -14px rgba(127,224,186,0.55)',
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        + {DATA.projetadoTxt} · simulado
      </div>
    </div>
  );
};

// Pílula dourada do cenário (camada de HUD desta cena, fora da câmera, canto superior direito).
const ScenarioPill = ({f}) => {
  const pin = progress(f, 2, 14, ease.out);
  const pout = progress(f, EXIT, 12, ease.in);
  return (
    <div style={{position: 'absolute', right: 60, top: 24, overflow: 'hidden', borderRadius: 30, clipPath: `inset(0 0 0 ${(1 - pin) * 100}% round 30px)`}}>
      <div
        style={{
          height: 60,
          boxSizing: 'border-box',
          display: 'flex',
          alignItems: 'center',
          gap: 14,
          padding: '0 28px 0 24px',
          borderRadius: 30,
          border: `1.5px solid ${GOLD}`,
          background: 'rgba(217,200,170,0.14)',
          fontFamily: D,
          fontWeight: 600,
          fontSize: 30,
          letterSpacing: '-0.01em',
          color: GOLD,
          whiteSpace: 'nowrap',
          transform: `translateY(${-pout * 110}%)`,
        }}
      >
        <span style={{width: 12, height: 12, borderRadius: '50%', background: GOLD, flexShrink: 0}} />
        Cenário simulado · se o pagamento sair no prazo estimado
      </div>
    </div>
  );
};

export default function S8() {
  const f = useCurrentFrame();
  const T = f + OFF.s8;
  const back = progress(f, 44, 22, ease.inOut);
  const out = progress(f, EXIT + 2, 10, ease.in);
  const q = progress(f, 68, 16, ease.inOut);
  const words = ['Quando', 'a', 'União', 'paga,'];
  return (
    <TrackAurora off={OFF.s8}>
      <TrackCamera off={OFF.s8}>
        {/* painel de s7 vira fundo: escurece, recua e desfoca */}
        <AbsoluteFill
          style={{
            transformOrigin: '1400px 560px',
            transform: `scale(${(1 - 0.1 * back) * (1 - 0.12 * out)})`,
            opacity: (1 - 0.65 * back) * (1 - out),
            filter: back > 0 ? `blur(${6 * back + 6 * out}px)` : 'none',
          }}
        >
          <Dashboard T={T} />
          <MorphCard T={T} />
        </AbsoluteFill>
        <Account f={f} T={T} />
      </TrackCamera>
      <Token f={f} T={T} />
      <MonoTag y={320} inAt={4} outAt={EXIT}>Conta julia</MonoTag>
      <Line baseline={440} size={72} style={{columnGap: '0.24em'}}>
        {words.map((w, i) => (
          <MaskWord key={w} inAt={8 + i * 4} outAt={EXIT}>
            {w}
          </MaskWord>
        ))}
      </Line>
      <Line baseline={600} size={120}>
        <MaskWord inAt={58} outAt={EXIT}>você</MaskWord>
        <MaskWord inAt={62} outAt={EXIT}>
          <BoxWord word="recebe" q={q} />.
        </MaskWord>
      </Line>
      <ScenarioPill f={f} />
      <TrackSpark off={OFF.s8} />
    </TrackAurora>
  );
}
