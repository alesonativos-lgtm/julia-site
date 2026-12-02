// Cena s4 — "10 verificações jurídicas." (10,5 s → 14 s, 105 quadros). Ver STORYBOARD.json → s4-verificacoes.
// A única cena clara. Entra por um círculo que abre a partir do botão "Ver detalhes" de s3 (s3 fica
// congelada por baixo nos primeiros 26 quadros); o cabeçalho do cartão escapa do círculo e encolhe
// até virar a miniatura no centro do anel de 10 verificações.
import React from 'react';
import {AbsoluteFill, Freeze, useCurrentFrame} from 'remotion';
import {brand} from '../brand';
import {ease, progress, mix} from '../lib/motion';
import {Camera, CircleWipe} from '../lib/Camera';
import {Aurora} from '../lib/Kit';
import S3 from './S3';
import {
  D, M, lerp, CROP, lerpCrop, PosterWin, Mask, Line, MonoTag, SparkX, DrawCheck, camInv,
  S3_DUR, s3Cam, s3Screen, CARD, S3_TILT, BTN, S3_SPARK_BTN,
  S4_CAM, s4Cam, RING, THUMB4, STAMP, S4_SPARK_REST,
} from './s345';

const EM = '#096647'; // esmeralda escura (texto/traço na cena clara)
const EM2 = '#14A070'; // esmeralda do nó confirmado
const INK = '#0E1417';
const NF = [20, 25, 29, 34, 38, 43, 47, 52, 56, 61]; // a faísca confirma um nó em cada um destes quadros
const nodeAt = (deg) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return {x: RING.cx + RING.r * Math.cos(a), y: RING.cy + RING.r * Math.sin(a)};
};
// quanto do anel (graus a partir das 12h, sentido horário) a faísca já percorreu
const ringDeg = (f) => {
  if (f <= NF[0]) return 0;
  for (let i = 0; i < NF.length - 1; i++) {
    if (f <= NF[i + 1]) return 36 * i + 36 * ease.inOut((f - NF[i]) / (NF[i + 1] - NF[i]));
  }
  return 324 + 36 * ease.inOut(Math.min(1, (f - 61) / 6)); // f61-67 o traço fecha
};
const LAST = S3_DUR - 1;

// Miniatura do pôster: nasce exatamente como o cabeçalho de s3 (mesma câmera, mesma inclinação)
// e pousa no centro do anel, já dentro da câmera de s4.
const Thumb = ({f}) => {
  const p = progress(f, 0, 20, ease.inOut);
  const c4 = s4Cam(f);
  const cs = lerp(s3Cam(LAST).s, c4.s, p);
  const cr = lerp(0, c4.r, p);
  const ry = lerp(-3, 0, p);
  const x = lerp(CARD.x, THUMB4.x, p);
  const y = lerp(CARD.y, THUMB4.y, p);
  const w = lerp(CARD.w, THUMB4.w, p);
  const h = lerp(CARD.header, THUMB4.h, p);
  const rt = lerp(32, 20, p);
  const rb = lerp(0, 20, p);
  const pill = 1 - progress(f, 0, 7, ease.in);
  // varredura: duas passadas enquanto os nós são confirmados
  const scanT = f >= 20 && f < 60 ? ((f - 20) % 20) / 20 : -1;
  return (
    <AbsoluteFill style={{transformOrigin: '960px 540px', transform: `rotate(${cr}deg) scale(${cs})`}}>
      <AbsoluteFill style={{perspective: S3_TILT.d, perspectiveOrigin: `${S3_TILT.px}px ${S3_TILT.py}px`}}>
        <AbsoluteFill style={{transformOrigin: `${S3_TILT.ox}px ${S3_TILT.oy}px`, transform: `rotateY(${ry}deg)`}}>
          <div style={{position: 'absolute', left: x, top: y, boxShadow: `0 30px 60px -28px rgba(9,60,40,${0.5 * p})`, borderRadius: `${rt}px ${rt}px ${rb}px ${rb}px`}}>
            <PosterWin w={w} h={h} crop={lerpCrop(CROP.header, CROP.tall, p)} radius={`${rt}px ${rt}px ${rb}px ${rb}px`}>
              {pill > 0 && (
                <div style={{position: 'absolute', left: 24, top: 24, clipPath: `inset(0 ${(1 - pill) * 100}% 0 0 round 26px)`}}>
                  <div style={{height: 52, padding: '0 22px', borderRadius: 26, background: 'rgba(7,26,21,0.78)', display: 'flex', alignItems: 'center', fontFamily: D, fontSize: 28, fontWeight: 600, color: brand.txt, whiteSpace: 'nowrap'}}>
                    Exemplo ilustrativo
                  </div>
                </div>
              )}
              {scanT >= 0 && (
                <div style={{position: 'absolute', left: 0, right: 0, top: scanT * h - 70, height: 72}}>
                  <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(221,243,230,0) 0%, rgba(221,243,230,0.42) 100%)'}} />
                  <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 3, background: EM2, boxShadow: `0 0 14px ${EM2}`}} />
                </div>
              )}
            </PosterWin>
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Node = ({i, f}) => {
  const at = nodeAt(36 * i);
  const t = NF[i];
  const fill = progress(f, t, 6, ease.out);
  const chk = progress(f, t + 1, 8, ease.out);
  const pop = f >= t ? Math.sin(Math.PI * Math.min(1, (f - t) / 10)) * 0.12 : 0;
  return (
    <div
      style={{
        position: 'absolute',
        left: at.x - 28,
        top: at.y - 28,
        width: 56,
        height: 56,
        borderRadius: '50%',
        boxSizing: 'border-box',
        border: `2px solid ${EM}`,
        background: '#FBF9F3',
        transform: `scale(${1 + pop})`,
        display: 'grid',
        placeItems: 'center',
        overflow: 'hidden',
      }}
    >
      <div style={{position: 'absolute', inset: -2, borderRadius: '50%', background: EM2, transform: `scale(${fill})`}} />
      <DrawCheck p={chk} size={30} color="#FFFFFF" stroke={3} style={{position: 'relative'}} />
    </div>
  );
};

