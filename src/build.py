"""Builds ../index.html: inlines the Outfit fonts, ZXing and the scripts into index.src.html.
Run once:  cd src && npm install && python3 build.py"""
import base64, pathlib
root = pathlib.Path(__file__).parent
f = lambda p: (root / p).read_text(encoding="utf-8")
b64 = lambda p: base64.b64encode((root / p).read_bytes()).decode()
fonts = "node_modules/@fontsource/outfit/files/outfit-"
html = f("index.src.html")
rep = {
    "@@F600@@": b64(fonts + "latin-600-normal.woff2"), "@@F700@@": b64(fonts + "latin-700-normal.woff2"),
    "@@F800@@": b64(fonts + "latin-800-normal.woff2"), "@@F600X@@": b64(fonts + "latin-ext-600-normal.woff2"),
    "@@ZXING@@": f("node_modules/@zxing/library/umd/index.min.js").replace("</script", "<\\/script"),
    "@@ENGINE@@": f("engine.js"), "@@MUSIC@@": f("music.js"), "@@RENDER@@": f("render.js"), "@@APP@@": f("app.js"),
}
for k, v in rep.items():
    assert k in html, k
    html = html.replace(k, v)
out = root.parent / "index.html"
out.write_text(html, encoding="utf-8")
print(out, round(len(html) / 1024), "KB")
