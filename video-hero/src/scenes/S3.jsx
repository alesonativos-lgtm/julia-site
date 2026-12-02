// Cena s3 — "Você escolhe." (7,5 s → 10,5 s, 90 quadros). Ver STORYBOARD.json → s3-escolhe.
// Quadro 0 = fim de s2: o recorte das torres da União Federal já é o cabeçalho do cartão
// (x 1000..1760, y 90..360) e "Você" está fixo em x=120, base y=470. O corpo do cartão se abre por baixo.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {brand} from '../brand';
import {DATA} from '../data';
import {ease, progress} from '../lib/motion';
import {Camera} from '../lib/Camera';
import {Aurora, Icon} from '../lib/Kit';
import {
  D, RINGS_A, CROP, PosterWin, Mask, BoxWord, Line, MonoTag, SparkX, DrawCheck,
  S3_CAM, CARD, S3_TILT, s3Ry, BTN, S3_SPARK_BTN, projY,
} from './s345';

const NB = ' '; // espaço não separável

// Linha do corpo do cartão revelada por máscara (sobe de dentro da própria faixa).
const Row = ({f, d, top, h, children, style}) => {
  const p = progress(f, d, 20, ease.out);
  return (
    <div style={{position: 'absolute', left: 40, right: 40, top, height: h, overflow: 'hidden', ...style}}>
      <div style={{height: '100%', transform: `translateY(${(1 - p) * 110}%)`}}>{children}</div>
    </div>
  );
};

// ponto da tela (dentro da câmera) de um ponto local do cartão, já com a inclinação assentada
const onCard = (lx, ly) => projY(CARD.x + lx, CARD.y + ly, -3, S3_TILT);

// Quem deve: ícone 30 + 10 de respiro + "Quem deve: " (179,1 px) → "União Federal" (196,4 px), medidos em DM Sans 600 30 px
const UF_X0 = 40 + 30 + 10 + 179.1;
const UF_X1 = UF_X0 + 196.4;
const UF_Y = 450; // traço de 4 px logo abaixo da base do texto