// Contador mono "03/10": o número rola para cima a cada confirmação.
const Counter = ({f}) => {
  const n = NF.filter((t) => f >= t).length;
  const t = n > 0 ? progress(f, NF[n - 1], 5, ease.out) : 1;
  const pad = (v) => String(v).padStart(2, '0');
  const inP = progress(f, 12, 18, ease.out);
  return (
    <div style={{position: 'absolute', left: RING.cx - 100, top: 745 - 18, width: 200, height: 36, overflow: 'hidden', fontFamily: M, fontWeight: 500, fontSize: 28, lineHeight: '36px', letterSpacing: '0.12em', color: EM}}>
      <div style={{display: 'flex', justifyContent: 'center', transform: `translateY(${(1 - inP) * 110}%)`}}>
        <span style={{position: 'relative', display: 'inline-block', width: '2.6ch', height: 36, overflow: 'hidden'}}>
          {n > 0 && <span style={{position: 'absolute', left: 0, top: 0, transform: `translateY(${-t * 100}%)`}}>{pad(n - 1)}</span>}
          <span style={{position: 'absolute', left: 0, top: 0, transform: `translateY(${n > 0 ? (1 - t) * 100 : 0}%)`}}>{pad(n)}</span>
        </span>
        <span>/10</span>
      </div>
    </div>
  );
};

