#!/usr/bin/env python3
"""Local server for the UX review agent (stdlib only).

Serves the built site (dist/) at http://127.0.0.1:PORT/Classroom-Tools/ like
GitHub Pages does, so fonts, CSS and iframes load from one origin.

When a page is requested with ?ux=1 (or is inside an iframe of such a page,
via the ux_probe cookie), the server adds scripts/ux/probe.js before </body>.
The probe measures the page and writes its findings into <pre id="ux-results">,
which headless Chrome's --dump-dom then prints.

    python scripts/ux/serve.py [port]      (default 4399)
"""
import http.server
import os
import sys
from html import escape as html_escape
from urllib.parse import urlsplit, parse_qs

ROOT = os.path.dirname(os.path.abspath(__file__))
DIST = os.path.normpath(os.path.join(ROOT, "..", "..", "dist"))
BASE = "/Classroom-Tools/"
PROBE = os.path.join(ROOT, "probe.js")


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=DIST, **k)

    def log_message(self, *a):
        pass

    def translate_path(self, path):
        p = urlsplit(path).path
        if p.startswith(BASE):
            p = "/" + p[len(BASE):]
        return super().translate_path(p)

    def do_GET(self):
        parts = urlsplit(self.path)
        if parts.path == "/__ux/probe.js":
            return self._send(open(PROBE, "rb").read(), "application/javascript")
        if parts.path == "/__ux/frame":
            # Exact-size frame: headless Chrome will not make a window narrower than ~500px,
            # so phone widths are tested in an iframe of the requested size.
            q = parse_qs(parts.query)
            w, h, u = q.get("w", ["1366"])[0], q.get("h", ["768"])[0], q.get("u", [BASE])[0]
            sep = "&" if "?" in u else "?"
            body = (f'<!doctype html><html lang="en"><head><title>frame</title><style>html,body{{margin:0;background:#888}}'
                    f'iframe{{border:0;display:block;width:{int(w)}px;height:{int(h)}px;background:#fff}}</style></head>'
                    f'<body><iframe src="{html_escape(u + sep + "ux=1")}"></iframe>'
                    f'<script src="/__ux/probe.js"></script></body></html>')
            return self._send(body.encode(), "text/html; charset=utf-8", cookie=True)
        if not parts.path.startswith(BASE):
            self.send_response(302)
            self.send_header("Location", BASE)
            self.end_headers()
            return
        want = "ux" in parse_qs(parts.query) or "ux_probe=1" in (self.headers.get("Cookie") or "")
        fs = self.translate_path(self.path)
        if os.path.isdir(fs):
            if not parts.path.endswith("/"):
                self.send_response(301)
                self.send_header("Location", parts.path + "/" + ("?" + parts.query if parts.query else ""))
                self.end_headers()
                return
            fs = os.path.join(fs, "index.html")
        elif not os.path.exists(fs) and os.path.exists(fs + ".html"):
            fs += ".html"
        if want and not os.path.exists(fs):
            msg = f'<!doctype html><html><body><pre id="ux-results">PAGE | 404 NOT FOUND: {html_escape(parts.path)}</pre></body></html>'
            return self._send(msg.encode(), "text/html; charset=utf-8", status=404)
        if want and fs.endswith(".html") and os.path.exists(fs):
            html = open(fs, "rb").read().decode("utf-8", "replace")
            early = ("<script>window.__uxErr=[];addEventListener('error',function(e){var t=e.target;"
                     "__uxErr.push(t&&t!==window?'load failed: '+(t.src||t.href||t.tagName):"
                     "(e.message+' @'+(e.filename||'').split('/').pop()+':'+e.lineno))},true);"
                     "addEventListener('unhandledrejection',function(e){__uxErr.push('promise: '+e.reason)});</script>")
            h = html.lower().find("<head>")
            html = html[:h + 6] + early + html[h + 6:] if h >= 0 else early + html
            tag = '<script src="/__ux/probe.js"></script>'
            i = html.lower().rfind("</body>")
            html = html[:i] + tag + html[i:] if i >= 0 else html + tag
            return self._send(html.encode("utf-8"), "text/html; charset=utf-8", cookie=True)
        if not os.path.exists(fs):
            nf = os.path.join(DIST, "404.html")
            body = open(nf, "rb").read() if os.path.exists(nf) else b"404"
            return self._send(body, "text/html; charset=utf-8", status=404)
        return super().do_GET()

    def _send(self, body, ctype, status=200, cookie=False):
        self.send_response(status)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        if cookie:
            self.send_header("Set-Cookie", "ux_probe=1; Path=/; Max-Age=600")
        self.end_headers()
        self.wfile.write(body)


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 4399
    if not os.path.isdir(DIST):
        sys.exit("No dist/ folder. Build the site first (npm run build), or ask render-and-site to.")
    print(f"Serving {DIST} at http://127.0.0.1:{port}{BASE}", flush=True)
    http.server.ThreadingHTTPServer(("127.0.0.1", port), Handler).serve_forever()
