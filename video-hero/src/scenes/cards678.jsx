// Cartões de s6/s7/s8: contrato → cartão de posição (um só objeto), painel e aviso da julIA.
import React from 'react';
import {useCurrentFrame} from 'remotion';
import {brand} from '../brand';
import {ease, progress, clamp01, settle} from '../lib/motion';
import {Icon} from '../lib/Kit';
import {DATA} from '../data';
import {
  D,
  M,
  OFF,
  G,
  Stage3D,
  groupPose,
  cardPose,
  Towers,
  Up,
  MaskWord,
  Chip,
  Node,
  Avatar,
  card,
  fmtBRL,
  SIG_AT,
  SIG_PATH,
  SIG,
  sigP,
  MARK,
  NODES,
  NODE_Y,
  RIDE,
  LAST,
  lastP,
} from './shared678';

const lerp = (a, b, t) => a + (b - a) * t;
const IVORY = 'rgba(243,239,231,';
const rgbaLerp = (a, b, t) => `rgba(${[0, 1, 2].map((i) => Math.round(lerp(a[i], b[i], t))).join(',')},${lerp(a[3], b[3], t).toFixed(3)})`;
export const lbl = {fontSize: 28, color: brand.txt2, lineHeight: '34px', letterSpacing: '-0.005em'};
const val = {fontSize: 32, fontWeight: 600, lineHeight: '40px', letterSpacing: '-0.015em'};
export const CHIP_W = {a: 372, b: 470};

