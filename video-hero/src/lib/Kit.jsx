// Kit do filme da julIA: fundo, faísca-cursor, tipografia cinética e peças da interface do app.
// Tudo é determinístico (depende só do frame). As cenas ficam dentro de <Sequence>, então
// useCurrentFrame() já devolve o frame RELATIVO ao começo da cena.
import React, {useContext} from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame} from 'remotion';
import {brand} from '../brand';
import {ease, progress, tween, clamp01} from './motion';
import {LOGO} from './logoPaths';
import {VCtx, useVSpark} from '../vertical/ctx';
import {VBackdrop} from '../vertical/VAurora';

const D = brand.fonts.display;
const M = brand.fonts.mono;

/* ───────────────────────── formatação pt-BR ───────────────────────── */
export const num = (v, dec = 0) =>
  Number(v).toLocaleString('pt-BR', {minimumFractionDigits: dec, maximumFractionDigits: dec});
export const brl = (v, dec = 2) => `R$ ${num(v, dec)}`;

// Número que conta, com formatação própria: <Count to={1000} format={(v) => brl(v, 0)} />
export const Count = ({from = 0, to = 100, delay = 0, dur = 50, format = (v) => num(v), style}) => {
  const f = useCurrentFrame();
  const v = tween(f, delay, dur, from, to, ease.soft);
  return <span style={{fontVariantNumeric: 'tabular-nums', ...style}}>{format(v)}</span>;
};

