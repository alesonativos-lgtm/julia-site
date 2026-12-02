// Contextos da versão vertical (9:16). Fora da composição "Vertical" eles ficam vazios (null)
// e TODAS as peças que os leem desenham exatamente como no filme horizontal.
//
// VCtx (fornecido só por src/vertical/Vertical.jsx):
//   mode 'bg'    → passada de fundo: a Aurora desenha só o fundo vertical (em coordenadas do quadro 9:16,
//                  contra-transformado por T), o resto da cena fica invisível (visibility: hidden).
//   mode 'fg'    → passada de conteúdo (metade de cima ou de baixo): a Aurora não desenha fundo e as faíscas
//                  não aparecem (elas têm a passada própria).
//   mode 'spark' → passada da faísca: só a faísca aparece, reposicionada no quadro vertical por map().
//   mode 'both'  → cena escrita direto em coordenadas verticais (assinatura): fundo vertical + conteúdo.
//   T = {s, tx, ty}: quadro vertical = p·s + t (p em px do quadro 1920×1080 da cena).
// CamCtx (fornecido pelas câmeras das cenas): leva um ponto do conteúdo da câmera para a tela e volta.
import {createContext, useContext} from 'react';

export const VCtx = createContext(null);
export const CamCtx = createContext(null);

// Para as faíscas: null = desenhe normalmente; {hide} = não desenhe; {place} = reposicione.
export const useVSpark = () => {
  const v = useContext(VCtx);
  const cam = useContext(CamCtx);
  if (!v || v.mode === 'both') return null;
  if (v.mode !== 'spark') return {hide: true};
  return {
    place: (p) => {
      const scr = cam ? cam.map(p) : p;
      const m = v.map(scr);
      const L = cam ? cam.inv(m) : m;
      return {x: L.x, y: L.y, k: m.k};
    },
  };
};

// Câmera "escala + rotação + translação em torno de O" (mesma conta do CSS do <Camera> do kit).
export const camCtxValue = ({s = 1, r = 0, x = 0, y = 0, ox = 960, oy = 540}) => {
  const a = (r * Math.PI) / 180;
  const c = Math.cos(a);
  const sn = Math.sin(a);
  return {
    map: (p) => {
      const dx = (p.x - ox) * s;
      const dy = (p.y - oy) * s;
      return {x: ox + x + dx * c - dy * sn, y: oy + y + dx * sn + dy * c};
    },
    inv: (q) => {
      const dx = q.x - ox - x;
      const dy = q.y - oy - y;
      return {x: ox + (dx * c + dy * sn) / s, y: oy + (-dx * sn + dy * c) / s};
    },
  };
};
