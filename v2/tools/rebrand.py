"""Troca as menções à Ativos pela julIA nos fragmentos do site (pedido do dono, 02/12/2026).

Idempotente: pode rodar de novo depois de outras edições. Não mexe em nomes de arquivo
(assets/ativos-*), no nome legal "JULIA TECNOLOGIA EM ATIVOS JUDICIAIS LTDA", em e-mails nem em URLs.

  python -I v2/tools/rebrand.py
"""
import os
import re
import sys

B = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "_build")

# (arquivo, trecho antigo, trecho novo) — frases reescritas para não ficarem autorreferentes ("julIA da julIA").
PAIRS = [
    ("_shell.html", "Assistente virtual da Ativos Precatórios", "Sua assistente de investimentos em precatórios"),
    ("hero.html", "A julIA é uma assistente virtual da Ativos Precatórios.", "A julIA é a sua assistente virtual de investimentos em precatórios."),
    ("hero.html", "assistente virtual da Ativos.</p>", "sua assistente virtual.</p>"),
    ("hero.html", "que já passaram pela análise jurídica da Ativos.", "que já passaram pela análise jurídica da julIA."),
    ("carteira.html", "julIA, assistente virtual da Ativos, de braços cruzados", "julIA, assistente virtual, de braços cruzados"),
    ("produto.html", "A análise jurídica fica com a equipe da Ativos.", "A análise jurídica fica com a equipe da julIA."),
    ("produto.html", "A Ativos negocia e analisa", "A julIA negocia e analisa"),
    ("produto.html", "A Ativos negocia cada precatório com capital próprio. Antes de chegar à julIA,", "A julIA negocia cada precatório com capital próprio. Antes de chegar até você,"),
    ("ativos.html", 'alt="Equipe da Ativos Precatórios reunida', 'alt="Equipe da julIA reunida'),
    ("produto.html", "a equipe da Ativos cuida da formalização", "a equipe da julIA cuida da formalização"),
    ("contrato.html", "A análise jurídica fica com a equipe da Ativos.", "A análise jurídica fica com a equipe da julIA."),
    ("ativos.html", "Criada dentro da Ativos Precatórios, de <em>Recife</em>,", "Criada em <em>Recife</em>,"),
    ("ativos.html", "Integrante da equipe da Ativos no escritório", "Integrante da equipe da julIA no escritório"),
    ("ativos.html", "a equipe da Ativos apresenta como funciona", "a equipe da julIA apresenta como funciona"),
    ("fecho.html", "A Ativos negocia os precatórios com capital próprio", "A julIA negocia os precatórios com capital próprio"),
    ("fecho.html", "A julIA é a assistente virtual da conta de investimento em precatórios da Ativos Precatórios.", "A julIA é a assistente virtual da sua conta de investimento em precatórios."),
    ("fecho.html", "A análise jurídica é feita pela equipe da Ativos antes de o crédito chegar à julIA.", "A análise jurídica é feita pela equipe da julIA antes de o crédito ser oferecido a você."),
    ("fecho.html", "julIA, assistente virtual da Ativos, de braços cruzados", "julIA, assistente virtual, de braços cruzados"),
    ("fecho.html", "Aceito receber comunicações da julIA e da Ativos Precatórios,", "Aceito receber comunicações da julIA,"),
    ("footer.html", "A julIA é um produto da Ativos Precatórios.", "A julIA é um produto da JULIA Tecnologia em Ativos Judiciais Ltda."),
    ("footer.html", "A Ativos Precatórios é remunerada", "A julIA é remunerada"),
    ("_base.js", "A Ativos negocia o precatório com capital próprio", "A julIA negocia o precatório com capital próprio"),
    ("_base.js", "feitas pela equipe da Ativos,", "feitas pela equipe da julIA,"),
    ("_base.js", "a assistente virtual da conta de investimento em precatórios da Ativos Precatórios.", "a assistente virtual da sua conta de investimento em precatórios."),
    ("_base.js", "A equipe da Ativos usa tecnologia", "A equipe da julIA usa tecnologia"),
    ("_base.js", "Fui criada pela Ativos Precatórios, de Recife,", "Fui criada em Recife,"),
]


def main():
    changed = 0
    for fn, old, new in PAIRS:
        p = os.path.join(B, fn)
        if not os.path.exists(p):
            continue
        s = open(p, encoding="utf-8").read()
        if old in s:
            s = s.replace(old, new)
            open(p, "w", encoding="utf-8", newline="\n").write(s)
            changed += 1
    # Linha do ecossistema Ativos (marcas da Ativos): sai da página.
    p = os.path.join(B, "ativos.html")
    s = open(p, encoding="utf-8").read()
    s2 = re.sub(r'\s*<p class="team__eco">[^<]*(?:<[^>]+>[^<]*)*?</p>', "", s, count=1)
    if s2 != s:
        open(p, "w", encoding="utf-8", newline="\n").write(s2)
        changed += 1
    # Assinatura "por Ativos Precatórios" no rodapé: sai (o nome legal já está na linha do CNPJ).
    p = os.path.join(B, "footer.html")
    s = open(p, encoding="utf-8").read()
    s2 = re.sub(r'\s*<span class="footer__by">por Ativos Precatórios</span>', "", s)
    if s2 != s:
        open(p, "w", encoding="utf-8", newline="\n").write(s2)
        changed += 1
    # O que sobrar
    left = []
    for fn in sorted(os.listdir(B)):
        if fn.startswith("preview-") or not fn.endswith((".html", ".js")):
            continue
        for i, line in enumerate(open(os.path.join(B, fn), encoding="utf-8"), 1):
            for m in re.finditer(r"\bAtivos\b", line):
                ctx = line[max(0, m.start() - 40): m.end() + 40]
                if "ATIVOS JUDICIAIS" in ctx.upper() or "Ativos Judiciais" in ctx or "<!--" in line:
                    continue
                left.append("%s:%d: %s" % (fn, i, ctx.strip()))
    print("trocas:", changed)
    print("restantes:", len(left))
    for l in left:
        print("  ", l)


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    main()
