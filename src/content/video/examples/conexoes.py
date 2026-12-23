"""Vários pedidos, com e sem a mesma conexão."""
import http.client
import http.server
import threading


class Partes(http.server.BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"  # Mantém aberta.
    abertas = 0

    def setup(self):
        Partes.abertas += 1
        super().setup()

    def do_GET(self):
        self.send_response(200)
        self.send_header("Content-Length", "1000")
        self.end_headers()
        self.wfile.write(bytes(1000))

    def log_message(self, *_):
        pass


def baixa(porta, reaproveita):
    Partes.abertas = 0
    con = http.client.HTTPConnection(
        "127.0.0.1", porta
    )
    for n in range(5):
        con.request("GET", f"/720p/{n}.m4s")
        con.getresponse().read()
        if not reaproveita:
            con.close()  # O próximo pedido reabre.
    con.close()
    return Partes.abertas


s = http.server.ThreadingHTTPServer(
    ("127.0.0.1", 0), Partes
)
threading.Thread(
    target=s.serve_forever, daemon=True
).start()
porta = s.server_port
print("nova a cada parte:", baixa(porta, False))
print("sempre a mesma:", baixa(porta, True))
s.shutdown()
# nova a cada parte: 5
# sempre a mesma: 1
