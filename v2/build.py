"""Monta a home v2 a partir dos fragmentos em v2/_build.

  python -I v2/build.py preview <id>   -> v2/_build/preview-<id>.html  (só aquela seção; abre em /v2/_build/preview-<id>.html)
  python -I v2/build.py stage          -> v2/index.html (página inteira de preparação; abre em /v2/)
  python -I v2/build.py final          -> index.html, styles.css, script.js na raiz do site

Fragmentos: <id>.html (marcação da seção), <id>.css, <id>.js (opcional).
Escreva os caminhos de mídia na forma final ("assets/arquivo.webp"); o build ajusta para a preparação.
"""
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
B = os.path.join(HERE, "_build")
ORDER = ["hero", "carteira", "produto", "contrato", "riscos", "ativos", "fecho"]


def rd(name):
    p = os.path.join(B, name)
    return open(p, encoding="utf-8").read() if os.path.exists(p) else ""


def assemble(ids, with_footer):
    shell = rd("_shell.html")
    css = [rd("_base.css")]
    js = [rd("_base.js")]
    for i in ORDER:
        frag = rd(i + ".html") if i in ids else ""
        shell = shell.replace("<!--@%s-->" % i, frag)
        if i in ids:
            css.append("\n/* ======================= %s ======================= */\n" % i + rd(i + ".css"))
            j = rd(i + ".js")
            if j.strip():
                js.append("\n/* ======================= %s ======================= */\n" % i + j)
    footer = rd("footer.html") if with_footer else ""
    shell = shell.replace("<!--@footer-->", footer)
    if with_footer:
        css.append("\n/* ======================= footer ======================= */\n" + rd("footer.css"))
    return shell, "\n".join(css), "\n".join(js)


def staged(s):
    # caminhos relativos "assets/..." viram absolutos na preparação
    return re.sub(r"([\"'(=,\s])assets/", r"\1/assets/", s)


def write(path, text):
    with open(path, "w", encoding="utf-8", newline="\n") as fh:
        fh.write(text)


def main():
    mode = sys.argv[1] if len(sys.argv) > 1 else "stage"
    if mode == "preview":
        sid = sys.argv[2]
        html, css, js = assemble([sid], sid == "fecho")
        html = html.replace("<!--@styles-->", "<style>\n%s\n</style>" % css)
        html = html.replace("<!--@scripts-->", "<script>\n%s\n</script>" % js)
        out = os.path.join(B, "preview-%s.html" % sid)
        write(out, staged(html))
        print("ok", out)
        return
    html, css, js = assemble(ORDER, True)
    html = html.replace("<!--@styles-->", '<link rel="stylesheet" href="styles.css">')
    html = html.replace("<!--@scripts-->", '<script src="script.js"></script>')
    if mode == "stage":
        write(os.path.join(HERE, "index.html"), staged(html))
        write(os.path.join(HERE, "styles.css"), staged(css))
        write(os.path.join(HERE, "script.js"), staged(js))
        print("ok stage")
    elif mode == "final":
        root = os.path.dirname(HERE)
        write(os.path.join(root, "index.html"), html)
        write(os.path.join(root, "styles.css"), css)
        write(os.path.join(root, "script.js"), js)
        print("ok final")


main()
