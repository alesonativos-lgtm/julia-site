// Cena de teste do kit (não entra no filme). Serve de EXEMPLO de como compor uma cena.
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {brand} from '../brand';
import {ease, progress} from '../lib/motion';
import {Camera} from '../lib/Camera';
import {Aurora, Spark, Phrase, Tag, Disclaimer, Logo, Glass, Pill, Chip, Poster, AppNav, StatCard, OppCard, Count, Tilt, Rise, brl, num} from '../lib/Kit';

export default function KitTest() {
  const f = useCurrentFrame();
  const press = f >= 70 && f < 78 ? 1 : 0;
  return (
    <Aurora preset="a" lines={[{x: 1500, y: 300, r: 420, delay: 6}]}>
      <Camera keys={[{f: 0, s: 1}, {f: 120, s: 1.05}]}>
        <div style={{position: 'absolute', left: brand.safe.side, top: 120}}>
          <Tag delay={2}>(01) Kit de teste</Tag>
          <Phrase text={'Você escolhe o\n*precatório*.'} delay={6} size={120} style={{marginTop: 24}} />
          <Phrase text={'Cada crédito, *explicado*.'} em="color" delay={30} size={56} style={{marginTop: 30}} />
          <div style={{display: 'flex', gap: 14, marginTop: 40}}>
            <Chip on icon="grid">Todas</Chip>
            <Chip icon="landmark">União Federal</Chip>
            <Pill>Explorar oportunidades</Pill>
          </div>
        </div>
        <Tilt keys={[{f: 8, ry: -28, rx: 10, x: 300, z: -400}, {f: 44, ry: -8, rx: 3, x: 0, z: 0}]} style={{position: 'absolute', left: 1080, top: 150}}>
          <OppCard rate={<Count to={14} delay={30} dur={40} format={(v) => num(v, 1) + '%'} />} funded={0.62 * progress(f, 30, 50, ease.soft)} press={press} />
        </Tilt>
        <Rise delay={20} style={{position: 'absolute', left: 1560, top: 420}}>
          <Poster slug="pernambuco" w={260} />
        </Rise>
        <Rise delay={26} style={{position: 'absolute', left: brand.safe.side, top: 760}}>
          <StatCard label="Saldo em conta" value={<Count to={2480} delay={30} dur={50} format={(v) => brl(v)} />} sub="disponível para novos aportes" />
        </Rise>
        <Logo w={220} p={progress(f, 20, 30, ease.inOut)} style={{position: 'absolute', left: 620, top: 860}} />
      </Camera>
      <Spark keys={[{f: 10, x: 300, y: 900}, {f: 40, x: 900, y: 520, arc: 120}, {f: 70, x: 1440, y: 868, arc: -80}]} clicks={[70]} from={10} to={110} />
      <Disclaimer />
    </Aurora>
  );
}