/* ───────────── conteúdo do contrato (s6) ───────────── */
const ContractContent = ({T}) => {
  const f = T - OFF.s6;
  const o = (i) => 76 + i * 0.5; // saída: sobe por máscara, meio quadro de escalonamento
  const flip = progress(f, 62, 10, ease.inOut);
  const sp = sigP(T);
  const markP = progress(f, 60, 8, ease.out);
  const markS = f < 60 ? 0 : f < 68 ? lerp(1.6, 0.95, markP) : lerp(0.95, 1, progress(f, 68, 6, ease.inOut));
  const markOut = progress(f, o(6), 8, ease.in);
  const lineP = progress(f, 22, 20, ease.inOut);
  const cut = (i) => `inset(0 0 0 ${progress(f, o(i), 8, ease.in) * 100}%)`;
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 660, height: 840}}>
      {/* chip de status: vira por máscara vertical */}
      <Up f={f} at={2} outDur={8} outAt={o(0)} style={{position: 'absolute', left: 40, top: 40}}>
        <div style={{position: 'relative', width: lerp(CHIP_W.a, CHIP_W.b, flip), height: 48, borderRadius: 24, overflow: 'hidden'}}>
          <div style={{position: 'absolute', inset: 0, borderRadius: 24, border: `1.5px solid ${brand.goldLight}`, background: 'rgba(217,200,170,0.08)'}} />
          <div style={{position: 'absolute', inset: 0, background: brand.mint, clipPath: `inset(${(1 - flip) * 100}% 0 0 0)`}} />
          <div style={{position: 'absolute', left: 16, top: 0, height: 48, display: 'flex', alignItems: 'center', gap: 10, fontSize: 28, fontWeight: 600, color: brand.goldLight, whiteSpace: 'nowrap', letterSpacing: '-0.01em', transform: `translateY(${-flip * 100}%)`}}>
            <Icon name="clock" size={26} stroke={2.2} /> Aguardando assinatura
          </div>
          <div style={{position: 'absolute', left: 16, top: 0, height: 48, display: 'flex', alignItems: 'center', gap: 10, fontSize: 28, fontWeight: 600, color: brand.ink, whiteSpace: 'nowrap', letterSpacing: '-0.01em', transform: `translateY(${(1 - flip) * 100}%)`}}>
            <Icon name="check" size={26} stroke={2.6} /> Cessão assinada · via julIA
          </div>
        </div>
      </Up>
      <Up f={f} at={5} outDur={8} outAt={o(1)} style={{position: 'absolute', left: 40, top: 112}}>
        <div style={{fontSize: 40, fontWeight: 700, lineHeight: '50px', letterSpacing: '-0.025em'}}>Contrato de cessão parcial</div>
      </Up>
      {[
        ['Cessionária', DATA.investidora],
        ['Crédito', DATA.credito],
        ['Sua fração', DATA.aporteTxt2],
      ].map(([l, v], i) => (
        <Up key={l} f={f} at={8 + i * 3} outDur={8} outAt={o(2 + i)} style={{position: 'absolute', left: 40, top: 182 + i * 82}}>
          <div style={lbl}>{l}</div>
          <div style={{...val, marginTop: 2}}>{v}</div>
        </Up>
      ))}
      <div style={{position: 'absolute', left: 40, top: 440, height: 1.5, width: 580 * progress(f, 16, 18, ease.inOut), background: `${IVORY}0.16)`, clipPath: cut(4)}} />
      {['Certidões', 'Análise jurídica', 'Comunicação ao tribunal'].map((d, i) => (
        <Up key={d} f={f} at={17 + i * 3} outDur={8} outAt={o(5 + i)} style={{position: 'absolute', left: 40, top: 460 + i * 44}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 14, fontSize: 28, lineHeight: '36px', color: 'rgba(244,247,245,0.85)'}}>
            <Icon name="doc" size={28} color={brand.goldLight} stroke={1.8} /> {d}
          </div>
        </Up>
      ))}
      {[1, 0.72].map((w, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            left: 40,
            top: 604 + i * 20,
            height: 10,
            borderRadius: 5,
            width: 580 * w * progress(f, 24 + i * 3, 18, ease.out),
            background: `${IVORY}0.14)`,
            clipPath: cut(8 + i),
          }}
        />
      ))}
      {/* assinatura: o traço segue a faísca */}
      <svg
        viewBox="0 0 380 100"
        style={{position: 'absolute', left: SIG_AT.x, top: SIG_AT.y, width: 380, height: 100, overflow: 'visible', clipPath: `inset(-20px -20px -20px ${progress(f, o(10), 8, ease.in) * 400 - 20}px)`}}
      >
        <path
          d={SIG_PATH}
          fill="none"
          stroke={brand.goldLight}
          strokeWidth={5}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray={`${SIG.len} ${SIG.len}`}
          strokeDashoffset={SIG.len * (1 - sp)}
          opacity={sp > 0 ? 1 : 0}
        />
      </svg>
      <div style={{position: 'absolute', left: 40, top: 720, height: 2, width: 420 * lineP, background: `${IVORY}0.38)`, clipPath: cut(10)}} />
      <Up f={f} at={26} outDur={8} outAt={o(11)} style={{position: 'absolute', left: 40, top: 734}}>
        <div style={lbl}>{DATA.investidora}</div>
      </Up>
      {/* marca de confirmação da plataforma (o único overshoot do filme) */}
      {f >= 60 && (
        <div
          style={{
            position: 'absolute',
            left: MARK.lx - 52,
            top: MARK.ly - 52,
            width: 104,
            height: 104,
            borderRadius: '50%',
            background: brand.mint,
            boxShadow: '0 0 0 10px rgba(127,224,186,0.14), 0 18px 40px -12px rgba(127,224,186,0.6)',
            transform: `scale(${markS * (1 - markOut)}) rotate(${lerp(-8, 0, markP)}deg)`,
            opacity: clamp01((f - 59) / 2),
            display: 'grid',
            placeItems: 'center',
          }}
        >
          <svg viewBox="0 0 24 24" style={{width: 56, height: 56}} fill="none" stroke={brand.ink} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round">
            <path d="m5 12.5 4.5 4.5L19 7.5" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - progress(f, 61, 8, ease.out)} />
          </svg>
        </div>
      )}
    </div>
  );
};

/* ───────────── conteúdo do cartão de posição (s7/s8) ───────────── */
const LABELS = [
  ['Cessão', 'assinada'],
  ['Tribunal', 'comunicado'],
  ['Na fila de', 'pagamento'],
  ['Pagamento', 'estimado'],
];
export const nodeFillAt = [RIDE.t0, RIDE.t0 + 6, OFF.s8 + 14, LAST.t1];

