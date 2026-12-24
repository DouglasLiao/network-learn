"""Dois aparelhos e um servidor POP3 mínimo."""
import poplib
import socketserver
import threading

CAIXA = ["Oi!", "Fotos"]


class Pop(socketserver.StreamRequestHandler):
    def diz(self, linha):
        self.wfile.write(f"{linha}\r\n".encode())

    def handle(self):
        marcadas = set()
        self.diz("+OK")
        while linha := self.rfile.readline():
            cmd, *resto = linha.decode().split()
            i = int(resto[0]) - 1 if (
                cmd in ("RETR", "DELE")) else None
            if cmd == "STAT":
                self.diz(f"+OK {len(CAIXA)} 0")
            elif cmd == "RETR":
                self.diz(f"+OK\r\n{CAIXA[i]}\r\n.")
            else:
                if cmd == "DELE":
                    marcadas.add(i)
                self.diz("+OK")
            if cmd == "QUIT":
                # Só agora o servidor apaga.
                CAIXA[:] = [
                    m for n, m in enumerate(CAIXA)
                    if n not in marcadas]
                return


def baixa(endereco):
    pop = poplib.POP3(*endereco)
    pop.user("bia")
    pop.pass_("segredo")
    quantas, _ = pop.stat()
    novas = []
    for n in range(1, quantas + 1):
        novas += pop.retr(n)[1]
        pop.dele(n)
    pop.quit()
    return [m.decode() for m in novas]


def main():
    casa = ("127.0.0.1", 0)
    with socketserver.TCPServer(casa, Pop) as s:
        threading.Thread(
            target=s.serve_forever, daemon=True
        ).start()
        print("Celular:", baixa(s.server_address))
        print("Outro:", baixa(s.server_address))
        s.shutdown()
    # Celular: ['Oi!', 'Fotos']
    # Outro: []


if __name__ == "__main__":
    main()