/* ───────────────────────── fundo: aurora de anéis ───────────────────────── */
// Anéis de luz desfocados que derivam devagar (a assinatura da referência).
// rings: [{x, y, r, w, color, a, dx, dy, dr}]  — x/y centro em px, r raio, w espessura da faixa,
// a opacidade, dx/dy/dr deriva por frame. Passe `lines` para círculos finos de 1px.
const RING_PRESETS = {
  a: [
    {x: 1540, y: 1180, r: 640, w: 150, color: '53, 192, 139', a: 0.5, dx: -0.5, dy: -0.35, dr: 0.25},
    {x: 240, y: -80, r: 520, w: 130, color: '127, 224, 186', a: 0.22, dx: 0.3, dy: 0.2, dr: 0.15},
  ],
  b: [
    {x: 380, y: 1220, r: 700, w: 170, color: '53, 192, 139', a: 0.5, dx: 0.45, dy: -0.3, dr: 0.2},
    {x: 1760, y: 120, r: 460, w: 120, color: '184, 164, 136', a: 0.2, dx: -0.3, dy: 0.2, dr: 0.12},
  ],
  c: [
    {x: 960, y: 1420, r: 820, w: 190, color: '53, 192, 139', a: 0.55, dx: 0, dy: -0.4, dr: 0.3},
    {x: 960, y: 540, r: 300, w: 90, color: '127, 224, 186', a: 0.16, dx: 0, dy: 0, dr: 0.5},
  ],
};
export const Aurora = ({preset = 'a', rings, lines = [], tone = 'dark', children}) => {
  const f = useCurrentFrame();
  const rs = rings || RING_PRESETS[preset] || RING_PRESETS.a;
  // Versão vertical (src/vertical): fundo desenhado no quadro 9:16. Sem VCtx (filme horizontal) nada muda.
  const v = useContext(VCtx);
  if (v) {
    if (v.mode === 'spark') return <AbsoluteFill>{children}</AbsoluteFill>;
    const T = v.T || {s: 1, tx: 0, ty: 0};
    const bg = (
      <div
        style={{
          position: 'absolute',
          left: -T.tx / T.s,
          top: -T.ty / T.s,
          width: 1080,
          height: 1920,
          transformOrigin: '0 0',
          transform: `scale(${1 / T.s})`,
          visibility: 'visible',
        }}
      >
        <VBackdrop f={f} rings={rs} lines={lines} tone={tone} lightT={v.lightT} />
      </div>
    );
    // v.clip: o fundo fica preso ao quadro da cena (as transições por empurrão/recorte batem com o conteúdo)
    if (v.mode === 'bg') return v.clip ? <AbsoluteFill style={{overflow: 'hidden'}}>{bg}</AbsoluteFill> : bg;
    // 'fg': o fundo vertical também vai na metade (opaco), para cobrir a cena de baixo nas transições
    // (s3 congelada sob o círculo de s4, s4 sob o empurrão de s5), como no filme horizontal.
    return (
      <AbsoluteFill style={{overflow: v.mode === 'fg' && !v.unclip ? 'hidden' : 'visible'}}>
        {bg}
        {children}
      </AbsoluteFill>
    );
  }
  const base =
    tone === 'light'
      ? `radial-gradient(90% 80% at 12% 50%, ${brand.creamMint} 0%, rgba(221,243,230,0) 60%), linear-gradient(180deg, #FBF9F3, ${brand.cream})`
      : `radial-gradient(110% 80% at 50% 118%, rgba(53,192,139,0.55) 0%, rgba(53,192,139,0) 60%), linear-gradient(180deg, ${brand.bgDeep} 0%, ${brand.bg} 48%, #0E3A2E 100%)`;
  return (
    <AbsoluteFill style={{background: base, overflow: 'hidden'}}>
      {rs.map((r, i) => {
        const R = r.r + (r.dr || 0) * f;
        const inner = Math.max(0, R - r.w);
        const outer = R + r.w;
        const col = tone === 'light' ? '53, 192, 139' : r.color;
        const a = tone === 'light' ? r.a * 0.5 : r.a;
        const cx = r.x + (r.dx || 0) * f;
        const cy = r.y + (r.dy || 0) * f;
        // Filete nítido no meio da faixa de luz: dá definição ao anel (como na referência).
        const rim = (
          <div
            key={`rim${i}`}
            style={{
              position: 'absolute',
              left: cx - R,
              top: cy - R,
              width: R * 2,
              height: R * 2,
              borderRadius: '50%',
              border: `1.5px solid rgba(${tone === 'light' ? '9, 102, 71' : '160, 236, 205'}, ${Math.min(0.34, a * 0.55)})`,
              boxShadow: `0 0 18px rgba(${col}, ${a * 0.35})`,
            }}
          />
        );
        return [
          rim,
          <div
            key={i}
            style={{
              position: 'absolute',
              left: r.x + (r.dx || 0) * f - outer,
              top: r.y + (r.dy || 0) * f - outer,
              width: outer * 2,
              height: outer * 2,
              borderRadius: '50%',
              background: `radial-gradient(circle closest-side, rgba(${col},0) ${(inner / outer) * 100}%, rgba(${col},${a}) ${(R / outer) * 100}%, rgba(${col},0) 100%)`,
            }}
          />,
        ].reverse();
      })}
      {tone !== 'light' && (
        <div style={{position: 'absolute', inset: 0, pointerEvents: 'none', background: 'radial-gradient(120% 95% at 50% 45%, rgba(0,0,0,0) 55%, rgba(3,14,11,0.55) 100%)'}} />
      )}
      {lines.map((l, i) => {
        const p = progress(f, l.delay || 0, l.dur || 40, ease.inOut);
        const R = l.r * (0.86 + 0.14 * p) + (l.dr || 0) * f;
        return (
          <div
            key={`l${i}`}
            style={{
              position: 'absolute',
              left: l.x - R,
              top: l.y - R,
              width: R * 2,
              height: R * 2,
              borderRadius: '50%',
              border: `1.5px solid rgba(${l.color || '127, 224, 186'}, ${(l.a ?? 0.35) * p})`,
            }}
          />
        );
      })}
      {children}
    </AbsoluteFill>
  );
};

