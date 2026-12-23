# Literatura

Dois livros sustentam o conteúdo:

- **Kurose e Ross**, *Redes de Computadores e a Internet: uma abordagem top-down*, 6ª ed., Pearson, 2013. Dá
  a ordem das lições, da aplicação para baixo.
- **Forouzan**, *Comunicação de Dados e Redes de Computadores*, 4ª ed., McGraw-Hill, 2010. Dá o detalhe de
  cada camada, sobretudo da física, que o Kurose quase não trata.

A seção 5.7 do Kurose, "Um dia na vida de uma solicitação de página Web", inspirou o fio da jornada e a linha do tempo
da última lição.

Os textos, desenhos e simuladores são próprios. Nada foi copiado dos livros, e os PDFs não entram no
repositório nem nas imagens Docker.

## O que cada lição aborda

"Abordado" quer dizer que o assunto aparece no texto ou no simulador, não que a lição substitua o capítulo.
A última coluna traz a indicação de leitura mostrada na própria lição, que é mais ampla.

| Lição | Kurose e Ross | Forouzan | Leitura indicada na lição |
|---|---|---|---|
| 1. Aplicação | 2.2 A Web e o HTTP: mensagens, cookies e GET condicional. 2.5 DNS | 25 DNS: hierarquia, resolução e registros. 27.3 HTTP | Kurose 2.1, 2.2 e 2.5. Forouzan 25 e 27 |
| 2. Transporte | 3.3 UDP, nas abas. 3.5 TCP: segmento, entrega confiável, controle de fluxo e conexão. 3.7 Congestionamento no TCP | 23.2 UDP, nas abas. 23.3 TCP. 24.3 e 24.4 Controle de congestionamento | Kurose 3.3 a 3.7. Forouzan 23 e 24 |
| 3. Rede | 4.1.1 Repasse e roteamento. 4.4.1 Formato do datagrama e fragmentação. 4.4.3 ICMP e traceroute. 4.5.1 Estado de enlace. 4.5.2 Vetor de distâncias. 4.6 RIP, OSPF e BGP, só comparados | 20.2 IPv4. 21.2 ICMP. 22.2 Encaminhamento. 22.3 Roteamento unicast | Kurose 4.3 a 4.6. Forouzan 19 a 22 |
| 4. Enlace | 5.2.3 CRC. 5.3.2 Acesso aleatório, com CSMA/CD simulado. 5.4.1 a 5.4.3 ARP, Ethernet e comutadores. 6.3.2 Acesso ao meio no Wi-Fi | 10.4 Códigos cíclicos. 12.1 Acesso randômico. 13.2 Ethernet-padrão. 15.1 Dispositivos de conexão. 21.1 Mapeamento de endereços | Kurose 5.2 a 5.4 e 6.3. Forouzan 10 a 15 e 21 |
| 5. Física | 1.2.2 Meios físicos. 1.4.1 Atrasos | 3.3 a 3.6 Sinais digitais, perda, limites e desempenho. 4.1 Conversão digital-digital. 4.2 Amostragem. 5.1 Conversão digital-analógica. 7.1 e 7.2 Meios de transmissão | Kurose 1.2.2 e 1.4. Forouzan 3, 4, 5 e 7 |
| 6. Segurança | 8.2 Criptografia. 8.3 Integridade e assinaturas. 8.6 SSL. 8.9.1 Firewalls | 30.2 e 30.3 Chaves simétrica e assimétrica. 31.1 Serviços de segurança. 32.2 SSL/TLS. 32.4 Firewalls | Kurose 8. Forouzan 30 a 32 |
| 7. Destino | 1.5 Camadas e encapsulamento. 3.3.2 Soma de verificação. 5.7 Um dia na vida de uma solicitação de página Web | 2.4 Conjunto TCP/IP. 10.5 Checksum | Kurose 1.5, 3.3 e 5.7. Forouzan 2 e 10 |
| Ping: Rede e Destino | 1.4 Atrasos. 4.4.3 ICMP, ping e traceroute | 21.2 ICMP | Kurose 1.4 e 4.4.3. Forouzan 21.2 |
| Wi-Fi: Enlace e Rede | 4.4.2 DHCP. 6.3 Wi-Fi: associação, quadro e CSMA/CA. 8.8 Proteção de redes sem fio | 14.1 IEEE 802.11. 21.1 DHCP | Kurose 4.4.2, 6.3 e 8.8. Forouzan 14.1 e 21.1 |
| E-mail: Aplicação | 2.4 Correio eletrônico: SMTP, formato das mensagens e acesso à caixa | 26.2 Correio eletrônico | Kurose 2.4 e 8.5. Forouzan 26.2 |
| Voz: Aplicação e Transporte | 7.3 Voz sobre IP: atraso, variação e perda. 7.4 RTP e SIP | 29.6 RTP. 29.7 RTCP. 29.8 Voz sobre IP | Kurose 7.3 e 7.4. Forouzan 29.6 a 29.8 |
| Vídeo: Aplicação e Transporte | 2.2.2 Conexões persistentes. 7.2.2 a 7.2.4 Vídeo por HTTP, DASH e CDNs | 29.3 Streaming de áudio e vídeo armazenado | Kurose 7.2. Forouzan 29.3 |
| VPN: Rede e Segurança | 8.7 IPsec e VPNs: AH, ESP, associações e datagrama | 32.1 IPSec | Kurose 8.7. Forouzan 32.1 |

