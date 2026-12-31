"""Chirurgiens de garde : petit serveur pour jouer sur le Wi-Fi de la maison.
Rien à installer à part Python. Lance ce fichier, puis ouvre l'adresse affichée sur les téléphones."""
import json, os, queue, socket, sys, threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlparse

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
DOSSIER = os.path.join(os.path.dirname(os.path.abspath(__file__)), "jeu")
VERROU = threading.Lock()
SALLES = {}  # code -> {joueur: {"dit": objet, "file": Queue}}


def diffuser(code):
    """Envoie à chacun ce que tout le monde dit (seul le dernier état compte)."""
    salle = SALLES.get(code, {})
    texte = json.dumps({j: v["dit"] for j, v in salle.items()})
    for v in salle.values():
        try:
            v["file"].get_nowait()
        except queue.Empty:
            pass
        v["file"].put(texte)


class Page(SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=DOSSIER, **k)

    def log_message(self, *a):
        pass

    def end_headers(self):
        if not self.path.startswith(("/img", "/polices")):
            self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def qui(self):
        q = parse_qs(urlparse(self.path).query)
        return q.get("code", [""])[0][:8].upper(), q.get("moi", [""])[0][:16]

    def do_GET(self):
        chemin = urlparse(self.path).path
        if chemin == "/ping":
            self.send_response(200); self.end_headers(); self.wfile.write(b"chirurgiens"); return
        if chemin != "/flux":
            return super().do_GET()
        code, moi = self.qui()
        moi_file = queue.Queue()
        with VERROU:
            SALLES.setdefault(code, {})[moi] = {"dit": {}, "file": moi_file}
            diffuser(code)
        self.send_response(200)
        self.send_header("Content-Type", "text/event-stream")
        self.end_headers()
        try:
            while True:
                try:
                    texte = "data: " + moi_file.get(timeout=2) + "\n\n"
                except queue.Empty:
                    texte = ": toujours là\n\n"
                self.wfile.write(texte.encode()); self.wfile.flush()
        except OSError:
            pass
        finally:
            with VERROU:
                salle = SALLES.get(code, {})
                if salle.get(moi, {}).get("file") is moi_file:
                    del salle[moi]
                    diffuser(code)
                if not salle:
                    SALLES.pop(code, None)

    def do_POST(self):
        code, moi = self.qui()
        n = min(int(self.headers.get("Content-Length", 0)), 20000)
        try:
            dit = json.loads(self.rfile.read(n))
        except ValueError:
            dit = None
        with VERROU:
            j = SALLES.get(code, {}).get(moi)
            if j and isinstance(dit, dict):
                j["dit"] = dit
                diffuser(code)
        self.send_response(204); self.end_headers()


def adresse():
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(("192.168.0.1", 9)); return s.getsockname()[0]
    except OSError:
        return "127.0.0.1"
    finally:
        s.close()


if __name__ == "__main__":
    ThreadingHTTPServer.daemon_threads = True
    s = ThreadingHTTPServer(("", PORT), Page)
    print("\n  CHIRURGIENS DE GARDE\n\n  Sur les deux téléphones (même Wi-Fi), ouvre :\n\n      http://%s:%d\n\n  Laisse cette fenêtre ouverte pendant la partie. Ctrl+C pour arrêter.\n" % (adresse(), PORT), flush=True)
    try:
        s.serve_forever()
    except KeyboardInterrupt:
        pass