const PositionContent = ({T}) => {
  const f = T - OFF.s7; // quadro local de s7 (passa de 105 em s8)
  const f8 = T - OFF.s8;
  const ride = clamp01((T - RIDE.t0) / (RIDE.t1 - RIDE.t0));
  const last = lastP(T);
  const paid = T >= LAST.t1;
  const states = NODES.map((_, i) => {
    if (i < 2) return T >= nodeFillAt[i] ? 'done' : 'todo';
    if (i === 2) return f8 >= 14 ? 'done' : T >= RIDE.t1 ? 'current' : 'todo';
    return paid ? 'done' : 'todo';
  });
  const pulse = T >= RIDE.t1 && f8 < 14 ? ((T - RIDE.t1) % 30) / 30 : 0;
  const flip = progress(T, LAST.t1, 10, ease.inOut);
  const trackIn = progress(f, 14, 20, ease.inOut);
  return (
    <div style={{position: 'absolute', left: 0, top: 0, width: 920, height: 420}}>
      <Up f={f} at={8} style={{position: 'absolute', left: 40, top: 40}}>
        <div style={{fontFamily: M, fontWeight: 500, fontSize: 28, lineHeight: '36px', letterSpacing: '0.14em', color: brand.mint}}>SUA FRAÇÃO</div>
      </Up>
      <Up f={f} at={9} style={{position: 'absolute', right: 40, top: 34}}>
        <Chip icon="check">Cessão assinada</Chip>
      </Up>
      <Up f={f} at={11} style={{position: 'absolute', left: 148, top: 114}}>
        <div style={{fontSize: 36, fontWeight: 700, lineHeight: '44px', letterSpacing: '-0.02em'}}>{DATA.credito}</div>
      </Up>
      <Up f={f} at={13} style={{position: 'absolute', left: 148, top: 166}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 10, ...lbl}}>
          <Icon name="pin" size={26} color={brand.txt2} /> {DATA.quemDeve}
        </div>
      </Up>
      {/* trilho: base fina (1→3) e tracejado (3→4) */}
      <div style={{position: 'absolute', left: NODES[0], top: NODE_Y - 2, height: 4, width: (NODES[2] - NODES[0]) * trackIn, borderRadius: 2, background: 'rgba(244,247,245,0.14)'}} />
      <div
        style={{
          position: 'absolute',
          left: NODES[2],
          top: NODE_Y - 2,
          height: 4,
          width: (NODES[3] - NODES[2]) * progress(f, 20, 20, ease.inOut),
          backgroundImage: `repeating-linear-gradient(90deg, ${brand.txt3} 0 14px, transparent 14px 26px)`,
        }}
      />
      {/* linha menta desenhada pela faísca */}
      <div style={{position: 'absolute', left: NODES[0], top: NODE_Y - 2, height: 4, width: (NODES[2] - NODES[0]) * ride, borderRadius: 2, background: brand.mint}} />
      <div style={{position: 'absolute', left: NODES[2], top: NODE_Y - 2, height: 4, width: (NODES[3] - NODES[2]) * last, borderRadius: 2, background: brand.mint}} />
      {NODES.map((x, i) => {
        const s = states[i];
        const fill = progress(T, nodeFillAt[i], 8, ease.out);
        const chk = progress(T, nodeFillAt[i] + 2, 8, ease.out);
        const nIn = progress(f, 14 + i * 3, 16, ease.out);
        const anchor = i === 0 ? 'left' : i === 3 ? 'right' : 'center';
        const lc = i === 3 && paid ? brand.mint : s === 'current' ? brand.mint : s === 'done' ? brand.txt : brand.txt2;
        const lstyle = {position: 'absolute', top: NODE_Y + 30, fontSize: 28, lineHeight: '34px', color: lc, textAlign: anchor, whiteSpace: 'nowrap'};
        if (anchor === 'left') lstyle.left = 40;
        else if (anchor === 'right') lstyle.right = 40;
        else {
          lstyle.left = x - 150;
          lstyle.width = 300;
        }
        return (
          <React.Fragment key={i}>
            <div style={{position: 'absolute', left: x - 17, top: NODE_Y - 17, transform: `scale(${nIn})`}}>
              <Node state={s} fill={fill} check={chk} pulse={i === 2 ? pulse : 0} />
            </div>
            <Up f={f} at={16 + i * 3} style={lstyle}>
              <div>{LABELS[i][0]}</div>
              {i === 3 ? (
                <div style={{position: 'relative', overflow: 'hidden', height: 34}}>
                  <div style={{transform: `translateY(${-flip * 100}%)`, color: brand.txt2}}>estimado</div>
                  <div style={{position: 'absolute', right: 0, top: 0, transform: `translateY(${(1 - flip) * 100}%)`, color: brand.mint}}>recebido</div>
                </div>
              ) : (
                <div>{LABELS[i][1]}</div>
              )}
            </Up>
          </React.Fragment>
        );
      })}
    </div>
  );
};

