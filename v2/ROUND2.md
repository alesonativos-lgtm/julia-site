# Rodada 2 de refinamento — pedidos do dono (01/12/2026)

O dono aprovou a direção atual ("no geral já está muito bom") e pediu refinamento: **tirar o aspecto de IA** e deixar **levemente mais premium**, além de mudanças específicas por seção (cada frente recebe as suas).

## O que já mudou na estrutura (feito pelo coordenador)
- A seção "O que é um precatório" (#precatorio) **saiu da página**. O conteúdo vai para o FAQ. Os fragmentos antigos estão em `v2/_archive/`.
- A seção "O que você contrata" (#contrato) também **saiu**. O conteúdo vai para o FAQ, e a fonte está em `v2/_archive/contrato-section.html`.
- O menu não tem mais "O que você contrata".
- **Ordem da página agora:**
  1. hero (verde, filme em tela cheia)
  2. #carteira e #para-quem (papel; #carteira passa a ABRIR o capítulo claro, logo depois da hero)
  3. faixa de pôsteres (deep)
  4. #como-funciona (verde)
  5. #analise (verde)
  6. #riscos (ameixa)
  7. #ativos com #assessores (verde)
  8. #duvidas (papel)
  9. #aviso (verde)
  10. rodapé (deep)

## O que tira o "aspecto de IA" (vale para todas as frentes)
- **Menos texto.** Corte o que é redundante. O dono pediu explicitamente para reduzir texto. Pode resumir e cortar frases da copy quando o pedido da sua seção mandar. Não invente promessas.
- **Menos receitas repetidas.** Nada de rótulo pequeno em caixa alta acima de todo título. Nada de "cartão com lista de checks" genérico. Nada de pílulas e selos espalhados. Nada de tudo com o mesmo raio e a mesma borda fina.
- **Um gesto forte por seção.** Uma imagem, um gráfico, uma composição tipográfica. Espaço com intenção.
- **Imagem real > decoração.** Use fotos e os pôsteres. Elementos gráficos só quando explicam algo.
- **Premium = contenção.** Hierarquia clara, poucas cores por bloco, alinhamentos rigorosos, ritmo vertical consistente, detalhes finos (sombras suaves, profundidade sutil, transições cuidadas).
- **Seções mais curtas:** o dono quer a página menor.

## Regras que continuam valendo (v2/SYSTEM.md)
- Fragmentos só seus.
- ids e ganchos de JS preservados.
- Texto nunca nasce invisível.
- Sem rolagem horizontal (390/768/1024/1440/1920).
- Acessibilidade AA.
- Respeitar `prefers-reduced-motion` e `.no-motion`.
- Nenhum número de rentabilidade apresentado como promessa. Todo número ilustrativo leva o selo "Exemplo ilustrativo" ou uma legenda equivalente.

## Ver o resultado
- **Prévia isolada:** `python -I v2/build.py preview <id>`, depois `node v2/tools/shot.js "http://127.0.0.1:5500/v2/_build/preview-<id>.html" out.jpg 1440 900 --full` (e 390x844).
- **Página inteira:** `python -I v2/build.py stage`, depois `http://127.0.0.1:5500/v2/index.html`.
- **Revisão obrigatória:** abra as capturas com Read e critique como diretor de arte antes de entregar.
