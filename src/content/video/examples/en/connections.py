"""Several requests, with and without reuse."""
import http.client
import http.server
import threading


class Segments(http.server.BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"  # Keeps it open.
    opened = 0

    def setup(self):
        Segments.opened += 1
        super().setup()

    def do_GET(self):
        self.send_response(200)
        self.send_header("Content-Length", "1000")
        self.end_headers()
        self.wfile.write(bytes(1000))

    def log_message(self, *_):
        pass


def download(port, reuse):
    Segments.opened = 0
    con = http.client.HTTPConnection(
        "127.0.0.1", port
    )
    for n in range(5):
        con.request("GET", f"/720p/{n}.m4s")
        con.getresponse().read()
        if not reuse:
            con.close()  # The next one reopens it.
    con.close()
    return Segments.opened


s = http.server.ThreadingHTTPServer(
    ("127.0.0.1", 0), Segments
)
threading.Thread(
    target=s.serve_forever, daemon=True
).start()
port = s.server_port
print("new for each segment:", download(port, False))
print("always the same:", download(port, True))
s.shutdown()
# new for each segment: 5
# always the same: 1
