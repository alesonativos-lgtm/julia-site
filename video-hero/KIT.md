# Kit do filme da hero da julIA

Projeto Remotion (React renderizado frame a frame). Quadro **1920×1080, 30 fps**.
Cada cena é um arquivo em `src/scenes/<Nome>.jsx` com `export default function`, sem props obrigatórias.
Dentro da cena, `useCurrentFrame()` devolve o frame **relativo ao início da cena** (frame 0 = a cena começa a entrar).

## Arquivos que já existem (não edite)

| Arquivo | O que tem |
|---|---|
| `src/brand.js` | `brand` (cores, fontes, `safe`) |
| `src/lib/motion.js` | `ease.{out,inOut,in,soft}`, `progress(f, start, dur, easing)`, `tween(f, start, dur, from, to, easing)`, `sec()`, `settle()`, `stagger()`, `clamp01()`, `mix()` |
| `src/lib/Camera.jsx` | `Camera` (push-in por keyframes), `CircleWipe`, `Push`, `Grain`, `Vignette`, `Blur` |
| `src/lib/Type.jsx` | `MaskLine`, `Chars`, `Words`, `Counter`, `Label`, `Rule` |
| `src/lib/Kit.jsx` | tudo abaixo |
| `src/data.js` | os valores simulados do filme (use SEMPRE estes, nunca invente números na cena) |
| `src/scenes/KitTest.jsx` | exemplo completo de uma cena |

## `src/lib/Kit.jsx`

- `Aurora({preset: 'a'|'b'|'c', rings, lines, tone: 'dark'|'light'})` — fundo da cena (envolve tudo). `lines: [{x, y, r, delay, a}]` desenha círculos finos.
- `Spark({keys, clicks, from, to, size})` — a faísca-cursor. `keys: [{f, x, y, s, arc}]` em px do quadro; `clicks: [frame]` gera a onda de clique. Coloque **fora** do `<Camera>` se a câmera se move pouco, ou dentro se precisar acompanhar o conteúdo.
- `sparkAt(keys, f)` — posição da faísca num frame (para sincronizar um clique com um botão).
- `Phrase({text, delay, size, gap, em: 'box'|'color'|'serif', align, color})` — frase cinética. `*palavra*` marca a palavra forte, `\n` quebra linha. Uma palavra forte por frase.
- `Tag({children, delay})` — rótulo mono pequeno em caixa alta.
- `Disclaimer()` — NÃO use. A camada fixa `src/lib/Hud.jsx` já desenha, em TODOS os quadros e fora da câmera, `● EM PRÉ-LANÇAMENTO` (topo-esquerda, y≈48–90) e `● SIMULAÇÃO · VALORES ILUSTRATIVOS` (base-esquerda, y≈990–1036). Não desenhe nada nessas faixas do lado esquerdo (x < 900, y < 110 ou y > 970).
- `Logo({w, p})` — wordmark oficial; `p` 0→1 revela da esquerda para a direita.
- `Icon({name, size, color})` — `wallet trend calendar layers search heart landmark check arrow right bell pin clock grid shield doc down coins`.
- `Glass({w, h, pad, radius})` — cartão padrão do app.
- `Pill({h, px, size, press, ghost})` — botão menta; `press` 0→1 afunda no clique.
- `Chip({icon, on})` — chip de filtro.
- `Bar({p})` — barra de progresso.
- `Poster({slug, w})` — pôster de estado (3:4). Slugs: `uniao-federal sao-paulo rio-de-janeiro bahia pernambuco minas-gerais ceara parana santa-catarina rio-grande-do-sul espirito-santo goias distrito-federal mato-grosso mato-grosso-do-sul piaui amazonas para acre amapa`. Largura nativa 330 px (fica nítido até ~420).
- `AppNav({active, initials, balance, w})` — barra superior do app.
- `StatCard({icon, label, value, sub, accent, w, h})` — indicador do painel.
- `OppCard({kind, title, ente, court, rate, term, funded, min, cta, press, w})` — cartão de oportunidade.
- `Count({from, to, delay, dur, format})` — número que conta. Formatos: `brl(v, casas)` → `R$ 1.000,00`; `num(v, casas)` → `1.000`.
- `Tilt({keys, persp})` — bloco em perspectiva 3D por keyframes `[{f, rx, ry, rz, x, y, z, s}]` (as telas "voam" e pousam).
- `Rise({delay, dur, from})` — entrada padrão de um bloco (sobe e é revelado por recorte).

## Regras de direção (o que separa de "feito por IA")