export default function S4({hideThumb = false, hideSpark = false}) {
  const f = useCurrentFrame();
  const btnC = s3Screen(BTN.x + BTN.w / 2, BTN.y + BTN.h / 2, LAST);
  const deg = ringDeg(f);

  // carimbo "Análise jurídica concluída"
  const STAMP_F = 74;
  const stampS = 1.25 - 0.25 * progress(f, STAMP_F, 8, ease.out);

  // faísca (coordenadas dentro da câmera de s4)
  const sp0Screen = s3Screen(S3_SPARK_BTN.x, S3_SPARK_BTN.y, LAST);
  const sp0 = camInv(s4Cam(0), sp0Screen.x, sp0Screen.y);
  const top = nodeAt(0);
  const keys = [
    {f: 0, x: sp0.x, y: sp0.y},
    {f: 5, x: sp0.x, y: sp0.y},
    {f: NF[0], x: top.x, y: top.y, arc: 200},
  ];
  for (let k = NF[0] + 1; k <= 67; k++) {
    const p = nodeAt(ringDeg(k));
    keys.push({f: k, x: p.x, y: p.y});
  }
  keys.push({f: STAMP_F, x: S4_SPARK_REST.x, y: S4_SPARK_REST.y, arc: -170});
  const tone = progress(f, 2, 12, ease.inOut);

  return (
    <AbsoluteFill>
      {f < 27 && (
        <Freeze frame={LAST}>
          <S3 hideHeader hideSpark />
        </Freeze>
      )}
      <CircleWipe frames={26} origin={[btnC.x, btnC.y]}>
        <Aurora
          tone="light"
          rings={[{x: RING.cx, y: RING.cy, r: 300, w: 240, a: 0.34}]}
          lines={[{x: RING.cx, y: RING.cy, r: 372, color: '9, 102, 71', a: 0.2, delay: -100}]}
        >
          <Camera keys={S4_CAM}>
            {/* ── esquerda ── */}
            <MonoTag p={progress(f, 8, 18, ease.out)} color={EM} style={{top: 200}}>
              Antes de chegar à julIA
            </MonoTag>
            <div
              style={{
                position: 'absolute',
                left: 108,
                top: 470,
                width: 412,
                height: 136,
                borderRadius: 10,
                background: '#BFEBD3',
                transformOrigin: 'left center',
                transform: `scaleX(${progress(f, 14, 16, ease.inOut)})`,
              }}
            />
            <Line baseline={590} size={400} weight={700} color={EM} style={{letterSpacing: '-0.05em'}}>
              <Mask p={progress(f, 14, 16, ease.out)}>10</Mask>
            </Line>
            <Line baseline={720} size={112} color={INK}>
              <Mask p={progress(f, 10, 24, ease.out)}>verificações</Mask>
            </Line>
            <Line baseline={838} size={112} color={INK}>
              <Mask p={progress(f, 16, 24, ease.out)}>jurídicas.</Mask>
            </Line>
            <div
              style={{
                position: 'absolute',
                left: 120,
                top: 897,
                width: 4,
                height: 44,
                borderRadius: 2,
                background: EM2,
                transformOrigin: 'center top',
                transform: `scaleY(${progress(f, 38, 12, ease.out)})`,
              }}
            />
            <Line x={144} baseline={930} size={32} weight={600} color={INK} style={{letterSpacing: '0em'}}>
              <Mask p={progress(f, 40, 16, ease.out)}>Mesmo aprovado, todo crédito tem riscos.</Mask>
            </Line>

            {/* ── anel de 10 verificações ── */}
            <svg style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, overflow: 'visible'}}>
              <circle cx={RING.cx} cy={RING.cy} r={RING.r} fill="none" stroke="rgba(9,102,71,0.22)" strokeWidth={2} />
              <circle
                cx={RING.cx}
                cy={RING.cy}
                r={RING.r}
                fill="none"
                stroke={EM}
                strokeWidth={3}
                pathLength={360}
                strokeDasharray={`${deg} 360`}
                transform={`rotate(-90 ${RING.cx} ${RING.cy})`}
                opacity={deg > 0 ? 1 : 0}
              />
            </svg>
            {NF.map((_, i) => (
              <Node key={i} i={i} f={f} />
            ))}
            <Counter f={f} />
            {f >= STAMP_F && (
              <div
                style={{
                  position: 'absolute',
                  left: STAMP.cx,
                  top: STAMP.cy,
                  transform: `translate(-50%, -50%) scale(${stampS})`,
                  height: 68,
                  padding: '0 30px 0 24px',
                  borderRadius: 34,
                  background: '#DDF3E6',
                  border: '1.5px solid rgba(9,102,71,0.28)',
                  boxShadow: '0 18px 36px -22px rgba(9,102,71,0.55)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  fontFamily: D,
                  fontSize: 30,
                  fontWeight: 600,
                  color: EM,
                  whiteSpace: 'nowrap',
                }}
              >
                <DrawCheck p={progress(f, STAMP_F + 1, 8, ease.out)} size={30} color={EM} stroke={2.8} />
                Análise jurídica concluída
              </div>
            )}
          </Camera>
        </Aurora>
      </CircleWipe>

      {!hideThumb && <Thumb f={f} />}

      {!hideSpark && (
        <Camera keys={S4_CAM}>
          <SparkX
            keys={keys}
            clicks={[STAMP_F]}
            spin0={LAST * 2.2}
            color={mix(brand.mint, EM2, tone)}
            core={mix('#F4FFF9', EM, tone)}
            glow={`rgba(20,160,112,${0.3 + 0.15 * tone})`}
          />
        </Camera>
      )}
    </AbsoluteFill>
  );
}
