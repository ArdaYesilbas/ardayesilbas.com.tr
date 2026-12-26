# Dizüstünün ekranında duran indirme ekranının resmini çeker (index.html içindeki .baslat bölümü).
# O bölümün görünümü değişince çalıştırılır:  pip install playwright pillow  ve  python3 kaynak/ekran.py
import functools, http.server, io, pathlib, threading
from PIL import Image
from playwright.sync_api import sync_playwright

KOK = pathlib.Path(__file__).resolve().parent.parent
STIL = """.ekran-yuva{display:block!important;visibility:visible!important;position:fixed!important;inset:0;z-index:999}
.baslat{width:100vw!important;height:56.25vw!important}.baslat-bilgi{visibility:hidden}*{transition:none!important}"""


class Sessiz(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


sunucu = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Sessiz, directory=str(KOK)))
threading.Thread(target=sunucu.serve_forever, daemon=True).start()
with sync_playwright() as p:
    t = p.chromium.launch(channel="chrome")
    # Yazı ölçüleri ekranın enine bağlı olduğu için her düzen kendi eninde, büyütülerek çekilir
    for ad, en, kat in (("ekran", 1280, 1.5), ("ekran-dar", 640, 2)):
        s = t.new_page(viewport={"width": en, "height": en * 9 // 16}, device_scale_factor=kat)
        s.route("**/sahne.js*", lambda r: r.abort())
        s.goto(f"http://127.0.0.1:{sunucu.server_port}/")
        s.add_style_tag(content=STIL)
        s.evaluate("document.fonts.ready")
        s.wait_for_timeout(600)
        r = Image.open(io.BytesIO(s.screenshot())).convert("RGB")
        r.save(KOK / f"assets/yurt/{ad}.webp", quality=88, method=6)
        print(ad, r.size, (KOK / f"assets/yurt/{ad}.webp").stat().st_size // 1024, "KB")
    t.close()