1. **Texto nunca aparece por fade.** Use `Phrase`, `MaskLine`, `Tag`, `Rise` (máscara/recorte + deslocamento).
2. **Easing:** entradas `ease.out`, câmera/wipes `ease.inOut`, saídas `ease.in`, contadores `ease.soft`. Nunca linear, nunca bounce.
3. **Cascata:** elementos entram com 2–4 frames de diferença e se sobrepõem; nada entra em fila.
4. **Nada fica parado:** toda cena tem `<Camera keys={[{f: 0, s: 1}, {f: fim, s: 1.05}]}>` por baixo.
5. **Uma ideia por cena.** A frase da cena tem 2–6 palavras, tamanho ≥ 84 px, alinhada à esquerda na margem de 120 px (centralize só a assinatura).
6. **Leitura:** a frase precisa ficar assentada por pelo menos `palavras / 3` segundos; segure 8–15 frames depois de cada revelação.
7. **A cena entra por uma transição de ~26 frames** e continua renderizando 26 frames depois do fim (por baixo da próxima). Comece as animações no frame ~4, deixe o conteúdo principal visível até o frame ~18 e **mantenha o estado final** até o último frame (não faça os elementos saírem, a menos que o roteiro peça).
8. **Interface legível:** rótulos da interface que importam ≥ 20 px; valores ≥ 30 px. O filme é exibido com ~1200 px de largura na hero.
9. **Valores:** só os de `src/data.js`. Taxa sempre com "Retorno projetado", prazo sempre com "Prazo estimado". Nada de "garantido", "seguro", "sem risco".
10. **Determinismo:** sem `Math.random()`, sem `Date`, sem rede. Sem `filter: blur()` em áreas grandes.
11. Português do Brasil revisado (acentos, R$ 1.000,00, a.a., meses).

## Conferir a própria cena

```bash
cd "C:/Users/Ativos/Documents/Site Julia/video-hero"
npx remotion still src/entries/<id>.jsx Scene out/stills/<id>-f060.png --frame=60 --gl=angle
```
Renderize 3–4 frames (começo, meio de um movimento, estado final) e **olhe as imagens** antes de entregar:
hierarquia clara, nada cortado ou colado na borda, nada sobreposto sem intenção, texto correto.

## Montagem, continuidade e loop (LEIA)

- O roteiro completo e aprovado está em `STORYBOARD.json` (9 cenas, 32 s = 960 quadros). Cada cena tem `ui` (layout exato e valores), `action` (o que a faísca faz, quadro a quadro), `motion` e `transitionOut`. Siga-o; onde ele conflitar com este guia, o roteiro vale.
- Os tempos ficam em `src/timeline.json`. **Não há transição automática entre cenas (`wipe: 0`)**: o filme corta seco de uma cena para a próxima. A continuidade é desenhada: o **último quadro da cena N e o primeiro da cena N+1 precisam coincidir** nos elementos compartilhados (mesma posição, tamanho e estado — por exemplo, a palavra "Você" fixa em x=120 entre s2/s3 e s6/s7, o pôster da União Federal que vira o cabeçalho do cartão, o painel que vira fundo em s8). Cada cena faz a própria saída nos últimos ~12 quadros e a própria entrada nos primeiros ~14, conforme `transitionOut` da cena anterior.
- Para conferir uma emenda, renderize o último quadro da cena N e o quadro 0 da cena N+1 e compare.
- **Loop:** o quadro 959 (fim de s9) tem de ser idêntico ao quadro 0 (início de s1). Por isso s1 e s9 usam o MESMO fundo parado (sem deriva) e o mesmo bloco de assinatura; exporte o bloco de s9 como componente `Lockup` em `src/scenes/Lockup.jsx` e use `SPARK_REST` de `src/data.js` nas duas cenas. Câmera em escala 1,00 no fim de s9 e no começo de s1.
- **Fundo:** `Aurora` deriva com o quadro local da cena. Para os anéis não "pularem" no corte entre cenas, passe `rings` explícitos com `dx/dy/dr` = 0 (fundo parado) ou combine a deriva com a cena vizinha. Para o fundo claro de s4, use `tone="light"`.
- Pré-visualização isolada de uma cena (já com a camada fixa por cima): `npx remotion still src/entries/s3.jsx Scene out/stills/s3-f045.png --frame=45 --gl=angle` (quadro local da cena).
- Filme inteiro em baixa: `npx remotion render src/index.jsx Main out/draft.mp4 --scale=0.5 --crf=26 --props='{"quality":"draft"}' --gl=angle`.