/* ───────────── o cartão que atravessa s5→s6→s7→s8 ───────────── */
const THUMB_A = {x: 556, y: 32, w: 64, h: 64, r: 16};
const THUMB_B = {x: 40, y: 104, w: 84, h: 112, r: 14};
export const MorphCard = ({T}) => {
  const cp = cardPose(T);
  const {box, m} = cp;
  const f = T - OFF.s6;
  const tIn = progress(f, 4, 20, ease.out);
  const th = {
    x: lerp(THUMB_A.x, THUMB_B.x, m),
    y: lerp(THUMB_A.y, THUMB_B.y, m),
    w: lerp(THUMB_A.w, THUMB_B.w, m),
    h: lerp(THUMB_A.h, THUMB_B.h, m),
    r: lerp(THUMB_A.r, THUMB_B.r, m),
  };
  return (
    <Stage3D O={cp.O} pose={cp.pose}>
      <div
        style={{
          position: 'absolute',
          left: cp.O.x + box.x,
          top: cp.O.y + box.y,
          width: box.w,
          height: box.h,
          borderRadius: lerp(32, 30, m),
          overflow: 'hidden',
          border: `1.5px solid ${rgbaLerp([127, 224, 186, 0.16], [217, 200, 170, 0.35], cp.ivory)}`,
          boxShadow: '0 40px 80px -30px rgba(0,0,0,0.6)',
          boxSizing: 'border-box',
          fontFamily: D,
          color: brand.txt,
        }}
      >
        <div style={{position: 'absolute', inset: 0, background: brand.card, opacity: 1 - cp.ivory}} />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: cp.ivory,
            background: `radial-gradient(120% 70% at 100% 0%, ${IVORY}0.10) 0%, ${IVORY}0) 60%), linear-gradient(170deg, ${IVORY}0.12), ${IVORY}0.07)), rgba(9,30,25,0.55)`,
          }}
        />
        {T < OFF.s6 + 96 && <ContractContent T={T} />}
        {T >= OFF.s7 && <PositionContent T={T} />}
        <div style={{position: 'absolute', left: th.x, top: th.y, clipPath: `inset(${(1 - tIn) * 100}% 0 0 0 round ${th.r}px)`, transform: `translateY(${(1 - tIn) * 30}px)`}}>
          <Towers w={th.w} h={th.h} radius={th.r} />
        </div>
      </div>
    </Stage3D>
  );
};

/* ───────────── painel: cabeçalho, indicadores e aviso da julIA ───────────── */
const fly = (f, delay, z0) => {
  const sp = settle(f, 30, delay);
  return {z: z0 * (1 - sp), o: clamp01((f - delay) / 6)};
};

