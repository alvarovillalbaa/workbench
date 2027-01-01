"""Build dist/workbench.html for a local WKWebView or offline browser.

Run python3 build.py. Set ESBUILD to a local esbuild binary for an offline build.
"""
import base64
import hashlib
from pathlib import Path
import os
import re
import subprocess

VERSION = "0.28.2"
ROOT = Path(__file__).resolve().parent
PUBLIC = ROOT / "public"
OUTPUT = ROOT / "dist" / "workbench.html"


def csp_hash(text):
    digest = hashlib.sha256(text.encode("utf-8")).digest()
    return "'sha256-" + base64.b64encode(digest).decode() + "'"


def bundle():
    local = [
        ROOT / "node_modules/.bin/esbuild",
        ROOT.parent / "travel-companion/node_modules/.bin/esbuild",
    ]
    exe = os.environ.get("ESBUILD") or next((p for p in local if p.is_file()), None)
    cmd = [str(Path(exe).resolve())] if exe else ["npx", "--yes", "esbuild@" + VERSION]
    if subprocess.check_output(cmd + ["--version"], text=True).strip() != VERSION:
        raise RuntimeError(f"Se necesita esbuild {VERSION}")
    entry = (PUBLIC / "app.mjs").read_text(encoding="utf-8")
    # Native builds have the full shell, so no network fetch or SW is needed.
    check = 'if ("serviceWorker" in navigator)'
    if entry.count(check) != 1:
        raise RuntimeError("Comprueba el arranque offline de app.mjs")
    js = subprocess.check_output(
        cmd + ["--bundle", "--minify", "--format=iife", "--target=safari17", "--sourcefile=app.mjs"],
        cwd=PUBLIC, input=entry.replace(check, "if (false)"), text=True,
    )
    css = (PUBLIC / "style.css").read_text(encoding="utf-8")
    if "</script" in js.lower() or "</style" in css.lower() or "./sw.js" in js:
        raise RuntimeError("Contenido inválido en el archivo autocontenido")
    html = (PUBLIC / "index.html").read_text(encoding="utf-8")
    policy = (
        "default-src 'none'; script-src " + csp_hash(js) +
        "; style-src " + csp_hash(css) +
        "; img-src data: blob:; worker-src 'self'; connect-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'"
    )
    html = re.sub(r"content=\"default-src [^\"]+\"", 'content="' + policy + '"', html)
    icon = base64.b64encode((PUBLIC / "icon.svg").read_bytes()).decode()
    html = html.replace('<link rel="manifest" href="./app.webmanifest" />', "")
    html = html.replace("./icon.svg", "data:image/svg+xml;base64," + icon)
    html = html.replace('<link rel="stylesheet" href="./style.css" />', f"<style>{css}</style>")
    html = html.replace('<script type="module" src="./app.mjs"></script>', f"<script>{js}</script>")
    if policy not in html or '<script src=' in html or 'href="./' in html or 'src="./' in html:
        raise RuntimeError("La plantilla conserva archivos externos o carece de CSP")
    notices = "\n".join((ROOT / name).read_text(encoding="utf-8")
                        for name in ("LICENSE", "LICENSE.wearables-kit"))
    if "--" in notices:
        raise RuntimeError("Comprueba los avisos de licencia")
    html = html.replace("</head>", "<!-- Workbench / Wearables Kit · bridge.js\n" + notices + "-->\n</head>", 1)
    OUTPUT.parent.mkdir(exist_ok=True)
    OUTPUT.write_bytes(html.encode())
    print(OUTPUT)


if __name__ == "__main__":
    bundle()
