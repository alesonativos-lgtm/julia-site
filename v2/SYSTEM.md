# julIA · home v2 — sistema para construir uma seção

A home está sendo refeita em fragmentos. Cada pessoa cuida de **um grupo de seções** e só escreve os próprios arquivos:

```
v2/_build/<id>.html   marcação das suas <section> (sem <html>, <head> ou <main>)
v2/_build/<id>.css    estilos SÓ das suas seções
v2/_build/<id>.js     opcional — um IIFE; só se a seção precisar de comportamento
```

NÃO edite `_base.css`, `_base.js`, `_shell.html`, `build.py`, nem os arquivos de outra seção, nem os arquivos da raiz do site.
A raiz (`index.html`, `styles.css`, `script.js`) é o site ATUAL: leia de lá a sua copy e a marcação de hoje.

## Regras que não se negociam

1. **Copy literal.** Todo texto visível vem do `index.html` atual, palavra por palavra (pode mudar de lugar, de tag e de tamanho; não pode ser reescrito, resumido nem ganhar frases novas). Só rótulos mínimos são permitidos quando o plano pedir ("Coleção julIA", "Exemplo ilustrativo").
2. **ids e ganchos ficam.** Mantenha os `id` das seções e os atributos `data-*` e classes que o JavaScript usa (`data-chat-open`, `data-chat-start`, `data-count`, `data-signup`, `data-form-error`, `data-signup-ok`, `data-fx`, `id="assessores"` etc.).
3. **Texto nunca nasce invisível.** Nada de `opacity: 0` em texto esperando JavaScript. Entradas de texto, só por recorte (`clip-path`) ou deslocamento. A página precisa estar completa e legível sem JavaScript.
4. **Sem promessa.** Nenhuma taxa, prazo, percentual de captação ou valor além de `R$ 1 mil` / `R$ 1.000` nas seções estáticas. Toda superfície simulada leva o selo `Exemplo ilustrativo` (`<span class="seal">`).
5. **Acessibilidade.** Contraste AA, foco visível, ordem de leitura lógica, alvos de toque ≥ 44 px, `alt` correto (vazio em imagem decorativa), nada que só funcione com mouse. Tudo que se move sozinho respeita `prefers-reduced-motion` e a classe `.no-motion` no `<html>`.
6. **Sem rolagem horizontal** em 390, 768, 1024, 1440 e 1920 px de largura.
7. HTML/CSS/JS puros. Nada de framework, CDN ou build. Imagens novas, só as que já existem em `assets/`.

## Fundação (`_base.css`) — use, não redefina

**Cores** `--deep #071A15` · `--green #0B231D` · `--card #10302A` · `--inner #123A31` · `--chip #1D453C` · `--line` · `--line-2` · `--line-soft` · `--mint #7FE0BA` · `--mint-2` · `--mint-deep` · `--emerald #096647` (links/rótulos sobre papel) · `--txt` · `--txt-2` · `--txt-3` (só rótulos) · `--paper #F8F5EF` · `--paper-2` · `--paper-3` · `--ink #0B231D` · `--ink-2` · `--ink-3` · `--plum #724E6B` · `--plum-ink #2B1F29` · `--plum-paper #F3ECF0` · `--plum-soft #EFE4EA` · `--gold` (só no logo).

**Tipos** `--f-sans` (DM Sans 300–700) · `--f-serif` (Cormorant itálico, só em "precatório?" e "Tem.") · `--f-mono` (só CNPJ e valores tabulares). `h1`/`h2`/`h3` já estão definidos; o `<em>` dentro de `h2`/`h3` é neutro (mantenha a tag, ela é da copy).

**Raios** `--r-app 28px` · `--r-md 20px` · `--r-sm 14px` · `--r-pill`. **Curvas** `--ease` · `--ease-io` · `--ease-pop`. **Medidas** `--container 1280px` · `--gutter` · `--header-h` · `--nav-h`.

**Classes**
- `.sec` + `.sec--green | --deep | --paper | --plum` — toda `<section>`. `.sec--join` aproxima de uma vizinha da mesma cor.
- `.container` — largura e margens.
- `.eyebrow` — rótulo da seção. `.lead`, `.sub` — textos de apoio.
- `.btn` + `.btn--primary | --ghost` + `.btn--lg | --sm | --block | --avatar` — pílulas. Sobre papel o primário fica escuro; dentro de `.app-card` volta a ser menta.
- `.app-card` — superfície que representa o app (verde, raio 28). Conteúdo editorial NÃO vai em caixa: só tipo, espaço e filetes de 2 px.
- `.seal` (`.seal--paper` sobre papel) — selo "Exemplo ilustrativo".
- `.link` · `.num` · `.mono` · `.ia` · `.sr-only`/`.visually-hidden` · `.icon-btn`.
- `.reveal` — entrada por deslocamento, só para OBJETOS (imagem, cartão do app). Não use em texto solto.
- `.say` (+ `style="--d: .4s"`) — fala da julIA que se abre por recorte; dentro de `[data-scene]` só toca quando aparece.
- `.rings` com dois `<i>` — anéis de luz. Só na hero e no fechamento.
- `mark.confirmar` e `[data-pending]` — trechos pendentes: o elemento com `data-pending` só aparece enquanto o `<html>` tem `data-draft`.
- Animações prontas: `stamp`, `draw` (traço com `pathLength="1"` e `stroke-dasharray: 1`), `pulse`, `ring`.

## JavaScript compartilhado (`_base.js`)

Já cuida de: menu, link ativo, `.reveal`, `[data-scene]` (ganha `.is-on` ao aparecer), contadores `[data-count]`, chat, formulário `[data-signup]`, botão `[data-fx]` ("Pausar efeitos" → classe `.no-motion` no `<html>` e evento `julia:fx` no `document`).

No seu `<id>.js`, use os utilitários:
```js
(function () {
  "use strict";
  var J = window.JULIA;            // { $, $$, onceVisible(el, fn, threshold), motionOff(), reducedMotion }
  var el = J.$("[data-minha-coisa]");
  if (!el) return;
  J.onceVisible(el, function () { el.classList.add("is-live"); }, 0.3);
  document.addEventListener("julia:fx", function () { /* parar/retomar movimento */ });
})();
```
Elementos altos (mais altos que a janela no celular) precisam de `threshold` baixo (0.1–0.15).

## Ver o que você fez (obrigatório antes de entregar)

```bash
cd "C:/Users/Ativos/Documents/Site Julia"
python -I v2/build.py preview <id>
node v2/tools/shot.js "http://127.0.0.1:5500/v2/_build/preview-<id>.html" "v2/_build/shots/<id>-1440.jpg" 1440 900 --full
node v2/tools/shot.js "http://127.0.0.1:5500/v2/_build/preview-<id>.html" "v2/_build/shots/<id>-390.jpg" 390 844 --full
```
O servidor local já está no ar. A ferramenta imprime `overflowX` (tem que ser `false`). Outras opções: `--sel=<css>` (rola até o elemento), `--hover=<css>`, `--click=<css>`, `--reduced`, `--eval=<js>`.
**Abra as imagens com a ferramenta Read e critique como diretor de arte**: hierarquia, respiro, alinhamento, nada cortado, nada sobreposto sem intenção, texto correto. Corrija e repita até ficar bom em 1440 e em 390.