/* ───────────────────────── faísca-cursor ───────────────────────── */
// Posição interpolada entre keyframes [{f, x, y, s?}] com easing de câmera e um leve arco.
export const sparkAt = (keys, f) => {
  if (f <= keys[0].f) return {x: keys[0].x, y: keys[0].y, s: keys[0].s ?? 1};
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (f <= b.f) {
      const t = ease.inOut(clamp01((f - a.f) / Math.max(1, b.f - a.f)));
      const arc = Math.sin(Math.PI * t) * (b.arc ?? 0);
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.hypot(dx, dy) || 1;
      return {
        x: a.x + dx * t + (-dy / len) * arc,
        y: a.y + dy * t + (dx / len) * arc,
        s: (a.s ?? 1) + ((b.s ?? 1) - (a.s ?? 1)) * t,
      };
    }
  }
  const k = keys[keys.length - 1];
  return {x: k.x, y: k.y, s: k.s ?? 1};
};

const STAR = 'M12 0c.9 7.2 4.8 11.1 12 12-7.2.9-11.1 4.8-12 12-.9-7.2-4.8-11.1-12-12 7.2-.9 11.1-4.8 12-12z';

// A faísca que conduz o olhar e faz o papel de cursor.
// keys: [{f, x, y, s, arc}]  ·  clicks: [frame, ...] (onda de clique na posição daquele frame)
// `from`/`to` controlam quando ela existe na cena (entra e sai escalando, sem fade).
export const Spark = ({keys, clicks = [], size: size0 = 40, color = brand.mint, from = 0, to = 1e9}) => {
  const f = useCurrentFrame();
  const vs = useVSpark(); // versão vertical: reposiciona a faísca no quadro 9:16 (null no filme horizontal)
  if (vs && vs.hide) return null;
  if (f < from || f > to + 10) return null;
  const P = vs ? (p) => ({...p, ...vs.place(p)}) : (p) => p;
  const inP = progress(f, from, 14, ease.out);
  const outP = 1 - progress(f, to, 10, ease.in);
  const here = P(sparkAt(keys, f));
  const size = size0 * (here.k ?? 1);
  const click = clicks.reduce((m, c) => (f >= c && f < c + 8 ? Math.max(m, 1 - (f - c) / 8) : m), 0);
  const sc = here.s * inP * outP * (1 - click * 0.28);
  const trail = [2, 4, 6, 8].map((d) => ({...P(sparkAt(keys, f - d)), d}));
  return (
    <AbsoluteFill style={{pointerEvents: 'none', ...(vs ? {visibility: 'visible'} : {})}}>
      {trail.map((t) => (
        <div
          key={t.d}
          style={{
            position: 'absolute',
            left: t.x - 5,
            top: t.y - 5,
            width: 10,
            height: 10,
            borderRadius: '50%',
            background: color,
            opacity: (0.42 - t.d * 0.045) * inP * outP * Math.min(1, Math.hypot(t.x - here.x, t.y - here.y) / 14),
            transform: `scale(${1 - t.d * 0.08})`,
          }}
        />
      ))}
      {clicks.map((c) => {
        if (f < c || f > c + 18) return null;
        const p = progress(f, c, 18, ease.out);
        const at = P(sparkAt(keys, c));
        return (
          <div
            key={c}
            style={{
              position: 'absolute',
              left: at.x - 46,
              top: at.y - 46,
              width: 92,
              height: 92,
              borderRadius: '50%',
              border: `2.5px solid ${color}`,
              opacity: 1 - p,
              transform: `scale(${0.3 + p * 1.1})`,
            }}
          />
        );
      })}
      <svg
        viewBox="0 0 24 24"
        style={{
          position: 'absolute',
          left: here.x - size / 2,
          top: here.y - size / 2,
          width: size,
          height: size,
          transform: `scale(${sc}) rotate(${f * 2.2}deg)`,
          filter: `drop-shadow(0 0 ${size * 0.35}px ${color}) drop-shadow(0 0 ${size * 0.9}px rgba(127,224,186,0.55))`,
          overflow: 'visible',
        }}
      >
        <path d={STAR} fill="#F4FFF9" />
      </svg>
    </AbsoluteFill>
  );
};

