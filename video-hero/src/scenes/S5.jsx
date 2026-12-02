// Cena s5 — "A partir de mil reais." (14 s → 17,5 s, 105 quadros). Ver STORYBOARD.json → s5-aporte.
// Entra empurrando s4 para a esquerda (s4 fica congelada por baixo nos primeiros 22 quadros); a
// miniatura do pôster fica presa na tela e encolhe até o 96x96 da folha de aporte.
// Sai por "match cut" no contêiner: o conteúdo sobe por máscara e a folha vira o cartão de vidro
// marfim de s6 (660x840 em x 1070..1730, y 120..960, rotateY 6°, câmera 1,05 centrada), vazio.
import React, {useContext} from 'react';
import {VCtx, CamCtx, camCtxValue} from '../vertical/ctx';
import {AbsoluteFill, Freeze, useCurrentFrame, useVideoConfig} from 'remotion';
import {brand} from '../brand';
import {DATA} from '../data';
import {ease, progress, settle, clamp01, mix} from '../lib/motion';
import {Aurora, Icon} from '../lib/Kit';
import S4 from './S4';
import {
  D, lerp, RINGS_A, CROP, lerpCrop, PosterWin, Mask, BoxWord, Line, MonoTag, SparkX, DrawCheck, camMap,
  s4Cam, THUMB4, S4_DUR, S4_SPARK_REST,
} from './s345';

const NB = ' ';
const S3_LAST = 89;
const W = 1920;
const SHEET = {x: 1040, y: 130, w: 720, h: 820};
const CONTRACT = {x: 1070, y: 120, w: 660, h: 840}; // o cartão de s6 no quadro 0 dela
const PERSP = {d: 1800, px: 1400, py: 540}; // centro das duas caixas (a folha e o contrato)
const THUMB5 = {x: SHEET.x + 40, y: SHEET.y + 40, w: 96, h: 96};
const INPUT = {x: 40, y: 228, w: 640, h: 116};
const BUTTON = {x: 40, y: 696, w: 640, h: 84};
const O5 = {x: 1400, y: 394}; // a câmera empurra centrada no campo de valor
const EXIT = 94;
const KEYS = [24, 29, 34, 39];
const VALS = [`R$${NB}1`, `R$${NB}10`, `R$${NB}100`, `R$${NB}1.000`];

// câmera: escala s + translação t (tela = t + s·p). Termina igual à câmera de s6 no quadro 0 (1,05 no centro).
const s5Cam = (f) => {
  const sb = 1 + 0.04 * ease.soft(clamp01(f / 104));
  const e = progress(f, EXIT, 10, ease.inOut);
  return {s: lerp(sb, 1.05, e), tx: lerp(O5.x * (1 - sb), 960 * (1 - 1.05), e), ty: lerp(O5.y * (1 - sb), 540 * (1 - 1.05), e)};
};
const CamDiv = ({cam, children}) => (
  <AbsoluteFill style={{transformOrigin: '0 0', transform: `translate(${cam.tx}px, ${cam.ty}px) scale(${cam.s})`}}>
    {/* CamCtx só informa a conta da câmera (versão vertical); não muda o desenho */}
    <CamCtx.Provider value={camCtxValue({s: cam.s, ox: 0, oy: 0, x: cam.tx, y: cam.ty})}>{children}</CamCtx.Provider>
  </AbsoluteFill>
);

// Bloco da folha: entra por máscara (de baixo) e sai por máscara (para cima).
const Block = ({f, d, out, top, h, left = 40, w = 640, children, dur = 18}) => {
  const p = progress(f, d, dur, ease.out);
  const x = progress(f, out, 8, ease.in);
  return (
    <div style={{position: 'absolute', left, top, width: w, height: h, overflow: 'hidden'}}>
      <div style={{position: 'relative', height: '100%', transform: `translateY(${(1 - p) * 110 - x * 115}%)`}}>{children}</div>
    </div>
  );
};

const SumRow = ({label, value, sub}) => (
  <div style={{position: 'relative', height: '100%'}}>
    <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', height: 44, whiteSpace: 'nowrap'}}>
      <span style={{fontSize: 28, color: brand.txt2}}>{label}</span>
      <span style={{fontSize: 34, fontWeight: 700, letterSpacing: '-0.01em', color: brand.txt}}>{value}</span>
    </div>
    {sub && <div style={{fontSize: 28, lineHeight: '34px', color: brand.txt2, whiteSpace: 'nowrap'}}>{sub}</div>}
  </div>
);

