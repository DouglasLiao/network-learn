"""O servidor guarda a mensagem e cai sem o 250."""
import smtplib
import socketserver
import threading

CAIXA = []


class Correio(socketserver.StreamRequestHandler):
    def diz(self, linha):
        self.wfile.write(f"{linha}\r\n".encode())

    def handle(self):
        self.diz("220 correio.loja.example")
        for linha in self.rfile:
            cmd = linha.strip().lower()
            if cmd == b"data":
                self.diz("354 Pode mandar")
                for texto in self.rfile:
                    if texto == b".\r\n":
                        break
                CAIXA.append("Oi!")
                if len(CAIXA) == 1:
                    return  # cai sem dizer 250
            if cmd == b"quit":
                return self.diz("221 Tchau")
            self.diz("250 OK")


def tenta(endereco):
    with smtplib.SMTP(
        *endereco, local_hostname="casa.example"
    ) as cliente:
        cliente.sendmail(
            "ana@casa.example",
            "bia@loja.example",
            "Message-ID: <1@casa>\r\n\r\nOi!",
        )


def main():
    casa = ("127.0.0.1", 0)
    with socketserver.TCPServer(casa, Correio) as s:
        threading.Thread(
            target=s.serve_forever, daemon=True
        ).start()
        for vez in (1, 2):
            try:
                tenta(s.server_address)
                print(vez, "entregue")
            except smtplib.SMTPServerDisconnected:
                print(vez, "caiu, fica na fila")
        s.shutdown()
    print("Na caixa da Bia:", len(CAIXA))
    # 1 caiu, fica na fila
    # 2 entregue
    # Na caixa da Bia: 2


if __name__ == "__main__":
    main()
