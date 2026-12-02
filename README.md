# julIA · site de pré-lançamento

Página estática (HTML, CSS e JavaScript, sem build) com o filme do app na hero.

## Estrutura
- `index.html`, `styles.css`, `script.js`, `assets/`: o site publicado (gerado).
- `v2/_build/`: fontes da página em fragmentos por seção. Edite aqui e gere o site com `python -I v2/build.py final`.
- `v2/SYSTEM.md`: regras e sistema de design. `v2/tools/`: captura de telas e utilitários.
- `video-hero/`: projeto Remotion do filme da hero (`STORYBOARD.json`, cenas em `src/scenes`, versão vertical em `src/vertical`). Dependências e renders não estão no repositório (`npm install`).

## Publicação
Deploy estático na Vercel (só os arquivos do site; ver `.vercelignore`). O site está marcado como `noindex` enquanto houver pendências (`[confirmar]`, e-mail de parceiros e formulário sem serviço de cadastro).