/* ───────────────────────── tipografia cinética ───────────────────────── */
// Frase revelada palavra por palavra por máscara. Marque UMA palavra forte com *asteriscos*.
// Use \n para quebrar linha.  em: 'box' (caixa menta, texto escuro) | 'color' (menta) | 'serif' (itálico dourado)
export const Phrase = ({
  text,
  delay = 0,
  size = 112,
  gap = 3,
  dur = 22,
  light = 300,
  bold = 700,
  color = brand.txt,
  emColor = brand.mint,
  em = 'box',
  align = 'left',
  lineHeight = 1.06,
  style,
}) => {
  const f = useCurrentFrame();
  let wi = 0;
  const lines = text.split('\n');
  return (
    <div style={{fontFamily: D, fontSize: size, fontWeight: light, lineHeight, letterSpacing: '-0.035em', color, ...style}}>
      {lines.map((ln, li) => {
        const toks = [...ln.matchAll(/\*([^*]+)\*([.,?!:;]*)|(\S+)/g)];
        return (
          <div
            key={li}
            style={{display: 'flex', flexWrap: 'wrap', columnGap: '0.26em', justifyContent: align === 'center' ? 'center' : 'flex-start'}}
          >
            {toks.map((m, ti) => {
              const d = delay + wi++ * gap;
              const p = progress(f, d, dur, ease.out);
              const isEm = m[1] !== undefined;
              const word = isEm ? m[1] : m[3];
              const tail = isEm ? m[2] : '';
              let inner = word;
              if (isEm && em === 'box') {
                const q = progress(f, d + 6, 16, ease.inOut);
                inner = (
                  <span style={{position: 'relative', display: 'inline-block', fontWeight: bold, padding: '0 0.16em', margin: '0 -0.04em'}}>
                    <span
                      style={{
                        position: 'absolute',
                        inset: '0.1em 0 0.04em 0',
                        background: emColor,
                        borderRadius: '0.12em',
                        transformOrigin: 'left center',
                        transform: `scaleX(${q})`,
                      }}
                    />
                    <span style={{position: 'relative', color: q > 0.5 ? brand.ink : color}}>{word}</span>
                  </span>
                );
              } else if (isEm && em === 'color') {
                inner = <span style={{fontWeight: bold, color: emColor}}>{word}</span>;
              } else if (isEm && em === 'serif') {
                inner = (
                  <span style={{fontFamily: brand.fonts.serif, fontStyle: 'italic', fontWeight: 400, color: emColor, fontSize: '1.14em', letterSpacing: '-0.01em'}}>
                    {word}
                  </span>
                );
              }
              return (
                <span key={ti} style={{display: 'inline-block', overflow: 'hidden', paddingBottom: '0.16em', marginBottom: '-0.16em', paddingTop: '0.06em', marginTop: '-0.06em'}}>
                  <span style={{display: 'inline-block', transform: `translateY(${(1 - p) * 112}%)`, willChange: 'transform'}}>
                    {inner}
                    {tail}
                  </span>
                </span>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};

// Rótulo mono pequeno em caixa alta (escala e "linguagem de sistema").
export const Tag = ({children, delay = 0, color = brand.mint, size = 22, style}) => {
  const f = useCurrentFrame();
  const p = progress(f, delay, 18, ease.out);
  return (
    <div style={{overflow: 'hidden', ...style}}>
      <div style={{fontFamily: M, fontSize: size, letterSpacing: '0.16em', textTransform: 'uppercase', color, transform: `translateY(${(1 - p) * 110}%)`}}>
        {children}
      </div>
    </div>
  );
};

// Aviso fixo de valores ilustrativos. Fica por cima de todas as cenas com interface.
export const Disclaimer = ({text = 'Simulação · valores ilustrativos', tone = 'dark'}) => (
  <div
    style={{
      position: 'absolute',
      left: brand.safe.side,
      bottom: 44,
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      fontFamily: M,
      fontSize: 20,
      letterSpacing: '0.12em',
      textTransform: 'uppercase',
      color: tone === 'light' ? '#3C5A4F' : brand.txt2,
    }}
  >
    <span style={{width: 8, height: 8, borderRadius: '50%', background: brand.gold}} />
    {text}
  </div>
);

/* ───────────────────────── logo ───────────────────────── */
// Wordmark oficial. `p` (0→1) revela da esquerda para a direita por máscara.
export const Logo = ({w = 420, p = 1, primary, accent, style}) => {
  const [, , vw, vh] = LOGO.viewBox.split(' ').map(Number);
  return (
    <svg viewBox={LOGO.viewBox} style={{width: w, height: (w * vh) / vw, clipPath: `inset(0 ${(1 - p) * 100}% 0 0)`, ...style}}>
      {LOGO.groups.map((g) => (
        <g key={g.name} fill={g.name === 'primary' ? primary || g.fill : accent || g.fill}>
          {g.paths.map((d, i) => (
            <path key={i} d={d} />
          ))}
        </g>
      ))}
    </svg>
  );
};

/* ───────────────────────── ícones (traço fino, 24x24) ───────────────────────── */
const ICONS = {
  wallet: 'M3 7a2 2 0 0 1 2-2h13v4M3 7v10a2 2 0 0 0 2 2h14a1 1 0 0 0 1-1v-3M3 7h16a1 1 0 0 1 1 1v3m0 0h-4a2 2 0 0 0 0 4h4m0-4v4',
  trend: 'M3 17l6-6 4 4 8-8M15 7h6v6',
  calendar: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4M8 14h2M12 14h2M8 17h2',
  layers: 'M12 3 3 8l9 5 9-5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5',
  search: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM20 20l-4-4',
  heart: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z',
  landmark: 'M3 21h18M5 21V10m4 11V10m6 11V10m4 11V10M2 10l10-6 10 6',
  check: 'm5 12 5 5 9-10',
  arrow: 'M7 17 17 7M9 7h8v8',
  right: 'M4 12h15M13 6l6 6-6 6',
  bell: 'M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20a2 2 0 0 0 4 0',
  pin: 'M12 21s-6-5.4-6-10a6 6 0 0 1 12 0c0 4.6-6 10-6 10zM12 9a2 2 0 1 0 0 4 2 2 0 0 0 0-4z',
  clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 7v5l3 2',
  grid: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  shield: 'M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6zM8.5 12l2.5 2.5 4.5-5',
  doc: 'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M9 13h6M9 17h6',
  down: 'M12 4v14M6 12l6 6 6-6',
  coins: 'M9 5a5 5 0 1 0 0 10A5 5 0 0 0 9 5zM15.5 9.2a5 5 0 1 1-3.3 9.3',
};
export const Icon = ({name, size = 28, color = 'currentColor', stroke = 1.8, style}) => (
  <svg viewBox="0 0 24 24" style={{width: size, height: size, flexShrink: 0, ...style}} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
    <path d={ICONS[name] || ICONS.check} />
  </svg>
);

/* ───────────────────────── peças da interface do app ───────────────────────── */
// Superfície padrão do app (cartão verde com borda fina).
export const Glass = ({children, w, h, radius = 30, pad = 30, bg = brand.card, style}) => (
  <div
    style={{
      width: w,
      height: h,
      padding: pad,
      borderRadius: radius,
      background: bg,
      border: `1.5px solid ${brand.line}`,
      boxShadow: '0 40px 80px -30px rgba(0,0,0,0.6)',
      boxSizing: 'border-box',
      color: brand.txt,
      fontFamily: D,
      ...style,
    }}
  >
    {children}
  </div>
);

// Botão menta do app. `press` (0→1) afunda o botão no clique.
export const Pill = ({children, h = 64, px = 30, size = 24, press = 0, ghost = false, style}) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 12,
      height: h,
      padding: `0 ${px}px`,
      borderRadius: h / 2,
      background: ghost ? 'transparent' : brand.mint,
      border: ghost ? `1.5px solid ${brand.line}` : 'none',
      color: ghost ? brand.txt : brand.ink,
      fontFamily: D,
      fontWeight: 600,
      fontSize: size,
      whiteSpace: 'nowrap',
      transform: `scale(${1 - press * 0.06})`,
      boxShadow: ghost ? 'none' : `0 ${14 - press * 10}px ${34 - press * 20}px -14px rgba(127,224,186,0.7)`,
      ...style,
    }}
  >
    {children}
  </div>
);

// Chip de filtro (print "Explore por estado").
export const Chip = ({children, icon, on = false, size = 22, style}) => (
  <div
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: 12,
      height: 60,
      padding: '0 26px',
      borderRadius: 30,
      background: on ? brand.mint : brand.card,
      color: on ? brand.ink : brand.txt,
      fontFamily: D,
      fontWeight: 500,
      fontSize: size,
      whiteSpace: 'nowrap',
      ...style,
    }}
  >
    {icon && <Icon name={icon} size={24} />}
    {children}
  </div>
);

// Barra de progresso (captação, fila).
export const Bar = ({p = 0, h = 8, color = brand.mint, track = brand.inner, style}) => (
  <div style={{height: h, borderRadius: h, background: track, overflow: 'hidden', ...style}}>
    <div style={{width: `${clamp01(p) * 100}%`, height: '100%', borderRadius: h, background: color}} />
  </div>
);

// Pôster de estado da "Coleção julIA" (imagem real recortada dos prints, 3:4).
// slugs: uniao-federal, sao-paulo, rio-de-janeiro, bahia, pernambuco, minas-gerais, ceara, parana,
// santa-catarina, rio-grande-do-sul, espirito-santo, goias, distrito-federal, mato-grosso,
// mato-grosso-do-sul, piaui, amazonas, para, acre, amapa
export const Poster = ({slug, w = 330, style, shadow = true}) => (
  <div
    style={{
      width: w,
      height: (w * 4) / 3,
      borderRadius: w * 0.095,
      overflow: 'hidden',
      flexShrink: 0,
      boxShadow: shadow ? '0 50px 90px -40px rgba(0,0,0,0.75)' : 'none',
      ...style,
    }}
  >
    <Img src={staticFile(`posters/${slug}.jpg`)} style={{width: '100%', height: '100%', objectFit: 'cover', display: 'block'}} />
  </div>
);

// Barra superior do app (logo, navegação, saldo, avatar com iniciais).
export const AppNav = ({active = 'Início', w = 1680, initials = 'MR', balance, style}) => (
  <div style={{width: w, height: 92, display: 'flex', alignItems: 'center', gap: 40, padding: '0 36px', boxSizing: 'border-box', borderBottom: `1.5px solid ${brand.lineSoft}`, fontFamily: D, color: brand.txt, ...style}}>
    <Logo w={132} />
    <div style={{display: 'flex', gap: 44, margin: '0 auto', fontSize: 22}}>
      {['Início', 'Investir', 'Carteira', 'Conta'].map((n) => (
        <div key={n} style={{position: 'relative', padding: '32px 0', fontWeight: n === active ? 700 : 400, color: n === active ? brand.txt : brand.txt2}}>
          {n}
          {n === active && <span style={{position: 'absolute', left: -6, right: -6, bottom: 0, height: 3, borderRadius: 3, background: brand.mint}} />}
        </div>
      ))}
    </div>
    {balance !== undefined && (
      <div style={{display: 'flex', alignItems: 'center', gap: 16, height: 60, padding: '0 8px 0 24px', borderRadius: 30, border: `1.5px solid ${brand.line}`}}>
        <div style={{lineHeight: 1.15}}>
          <div style={{fontSize: 14, color: brand.txt2}}>Saldo em conta</div>
          <div style={{fontSize: 20, fontWeight: 600, fontVariantNumeric: 'tabular-nums'}}>{balance}</div>
        </div>
        <Pill h={44} px={20} size={18}>Dados da conta</Pill>
      </div>
    )}
    <Icon name="bell" size={26} color={brand.txt2} />
    <div style={{width: 52, height: 52, borderRadius: '50%', background: brand.mintDeep, color: brand.ink, display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: 19}}>{initials}</div>
  </div>
);

// Cartão de indicador do painel (print "Início"): ícone, rótulo, valor grande, legenda.
export const StatCard = ({icon = 'wallet', label, value, sub, w = 396, h = 220, accent = false, style}) => (
  <Glass w={w} h={h} pad={28} style={style}>
    <div style={{width: 48, height: 48, borderRadius: 14, background: brand.chip, color: brand.mint, display: 'grid', placeItems: 'center'}}>
      <Icon name={icon} size={24} />
    </div>
    <div style={{marginTop: 22, fontSize: 19, color: brand.txt2}}>{label}</div>
    <div style={{marginTop: 4, fontSize: 38, fontWeight: 700, letterSpacing: '-0.02em', color: accent ? brand.mint : brand.txt, fontVariantNumeric: 'tabular-nums'}}>{value}</div>
    {sub && <div style={{marginTop: 4, fontSize: 16, color: brand.txt3}}>{sub}</div>}
  </Glass>
);

// Cartão de oportunidade (print "cards de oportunidade").
// rate/term/funded/min aceitam nós React (ex.: <Count/>), para animar os valores.
export const OppCard = ({
  kind = 'FEDERAL · ALIMENTAR',
  title = 'Precatório federal alimentar',
  ente = 'União Federal',
  court = 'Tribunal federal · exemplo',
  rate = '14,0%',
  term = '24',
  funded = 0.42,
  fundedLabel,
  min = brl(1000, 0),
  cta = 'Ver detalhes',
  press = 0,
  w = 452,
  liked = false,
  style,
}) => (
  <div style={{width: w, borderRadius: 30, overflow: 'hidden', background: brand.card, border: `1.5px solid ${brand.line}`, boxShadow: '0 50px 90px -40px rgba(0,0,0,0.7)', fontFamily: D, color: brand.txt, ...style}}>
    <div style={{position: 'relative', height: 200, background: `radial-gradient(120% 120% at 70% 0%, #1C6B55 0%, rgba(28,107,85,0) 60%), linear-gradient(180deg, #174C3E, ${brand.card})`, display: 'grid', placeItems: 'center'}}>
      <Logo w={190} />
      <div style={{position: 'absolute', left: 18, top: 18, height: 38, padding: '0 16px', borderRadius: 19, background: 'rgba(7,26,21,0.7)', display: 'flex', alignItems: 'center', fontSize: 15, fontWeight: 600}}>Captação em andamento</div>
      <div style={{position: 'absolute', right: 18, top: 18, width: 40, height: 40, borderRadius: '50%', background: 'rgba(7,26,21,0.7)', display: 'grid', placeItems: 'center', color: liked ? brand.mint : brand.txt}}>
        <Icon name="heart" size={20} />
      </div>
    </div>
    <div style={{padding: '24px 26px 26px'}}>
      <div style={{fontSize: 14, fontWeight: 700, letterSpacing: '0.12em', color: brand.mint}}>{kind}</div>
      <div style={{marginTop: 10, fontSize: 25, fontWeight: 600, lineHeight: 1.25, letterSpacing: '-0.01em'}}>{title}</div>
      <div style={{marginTop: 10, display: 'flex', alignItems: 'center', gap: 8, fontSize: 16, color: brand.txt2}}>
        <Icon name="pin" size={17} /> {ente}
      </div>
      <div style={{marginTop: 4, fontSize: 14, color: brand.txt3}}>{court}</div>
      <div style={{marginTop: 18, display: 'grid', gridTemplateColumns: '1fr 1fr', borderRadius: 18, background: brand.inner, padding: '16px 18px'}}>
        <div style={{borderRight: `1.5px solid ${brand.lineSoft}`}}>
          <div style={{fontSize: 14, color: brand.txt2}}>Retorno projetado</div>
          <div style={{marginTop: 4, fontSize: 32, fontWeight: 700, color: brand.mint, letterSpacing: '-0.02em', fontVariantNumeric: 'tabular-nums'}}>
            {rate} <span style={{fontSize: 14, fontWeight: 500}}>a.a.</span>
          </div>
        </div>
        <div style={{paddingLeft: 18}}>
          <div style={{fontSize: 14, color: brand.txt2}}>Prazo estimado</div>
          <div style={{marginTop: 4, fontSize: 32, fontWeight: 700, letterSpacing: '-0.02em', fontVariantNumeric: 'tabular-nums'}}>
            {term} <span style={{fontSize: 14, fontWeight: 500, color: brand.txt2}}>meses</span>
          </div>
        </div>
      </div>
      <div style={{marginTop: 18, display: 'flex', justifyContent: 'space-between', fontSize: 14, color: brand.txt2}}>
        <span>Captação</span>
        <span>{fundedLabel || `${Math.round(clamp01(funded) * 100)}% concluída`}</span>
      </div>
      <Bar p={funded} style={{marginTop: 8}} />
      <div style={{marginTop: 20, paddingTop: 18, borderTop: `1.5px solid ${brand.lineSoft}`, display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between'}}>
        <div>
          <div style={{fontSize: 14, color: brand.txt2}}>Aporte a partir de</div>
          <div style={{marginTop: 2, fontSize: 24, fontWeight: 700}}>{min}</div>
        </div>
        <Pill h={50} px={22} size={18} press={press}>
          {cta} <Icon name="arrow" size={18} stroke={2.2} />
        </Pill>
      </div>
    </div>
  </div>
);

/* ───────────────────────── 3D e entradas ───────────────────────── */
// Inclina/posiciona um bloco em perspectiva entre keyframes: [{f, rx, ry, rz, x, y, z, s}]
// Use para as telas "voarem" e se montarem como na referência.
export const Tilt = ({keys, persp = 1800, origin = '50% 50%', easing = ease.out, children, style}) => {
  const f = useCurrentFrame();
  const val = (prop, dflt) => {
    if (f <= keys[0].f) return keys[0][prop] ?? dflt;
    for (let i = 0; i < keys.length - 1; i++) {
      const a = keys[i];
      const b = keys[i + 1];
      if (f <= b.f) {
        const t = easing(clamp01((f - a.f) / Math.max(1, b.f - a.f)));
        return (a[prop] ?? dflt) + ((b[prop] ?? dflt) - (a[prop] ?? dflt)) * t;
      }
    }
    return keys[keys.length - 1][prop] ?? dflt;
  };
  return (
    <div style={{perspective: persp, perspectiveOrigin: '50% 50%', ...style}}>
      <div
        style={{
          transformOrigin: origin,
          transformStyle: 'preserve-3d',
          transform: `translate3d(${val('x', 0)}px, ${val('y', 0)}px, ${val('z', 0)}px) rotateX(${val('rx', 0)}deg) rotateY(${val('ry', 0)}deg) rotateZ(${val('rz', 0)}deg) scale(${val('s', 1)})`,
          willChange: 'transform',
        }}
      >
        {children}
      </div>
    </div>
  );
};

// Entrada padrão de um bloco: sobe e assenta (sem fade). `from` em px.
export const Rise = ({delay = 0, dur = 26, from = 90, children, style}) => {
  const f = useCurrentFrame();
  const p = progress(f, delay, dur, ease.out);
  return (
    <div style={{transform: `translateY(${(1 - p) * from}px) scale(${0.96 + 0.04 * p})`, clipPath: `inset(0 0 ${(1 - Math.min(1, p * 1.6)) * 100}% 0 round 30px)`, ...style}}>
      {children}
    </div>
  );
};
