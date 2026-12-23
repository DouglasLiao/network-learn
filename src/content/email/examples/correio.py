"""Um servidor SMTP mínimo e quem fala com ele."""
import smtplib
import socketserver
import threading


class Correio(socketserver.StreamRequestHandler):
    def diz(self, linha):
        print("S:", linha)
        self.wfile.write(f"{linha}\r\n".encode())

    def handle(self):
        self.diz("220 correio.loja.example")
        while linha := self.rfile.readline():
            texto = linha.decode().strip().lower()
            print("C:", texto)
            if texto == "data":
                self.diz("354 Pode mandar")
                self.recebe()
            elif texto == "quit":
                return self.diz("221 Tchau")
            elif "bai@" in texto:
                self.diz("550 Caixa inexistente")
            else:
                self.diz("250 OK")

    def recebe(self):
        while self.rfile.readline() != b".\r\n":
            pass
        self.diz("250 Guardada")


def main():
    casa = ("127.0.0.1", 0)
    with socketserver.TCPServer(casa, Correio) as s:
        threading.Thread(
            target=s.serve_forever, daemon=True
        ).start()
        with smtplib.SMTP(
            *s.server_address,
            local_hostname="casa.example",
        ) as cliente:
            cliente.sendmail(
                "ana@casa.example",
                "bia@loja.example",
                "Subject: Oi!\r\n\r\nTudo bem?",
            )
        s.shutdown()
    # S: 220 correio.loja.example
    # C: ehlo casa.example
    # S: 250 OK
    # C: mail from:<ana@casa.example>
    # S: 250 OK
    # C: rcpt to:<bia@loja.example>
    # S: 250 OK
    # C: data
    # S: 354 Pode mandar
    # S: 250 Guardada
    # C: quit
    # S: 221 Tchau


if __name__ == "__main__":
    main()