export default function S3({hideHeader = false, hideSpark = false}) {
  const f = useCurrentFrame();

  // ── frase
  const tagP = progress(f, 2, 18, ease.out);
  const wordP = progress(f, 6, 22, ease.out);
  const boxQ = ease.inOut(Math.min(1, Math.max(0, (f - 9) / 15))); // a faísca abre a caixa f9→24

  // ── cartão
  const ry = s3Ry(f);
  const unfold = progress(f, 4, 22, ease.out); // corpo desce do cabeçalho
  const clipBottom = (1 - unfold) * (CARD.h - CARD.header);
  const pillP = progress(f, 8, 14, ease.out);
  const checkP = progress(f, 25, 8, ease.out);
  const ruleP = progress(f, 20, 16, ease.inOut);
  const ulP = ease.inOut(Math.min(1, Math.max(0, (f - 44) / 12))); // sublinhado acompanha a faísca
  const hover = progress(f, 66, 5, ease.out);
  const press = f >= 78 ? (f < 81 ? progress(f, 78, 2, ease.out) : 1 - progress(f, 81, 8, ease.out)) : 0;

  // ── faísca (coordenadas dentro da câmera)
  const ufA = onCard(UF_X0, UF_Y - 2);
  const ufB = onCard(UF_X1, UF_Y - 2);
  const btn = onCard(S3_SPARK_BTN.x, S3_SPARK_BTN.y);
  const sparkKeys = [
    {f: 0, x: 1012, y: 102},
    {f: 9, x: 124, y: 580, arc: -160},
    {f: 24, x: 621, y: 580},
    {f: 30, x: 621, y: 580},
    {f: 44, x: ufA.x, y: ufA.y, arc: -140},
    {f: 56, x: ufB.x, y: ufB.y},
    {f: 58, x: ufB.x, y: ufB.y},
    {f: 72, x: btn.x, y: btn.y, arc: 90},
  ];

  return (
    <Aurora rings={RINGS_A}>
      <Camera keys={S3_CAM}>
        {/* ── texto da esquerda ── */}
        <MonoTag p={tagP} style={{top: 300}}>Oportunidade · exemplo</MonoTag>
        <Line baseline={470} size={128}>
          <span>Você</span>
        </Line>
        <Line baseline={620} size={128}>
          <Mask p={wordP}>
            <BoxWord word="escolhe" q={boxQ} />.
          </Mask>
        </Line>

        {/* ── cartão de oportunidade (760x900) ── */}
        <AbsoluteFill style={{perspective: S3_TILT.d, perspectiveOrigin: `${S3_TILT.px}px ${S3_TILT.py}px`}}>
          <AbsoluteFill style={{transformOrigin: `${S3_TILT.ox}px ${S3_TILT.oy}px`, transform: `rotateY(${ry}deg)`}}>
            <div
              style={{
                position: 'absolute',
                left: CARD.x,
                top: CARD.y,
                width: CARD.w,
                height: CARD.h,
                clipPath: `inset(0 0 ${clipBottom}px 0 round 32px)`,
                fontFamily: D,
                color: brand.txt,
              }}
            >
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  borderRadius: 32,
                  background: brand.card,
                  border: `1.5px solid ${brand.line}`,
                  boxShadow: '0 50px 90px -40px rgba(0,0,0,0.7)',
                }}
              />
              {/* cabeçalho: recorte das torres (o mesmo do pôster de s2) */}
              {hideHeader ? (
                <div style={{position: 'absolute', left: 0, top: 0, width: CARD.w, height: CARD.header, borderRadius: '32px 32px 0 0', background: brand.inner}} />
              ) : (
                <PosterWin w={CARD.w} h={CARD.header} crop={CROP.header} radius="32px 32px 0 0" style={{position: 'absolute', left: 0, top: 0}}>
                  <div style={{position: 'absolute', left: 24, top: 24, clipPath: `inset(0 ${(1 - pillP) * 100}% 0 0 round 26px)`}}>
                    <div
                      style={{
                        height: 52,
                        padding: '0 22px',
                        borderRadius: 26,
                        background: 'rgba(7,26,21,0.78)',
                        display: 'flex',
                        alignItems: 'center',
                        fontSize: 28,
                        fontWeight: 600,
                        whiteSpace: 'nowrap',
                        transform: `translateX(${(1 - pillP) * -24}px)`,
                      }}
                    >
                      Exemplo ilustrativo
                    </div>
                  </div>
                </PosterWin>
              )}

              {/* corpo */}
              <Row f={f} d={4} top={304} h={36}>
                <div style={{fontSize: 28, lineHeight: '36px', fontWeight: 700, letterSpacing: '0.12em', color: brand.mint}}>{DATA.tipo}</div>
              </Row>
              <Row f={f} d={7} top={346} h={54}>
                <div style={{fontSize: 42, lineHeight: '52px', fontWeight: 700, letterSpacing: '-0.015em'}}>{DATA.credito}</div>
              </Row>
              <Row f={f} d={10} top={410} h={46}>
                <div style={{display: 'flex', alignItems: 'center', gap: 10, height: 36, fontSize: 30, fontWeight: 600, whiteSpace: 'nowrap'}}>
                  <Icon name="pin" size={30} color={brand.mint} stroke={2} />
                  <span>
                    Quem deve:{NB}
                    <span style={{position: 'relative'}}>
                      {DATA.devedor}
                      <span style={{position: 'absolute', left: 0, top: 38, width: `${ulP * 100}%`, height: 4, borderRadius: 2, background: brand.mint}} />
                    </span>
                  </span>
                </div>
              </Row>
              <Row f={f} d={13} top={472} h={162}>
                <div style={{height: '100%', boxSizing: 'border-box', borderRadius: 22, background: brand.inner, padding: '22px 28px', display: 'grid', gridTemplateColumns: '1fr 1fr'}}>
                  <div style={{borderRight: `1.5px solid ${brand.lineSoft}`}}>
                    <div style={{fontSize: 28, lineHeight: '34px', color: brand.txt2}}>Retorno projetado</div>
                    <div style={{marginTop: 8, fontSize: 72, lineHeight: '80px', fontWeight: 700, letterSpacing: '-0.03em', color: brand.mint, whiteSpace: 'nowrap'}}>
                      {DATA.taxa}
                      <span style={{fontSize: 30, fontWeight: 600, letterSpacing: 0, marginLeft: 10}}>a.a.</span>
                    </div>
                  </div>
                  <div style={{paddingLeft: 32}}>
                    <div style={{fontSize: 28, lineHeight: '34px', color: brand.txt2}}>Prazo estimado</div>
                    <div style={{marginTop: 8, fontSize: 72, lineHeight: '80px', fontWeight: 700, letterSpacing: '-0.03em', whiteSpace: 'nowrap'}}>
                      {DATA.prazo}
                      <span style={{fontSize: 30, fontWeight: 600, letterSpacing: 0, marginLeft: 10, color: brand.txt2}}>meses</span>
                    </div>
                  </div>
                </div>
              </Row>
              <Row f={f} d={16} top={648} h={38}>
                <div style={{fontSize: 28, lineHeight: '36px', color: brand.txt2}}>projeção antes de impostos · pode variar</div>
              </Row>
              <Row f={f} d={19} top={700} h={40}>
                <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', height: 38, fontSize: 28}}>
                  <span style={{color: brand.txt2}}>Análise jurídica</span>
                  <span style={{display: 'flex', alignItems: 'center', gap: 10, fontWeight: 600}}>
                    <span style={{width: 34, height: 34, borderRadius: '50%', background: 'rgba(127,224,186,0.16)', display: 'grid', placeItems: 'center'}}>
                      <DrawCheck p={checkP} size={24} stroke={2.8} />
                    </span>
                    10 verificações concluídas
                  </span>
                </div>
              </Row>
              <div style={{position: 'absolute', left: 40, top: 758, width: 680 * ruleP, height: 1.5, background: brand.lineSoft}} />
              <Row f={f} d={22} top={770} h={100}>
                <div style={{position: 'relative', height: '100%'}}>
                  <div style={{position: 'absolute', left: 0, top: 8}}>
                    <div style={{fontSize: 28, lineHeight: '34px', color: brand.txt2}}>Aporte a partir de</div>
                    <div style={{fontSize: 46, lineHeight: '54px', fontWeight: 700, letterSpacing: '-0.02em', marginTop: 2}}>{DATA.aporteTxt}</div>
                  </div>
                  <div
                    style={{
                      position: 'absolute',
                      left: BTN.x - 40,
                      top: BTN.y - 770,
                      width: BTN.w,
                      height: BTN.h,
                      borderRadius: BTN.h / 2,
                      background: hover > 0 ? `rgb(${127 + 28 * hover}, ${224 + 14 * hover}, ${186 + 22 * hover})` : brand.mint,
                      color: brand.ink,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 12,
                      fontSize: 30,
                      fontWeight: 700,
                      transform: `translateY(${-4 * hover + 3 * press}px) scale(${1 - 0.03 * press})`,
                      boxShadow: `0 ${16 + 6 * hover - 12 * press}px ${36 - 20 * press}px -16px rgba(127,224,186,${0.55 + 0.25 * hover})`,
                    }}
                  >
                    Ver detalhes <Icon name="arrow" size={28} stroke={2.4} />
                  </div>
                </div>
              </Row>
            </div>
          </AbsoluteFill>
        </AbsoluteFill>

        {!hideSpark && <SparkX keys={sparkKeys} clicks={[78]} />}
      </Camera>
    </Aurora>
  );
}