export default function S5() {
  const f = useCurrentFrame();
  const vctx = useContext(VCtx);
  const fps = 30; // base de tempo do roteiro

  const push = progress(f, 0, 22, ease.inOut);
  const back = progress(f, 2, 12, ease.inOut); // faísca volta do esmeralda (cena clara) para a menta
  const cam = s5Cam(f);

  // folha: perspectiva de entrada (mola sem quique) e transformação final no cartão de s6
  const tin = settle(f, fps, 2);
  const e = progress(f, EXIT, 10, ease.inOut);
  const ry = -12 * (1 - tin) + 6 * e;
  const xoff = 120 * (1 - tin);
  const R = {x: lerp(SHEET.x, CONTRACT.x, e), y: lerp(SHEET.y, CONTRACT.y, e), w: lerp(SHEET.w, CONTRACT.w, e), h: lerp(SHEET.h, CONTRACT.h, e)};
  const bg = `rgba(${lerp(16, 243, e)}, ${lerp(48, 239, e)}, ${lerp(42, 231, e)}, ${lerp(1, 0.1, e)})`;
  const bd = `rgba(${lerp(127, 217, e)}, ${lerp(224, 200, e)}, ${lerp(186, 170, e)}, ${lerp(0.16, 0.35, e)})`;

  // campo de valor
  const focused = f >= 20;
  const n = KEYS.filter((k) => f >= k).length;
  const bump = n ? -2 * (1 - progress(f, KEYS[n - 1], 5, ease.out)) : 0;
  const caretOn = focused && (f < 52 || (f - 52) % 16 < 10);
  const valid = progress(f, 41, 7, ease.out);

  // frase
  const boxQ = ease.inOut(clamp01((f - 46) / 14));
  const out1 = progress(f, EXIT, 8, ease.in);
  const out2 = progress(f, EXIT + 1, 8, ease.in);

  // botão
  const hover = progress(f, 82, 5, ease.out);
  const press = f >= 92 ? (f < 94 ? progress(f, 92, 2, ease.out) : 1 - progress(f, 94, 8, ease.out)) : 0;

  // faísca (coordenadas dentro da câmera de s5; no quadro 0 a câmera é a identidade)
  const sp0 = camMap(s4Cam(S4_DUR - 1), S4_SPARK_REST.x, S4_SPARK_REST.y);
  const inputSpot = {x: SHEET.x + INPUT.x + INPUT.w - 64, y: SHEET.y + INPUT.y + INPUT.h / 2 + 10};
  const btnSpot = {x: SHEET.x + BUTTON.x + BUTTON.w - 70, y: SHEET.y + BUTTON.y + BUTTON.h / 2 + 8};
  const sparkKeys = [
    {f: 0, x: sp0.x, y: sp0.y},
    {f: 6, x: sp0.x, y: sp0.y},
    {f: 18, x: inputSpot.x, y: inputSpot.y, arc: 90},
    {f: 42, x: inputSpot.x, y: inputSpot.y},
    {f: 46, x: 122, y: 580, arc: 160},
    {f: 60, x: 337, y: 580},
    {f: 76, x: 337, y: 580},
    {f: 88, x: btnSpot.x, y: btnSpot.y, arc: 140},
    {f: 94, x: btnSpot.x, y: btnSpot.y},
    {f: 104, x: 124, y: 580, arc: 150}, // início da linha 2 de s6 ("assina")
  ];

  // miniatura voando de s4 (tela) até o 96x96 da folha
  const tp = progress(f, 0, 24, ease.inOut);
  const c4 = s4Cam(S4_DUR - 1);
  const flyS = lerp(c4.s, cam.s, tp);
  const flyT = {x: lerp(960 * (1 - c4.s), W * (1 - push) + cam.tx, tp), y: lerp(540 * (1 - c4.s), cam.ty, tp)};
  const fr = {x: lerp(THUMB4.x, THUMB5.x, tp), y: lerp(THUMB4.y, THUMB5.y, tp), w: lerp(THUMB4.w, THUMB5.w, tp), h: lerp(THUMB4.h, THUMB5.h, tp)};

  return (
    // Na versão vertical (VCtx) o fundo vem da aurora vertical; no filme horizontal continua brand.bg.
    <AbsoluteFill style={{background: vctx ? 'transparent' : brand.bg}}>
      {f < 23 && (
        <AbsoluteFill style={{transform: `translateX(${-0.35 * W * push}px)`}}>
          <Freeze frame={S4_DUR - 1}>
            <S4 hideThumb hideSpark />
          </Freeze>
        </AbsoluteFill>
      )}

      <AbsoluteFill style={{transform: `translateX(${W * (1 - push)}px)`, boxShadow: push > 0 && push < 1 && !vctx ? '-60px 0 120px rgba(4,14,11,0.45)' : 'none'}}>
        <Aurora rings={RINGS_A}>
          <CamDiv cam={cam}>
            {/* ── frase ── */}
            <MonoTag p={progress(f, 2, 18, ease.out)} x={progress(f, EXIT - 1, 8, ease.in)} style={{top: 300}}>
              Uma fração do precatório
            </MonoTag>
            <Line baseline={470} size={128}>
              <Mask p={progress(f, 6, 24, ease.out)} x={out1}>A</Mask>
              <Mask p={progress(f, 10, 24, ease.out)} x={out1}>partir</Mask>
              <Mask p={progress(f, 14, 24, ease.out)} x={out1}>de</Mask>
            </Line>
            <Line baseline={620} size={128}>
              <Mask p={progress(f, 42, 22, ease.out)} x={out2}>
                <BoxWord word="mil" q={boxQ} />
              </Mask>
              <Mask p={progress(f, 46, 22, ease.out)} x={out2}>reais.</Mask>
            </Line>

            {/* ── folha de aporte (vira o cartão de s6) ── */}
            <AbsoluteFill style={{perspective: PERSP.d, perspectiveOrigin: `${PERSP.px}px ${PERSP.py}px`}}>
              <div
                style={{
                  position: 'absolute',
                  left: R.x,
                  top: R.y,
                  width: R.w,
                  height: R.h,
                  transformOrigin: '50% 50%',
                  transform: `translateX(${xoff}px) rotateY(${ry}deg)`,
                  borderRadius: 32,
                  background: bg,
                  border: `1.5px solid ${bd}`,
                  boxShadow: `0 40px 80px -30px rgba(0,0,0,${lerp(0.6, 0.35, e)})`,
                  boxSizing: 'border-box',
                  overflow: 'hidden',
                  fontFamily: D,
                  color: brand.txt,
                }}
              >
                <div style={{position: 'absolute', left: -1.5, top: -1.5, width: SHEET.w, height: SHEET.h}}>
                  {/* cabeçalho */}
                  <Block f={f} d={2} out={EXIT} top={40} h={96} left={40} w={96} dur={1}>
                    {f >= 24 && <PosterWin w={96} h={96} crop={CROP.square} radius={20} />}
                  </Block>
                  <Block f={f} d={13} out={EXIT} top={42} h={46} left={156} w={524}>
                    <div style={{fontSize: 34, lineHeight: '44px', fontWeight: 700, letterSpacing: '-0.01em', whiteSpace: 'nowrap'}}>{DATA.credito}</div>
                  </Block>
                  <Block f={f} d={16} out={EXIT} top={90} h={40} left={156} w={524}>
                    <div style={{fontSize: 28, lineHeight: '36px', color: brand.txt2, whiteSpace: 'nowrap'}}>{DATA.exemplo}</div>
                  </Block>
                  <div style={{position: 'absolute', left: 40, top: 162, width: 640 * progress(f, 8, 18, ease.inOut) * (1 - out1), height: 1.5, background: brand.lineSoft}} />

                  {/* valor */}
                  <Block f={f} d={10} out={EXIT} top={184} h={38}>
                    <div style={{fontSize: 28, lineHeight: '36px', color: brand.txt2}}>Valor do aporte</div>
                  </Block>
                  <Block f={f} d={12} out={EXIT + 1} top={INPUT.y - 8} h={INPUT.h + 16} left={INPUT.x - 8} w={INPUT.w + 16}>
                    <div
                      style={{
                        position: 'absolute',
                        left: 8,
                        top: 8,
                        width: INPUT.w,
                        height: INPUT.h,
                        boxSizing: 'border-box',
                        borderRadius: 22,
                        background: brand.inner,
                        border: focused ? `2px solid ${brand.mint}` : `1.5px solid ${brand.line}`,
                        boxShadow: focused ? '0 0 0 6px rgba(127,224,186,0.12)' : 'none',
                        display: 'flex',
                        alignItems: 'center',
                        padding: '0 30px',
                        fontSize: 76,
                        fontWeight: 700,
                        letterSpacing: '-0.02em',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {n === 0 && !focused && <span style={{color: brand.txt3}}>R${NB}0</span>}
                      {n > 0 && <span style={{transform: `translateY(${bump}px)`, fontVariantNumeric: 'tabular-nums'}}>{VALS[n - 1]}</span>}
                      {focused && <span style={{width: 4, height: 66, marginLeft: n > 0 ? 8 : 0, borderRadius: 2, background: brand.mint, opacity: caretOn ? 1 : 0}} />}
                    </div>
                  </Block>
                  <Block f={f} d={14} out={EXIT + 1} top={360} h={40}>
                    <div style={{display: 'flex', alignItems: 'center', gap: 12, height: 38, fontSize: 28, color: brand.txt2}}>
                      <span style={{position: 'relative', width: 32, height: 32, borderRadius: '50%', border: `1.5px solid ${valid > 0 ? brand.mint : brand.txt3}`, boxSizing: 'border-box', display: 'grid', placeItems: 'center', overflow: 'hidden'}}>
                        <span style={{position: 'absolute', inset: 0, borderRadius: '50%', background: brand.mint, transform: `scale(${valid})`}} />
                        {valid > 0 ? (
                          <DrawCheck p={progress(f, 42, 7, ease.out)} size={22} color={brand.ink} stroke={3} style={{position: 'relative'}} />
                        ) : (
                          <Icon name="check" size={20} color={brand.txt3} stroke={2.2} />
                        )}
                      </span>
                      Mínimo: {DATA.aporteTxt}
                    </div>
                  </Block>

                  {/* resumo */}
                  <div style={{position: 'absolute', left: 40, top: 418, width: 640 * progress(f, 40, 16, ease.inOut) * (1 - out1), height: 1.5, background: brand.lineSoft}} />
                  <Block f={f} d={44} dur={22} out={EXIT + 1} top={430} h={46}>
                    <SumRow label="Sua fração" value={DATA.aporteTxt2} />
                  </Block>
                  <Block f={f} d={48} dur={22} out={EXIT + 1} top={490} h={84}>
                    <SumRow label="Prazo estimado" value={`${DATA.prazo}${NB}meses`} sub="sem data certa · sem resgate antecipado" />
                  </Block>
                  <Block f={f} d={52} dur={22} out={EXIT + 1} top={588} h={84}>
                    <SumRow label="Valor projetado no pagamento" value={DATA.projetadoTxt} sub="antes de impostos · pode variar" />
                  </Block>

                  {/* botão */}
                  <Block f={f} d={16} out={EXIT + 1} top={BUTTON.y - 14} h={BUTTON.h + 34} left={BUTTON.x - 10} w={BUTTON.w + 20}>
                    <div
                      style={{
                        position: 'absolute',
                        left: 10,
                        top: 14,
                        width: BUTTON.w,
                        height: BUTTON.h,
                        borderRadius: BUTTON.h / 2,
                        background: hover > 0 ? `rgb(${127 + 28 * hover}, ${224 + 14 * hover}, ${186 + 22 * hover})` : brand.mint,
                        color: brand.ink,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 32,
                        fontWeight: 700,
                        transform: `translateY(${-4 * hover + 3 * press}px) scale(${1 - 0.03 * press})`,
                        boxShadow: `0 ${14 + 4 * hover - 10 * press}px ${30 - 16 * press}px -16px rgba(127,224,186,${0.5 + 0.25 * hover})`,
                      }}
                    >
                      Confirmar valor
                    </div>
                  </Block>
                </div>
              </div>
            </AbsoluteFill>
          </CamDiv>
        </Aurora>
      </AbsoluteFill>

      {/* miniatura em voo (s4 → folha), substituída pela da folha no quadro 24 */}
      {f < 24 && (
        <AbsoluteFill style={{transformOrigin: '0 0', transform: `translate(${flyT.x}px, ${flyT.y}px) scale(${flyS})`}}>
          <AbsoluteFill style={{perspective: PERSP.d, perspectiveOrigin: `${PERSP.px}px ${PERSP.py}px`}}>
            <AbsoluteFill style={{transformOrigin: `${PERSP.px}px ${PERSP.py}px`, transform: `translateX(${lerp(0, xoff, tp)}px) rotateY(${lerp(0, ry, tp)}deg)`}}>
              <div style={{position: 'absolute', left: fr.x, top: fr.y, borderRadius: 20, boxShadow: `0 30px 60px -28px rgba(0,0,0,${0.5 - 0.2 * tp})`}}>
                <PosterWin w={fr.w} h={fr.h} crop={lerpCrop(CROP.tall, CROP.square, tp)} radius={20} />
              </div>
            </AbsoluteFill>
          </AbsoluteFill>
        </AbsoluteFill>
      )}

      <CamDiv cam={cam}>
        <SparkX
          keys={sparkKeys}
          clicks={[20, 92]}
          spin0={(S3_LAST + S4_DUR - 1) * 2.2}
          color={mix('#14A070', brand.mint, back)}
          core={mix('#096647', '#F4FFF9', back)}
          glow={`rgba(${Math.round(lerp(20, 127, back))},${Math.round(lerp(160, 224, back))},${Math.round(lerp(112, 186, back))},${lerp(0.45, 0.55, back)})`}
        />
      </CamDiv>
    </AbsoluteFill>
  );
}