export const Dashboard = ({T}) => {
  const f = T - OFF.s7;
  const f8 = T - OFF.s8;
  const hd = fly(f, 3, -500);
  const sa = fly(f, 6, -700);
  const sb = fly(f, 9, -600);
  const toastIn = progress(f, 60, 16, ease.out);
  const toastZ = lerp(-300, 0, toastIn);
  const toastOut = progress(f8, 10, 12, ease.in);
  const total = lerp(0, DATA.aporte, progress(f, 16, 50, ease.soft));
  const statLabel = (icon, text) => (
    <div style={{display: 'flex', alignItems: 'center', gap: 10, ...lbl}}>
      <Icon name={icon} size={26} color={brand.mint} /> {text}
    </div>
  );
  return (
    <Stage3D O={G} pose={groupPose(T)}>
      {/* (1) cabeçalho */}
      <div style={{position: 'absolute', left: 940, top: 100, width: 920, height: 100, transform: `translateZ(${hd.z}px)`, opacity: hd.o, fontFamily: D, color: brand.txt}}>
        <div style={{position: 'absolute', left: 0, top: 8, transform: `scale(${0.6 + 0.4 * progress(f, 4, 18, ease.out)})`}}>
          <Avatar size={84} />
        </div>
        <MaskWord f={f} inAt={9} style={{position: 'absolute', left: 104, top: 26, fontSize: 46, fontWeight: 700, lineHeight: 1, letterSpacing: '-0.025em'}}>
          Boa tarde, {DATA.primeiroNome}
        </MaskWord>
        <div
          style={{
            position: 'absolute',
            right: 0,
            top: 14,
            width: 72,
            height: 72,
            borderRadius: '50%',
            background: brand.mint,
            color: brand.ink,
            display: 'grid',
            placeItems: 'center',
            fontWeight: 700,
            fontSize: 28,
            transform: `scale(${progress(f, 8, 16, ease.out)})`,
          }}
        >
          {DATA.iniciais}
        </div>
      </div>
      {/* (2) Total aplicado */}
      <div style={{...card, position: 'absolute', left: 940, top: 224, width: 380, height: 220, borderRadius: 30, padding: '30px 32px', transform: `translateZ(${sa.z}px)`, opacity: sa.o}}>
        <Up f={f} at={12}>{statLabel('wallet', 'Total aplicado')}</Up>
        <div style={{marginTop: 14, fontSize: 52, fontWeight: 700, lineHeight: '60px', letterSpacing: '-0.025em', fontVariantNumeric: 'tabular-nums'}}>
          <MaskWord f={f} inAt={14}>{fmtBRL(total)}</MaskWord>
        </div>
        <Up f={f} at={18} style={{marginTop: 12}}>
          <div style={lbl}>1 fração de precatório</div>
        </Up>
      </div>
      {/* (3) Valor projetado no pagamento */}
      <div style={{...card, position: 'absolute', left: 1344, top: 224, width: 516, height: 220, borderRadius: 30, padding: '30px 32px', transform: `translateZ(${sb.z}px)`, opacity: sb.o}}>
        <Up f={f} at={18}>{statLabel('calendar', 'Valor projetado no pagamento')}</Up>
        <div style={{marginTop: 14, fontSize: 52, fontWeight: 700, lineHeight: '60px', letterSpacing: '-0.025em', fontVariantNumeric: 'tabular-nums'}}>
          <MaskWord f={f} inAt={20}>{DATA.projetadoTxt}</MaskWord>
        </div>
        <Up f={f} at={24} style={{marginTop: 12}}>
          <div style={lbl}>antes de impostos · pode variar</div>
        </Up>
      </div>
      {/* (5) aviso da julIA, na frente, logo abaixo do nó atual */}
      {f >= 60 && toastOut < 1 && (
        <div
          style={{
            position: 'absolute',
            left: 1200,
            top: 908,
            width: 660,
            height: 112,
            transform: `translateZ(${toastZ + 10}px)`,
            clipPath: `inset(-40px -40px -60px ${(1 - toastIn) * 100}%)`,
            overflow: 'visible',
          }}
        >
          <div style={{position: 'absolute', inset: 0, overflow: 'hidden', borderRadius: 24}}>
            <div
              style={{
                ...card,
                position: 'absolute',
                inset: 0,
                borderRadius: 24,
                background: '#143A32',
                borderLeft: `5px solid ${brand.mint}`,
                display: 'flex',
                alignItems: 'center',
                gap: 20,
                padding: '0 26px 0 22px',
                transform: `translateX(${toastOut * 104}%)`,
              }}
            >
              <Avatar size={64} ring />
              <div style={{lineHeight: 1.18}}>
                <div style={{fontSize: 28, fontWeight: 700, color: brand.mint}}>julIA</div>
                <div style={{fontSize: 30, fontWeight: 500, letterSpacing: '-0.01em'}}>Previsão de pagamento atualizada.</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </Stage3D>
  );
};
