#!/usr/bin/env python3
"""Local-only fallback for existing Python 3. No package installation."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit
import sys
import webbrowser

ROOT = (Path(__file__).resolve().parent.parent / "docs").resolve()
HOST = "127.0.0.1"
PORT = 8765

class Handler(SimpleHTTPRequestHandler):
    def __init__(self,*args,**kwargs):
        super().__init__(*args,directory=str(ROOT),**kwargs)
    def end_headers(self):
        self.send_header("Cache-Control","no-store")
        self.send_header("X-Content-Type-Options","nosniff")
        super().end_headers()
    def guess_type(self,path):
        if str(path).lower().endswith(".gz"):
            return "application/gzip"  # the app decompresses these itself
        if str(path).lower().endswith(".js"):
            return "application/javascript"
        return super().guess_type(path)
    def list_directory(self,path):
        self.send_error(404,"Not found")
        return None
    def send_head(self):
        try:
            raw = unquote(urlsplit(self.path).path)
            if raw == "/":
                self.path = "/index.html"
                raw = "/index.html"
            candidate = Path(self.translate_path(self.path)).resolve()
            if "\\" in raw or "\x00" in raw or ".." in raw.split("/") or (candidate != ROOT and ROOT not in candidate.parents):
                self.send_error(403,"Forbidden")
                return None
            if not candidate.is_file():
                self.send_error(404,"Not found")
                return None
        except (ValueError,OSError):
            self.send_error(400,"Invalid path")
            return None
        return super().send_head()
    def do_POST(self):
        self.send_error(405,"Method not allowed")

if __name__ == "__main__":
    if not (ROOT/"index.html").is_file():
        raise SystemExit("Folder docs tidak lengkap. Ekstrak seluruh ZIP terlebih dahulu.")
    try:
        server = ThreadingHTTPServer((HOST, PORT), Handler)
    except OSError:
        server = ThreadingHTTPServer((HOST, 0), Handler)
    url = f"http://{HOST}:{server.server_address[1]}/"
    print(f"\nJelajah Padurenan V10.8 (kandidat lokal)\n{url}\nPilih Jelajah 5 km (Uji), atau dunia V10.7. Tekan Ctrl+C untuk berhenti.\n",flush=True)
    if "--open" in sys.argv:
        try:
            webbrowser.open(url)
        except Exception:
            print("Buka URL di atas secara manual.")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nServer ditutup.")
    finally:
        server.server_close()