## O que ficou de fora

Estes assuntos dos livros não têm conteúdo próprio, ou são só citados de passagem.

| Camada | Kurose e Ross | Forouzan |
|---|---|---|
| Aplicação | 2.3 FTP, 2.6 P2P, 7.2.1 (vídeo por UDP), 7.5 (suporte da rede) e 9 (gerenciamento) | 26 (login remoto e arquivos), 28 (SNMP) e 29.1, 29.2, 29.4 e 29.5 (digitalização, compressão e transmissão ao vivo) |
| Transporte | 3.4 Go-Back-N e repetição seletiva | 23.4 SCTP, 24.5 a 24.9 (qualidade de serviço) |
| Rede | 4.2 Circuitos virtuais, 4.3 Interior de um roteador, 4.4.2 Sub-redes, 4.7 Multicast | 19 (cálculo de endereços), 20.3 e 20.4 (IPv6 e transição), 21.3 e 21.4 (IGMP e ICMPv6) |
| Enlace | 5.4.4 VLANs, 5.5 MPLS, 5.6 Datacenter, 6.4 a 6.8 (celular e mobilidade) | 11 (controle do enlace), 14.2 Bluetooth, 15.3 VLANs, 16 a 18 (celular, satélite, SONET, Frame Relay e ATM) |
| Física | Não trata além de 1.2.2 | 5.2 (modulação de sinais analógicos), 6 (multiplexação), 8 (comutação) e 9 (redes telefônicas e a cabo) |
| Segurança | 8.5 E-mail seguro, 8.9.2 Detecção de invasão | 32.3 PGP |

## O que os livros ainda não traziam

As edições são de 2010 e 2013. Onde a prática mudou, a lição usa a versão atual e aponta a fonte primária
quando há uma:

| Assunto | Fonte |
|---|---|
| TLS 1.3, no lugar do SSL descrito nos livros | [RFC 8446](https://www.rfc-editor.org/rfc/rfc8446) |
| HTTP, em especificação revisada | [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110) |
| TCP, em especificação consolidada | [RFC 9293](https://www.rfc-editor.org/rfc/rfc9293) |
| HTTP/2, HTTP/3, CUBIC e PAM-4 na Ethernet | Só citados, sem simulação |

As lições também indicam as RFCs 768 (UDP), 791 (IPv4), 792 (ICMP), 826 (ARP), 894 (IP sobre Ethernet), 1034 (DNS),
1071 (checksum), 1122 (requisitos de um computador na Internet), 1918 (faixas privadas), 2131 (DHCP), 2328 (OSPF),
3261 (SIP), 3550 (RTP), 3711 (SRTP), 3927 (endereços 169.254), 3948 e 4106 (ESP com UDP e com AES-GCM),
4301 a 4303 (IPsec), 4443 (ICMPv6), 5321 e 5322 (e-mail),
5681 (congestionamento), 6716 (Opus), 6928 (janela inicial), 7296 (IKEv2), 8018 (PBKDF2), 8200 (IPv6), 8216 (HLS), 8866 (SDP), 9051 (IMAP),
9112 (HTTP/1.1) e 9114 (HTTP/3).
