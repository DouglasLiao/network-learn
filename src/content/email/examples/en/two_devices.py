"""Two devices and a minimal POP3 server."""
import poplib
import socketserver
import threading

MAILBOX = ["Hi!", "Photos"]


class Pop(socketserver.StreamRequestHandler):
    def say(self, line):
        self.wfile.write(f"{line}\r\n".encode())

    def handle(self):
        marked = set()
        self.say("+OK")
        while line := self.rfile.readline():
            cmd, *rest = line.decode().split()
            i = int(rest[0]) - 1 if (
                cmd in ("RETR", "DELE")) else None
            if cmd == "STAT":
                self.say(f"+OK {len(MAILBOX)} 0")
            elif cmd == "RETR":
                self.say(f"+OK\r\n{MAILBOX[i]}\r\n.")
            else:
                if cmd == "DELE":
                    marked.add(i)
                self.say("+OK")
            if cmd == "QUIT":
                # Only now does the server delete.
                MAILBOX[:] = [
                    m for n, m in enumerate(MAILBOX)
                    if n not in marked]
                return


def download(address):
    pop = poplib.POP3(*address)
    pop.user("bia")
    pop.pass_("secret")
    count, _ = pop.stat()
    fresh = []
    for n in range(1, count + 1):
        fresh += pop.retr(n)[1]
        pop.dele(n)
    pop.quit()
    return [m.decode() for m in fresh]


def main():
    home = ("127.0.0.1", 0)
    with socketserver.TCPServer(home, Pop) as s:
        threading.Thread(
            target=s.serve_forever, daemon=True
        ).start()
        print("Phone:", download(s.server_address))
        print("Other:", download(s.server_address))
        s.shutdown()
    # Phone: ['Hi!', 'Photos']
    # Other: []


if __name__ == "__main__":
    main()
