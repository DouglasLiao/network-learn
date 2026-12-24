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
| Ping: todas | 1.2.2 Satélites. 1.4 Atrasos. 4.4.3 ICMP, ping, traceroute e varredura. 5.4.1 ARP. 8.9.1 Filtros de pacotes | 3.6 Desempenho. 16.2 Satélites, só órbitas e alturas. 21.1 ARP. 21.2 ICMP | Kurose 1.2.2, 1.4, 4.4.3, 5.4.1 e 8.9.1. Forouzan 3.6, 16.2, 21.1, 21.2 e 32.4 |
| Wi-Fi: todas | 4.4.2 DHCP. 6.2 Perda, interferência, SNR e modulação adaptativa. 6.3 Wi-Fi: canais, associação, quadro, CSMA/CA e adaptação da taxa. 8.8 Proteção de redes sem fio | 14.1 IEEE 802.11. 21.1 DHCP. 30.3 Diffie-Hellman | Kurose 4.4.2, 4.4.3, 5.7, 6.2, 6.3, 8.6 e 8.8. Forouzan 3.4, 5.1, 14.1, 21.1, 21.2, 30.3 e 32.2 |
| E-mail: todas | 2.4 Correio eletrônico: SMTP, formato das mensagens, POP3 e IMAP. 2.5.3 Registros MX. 8.3 Assinaturas digitais | 26.2 Correio eletrônico, com POP3 e IMAP4. 31.5 Assinatura digital | Kurose 2.4, 2.5, 3.5, 4.3, 8.3 e 8.5. Forouzan 22.2, 23.3, 25, 26.2 e 31.5 |
| Voz: todas | 4.4.2 NAT. 7.3 Voz sobre IP: atraso, variação, espera adaptativa e perda. 7.4 RTP e SIP. 7.5.2 Filas: FIFO, prioridade e WFQ. 7.5.3 Diffserv, só a marca | 19.1 NAT. 24.5 e 24.6 Qualidade de serviço e filas. 29.5 a 29.8 Tempo real, RTP, RTCP e voz sobre IP | Kurose 4.4.2, 7.3, 7.4, 7.5 e 8.2. Forouzan 19.1, 24.5, 24.6, 24.8 e 29.5 a 29.8 |
| Vídeo: todas | 2.2.2 Conexões persistentes. 7.1.1 Propriedades de vídeo. 7.2.2 a 7.2.4 Vídeo por HTTP, DASH e CDNs | 29.2 Compressão de vídeo: quadros I, P e B. 29.3 Streaming de áudio e vídeo armazenado | Kurose 2.5, 7.1.1, 7.2 e 8.6. Forouzan 25, 29.2, 29.3 e 32.2 |
| VPN: todas | 2.5.2 DNS local. 3.5.3 e 3.5.4 Tempo de espera e reenvio no TCP. 8.7 IPsec e VPNs: AH, ESP, associações, datagrama, SAD e SPD | 32.1 IPSec: SPI e banco de associações | Kurose 2.5, 3.5.3, 3.5.4, 3.7, 8.6 e 8.7. Forouzan 23.3, 24.3, 24.4, 25 e 32.1 |

## O que ficou de fora

Estes assuntos dos livros não têm conteúdo próprio, ou são só citados de passagem.

| Camada | Kurose e Ross | Forouzan |
|---|---|---|
| Aplicação | 2.3 FTP, 2.6 P2P, 7.2.1 (vídeo por UDP), 7.5.1 e 7.5.4 (dimensionamento e reserva da rede) e 9 (gerenciamento) | 26 (login remoto e arquivos), 28 (SNMP) e 29.1, 29.2 e 29.4 (digitalização, compressão de áudio e de imagens e transmissão ao vivo) |
| Transporte | 3.4 Go-Back-N e repetição seletiva | 23.4 SCTP, 24.7 a 24.9 e a regulação de tráfego de 24.6 (qualidade de serviço) |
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
| SPF, DKIM e DMARC, contra remetentes falsos | RFCs 7208, 6376 e 9989 |
| WPA3, faixas de 5 e 6 GHz e 256-QAM no Wi-Fi | [RFC 7664](https://www.rfc-editor.org/rfc/rfc7664), para a troca de chaves |
| HTTP/2, HTTP/3, CUBIC e PAM-4 na Ethernet | Só citados, sem simulação |

As lições também indicam estas RFCs:

| Assunto | RFCs |
|---|---|
| Rede e enlace | 791 (IPv4), 792 (ICMP), 826 (ARP), 894 (IP sobre Ethernet), 1071 (checksum), 1122 (requisitos de um computador na Internet), 1191 e 2923 (MTU do caminho), 1918 (faixas privadas), 2131 (DHCP), 2328 (OSPF), 3927 (endereços 169.254), 4443 (ICMPv6), 4890 (filtro de ICMPv6), 8200 (IPv6) |
| Transporte | 768 (UDP), 5681 (congestionamento), 6298 (tempo de espera), 6582 (NewReno), 6928 (janela inicial) |
| Nomes e Web | 1034 (DNS), 7858 e 8484 (DNS cifrado), 7871 (rede do cliente no DNS), 8598 (DNS dividido), 9112 (HTTP/1.1), 9114 (HTTP/3), 8216 (HLS) |
| Wi-Fi | 6585 (código 511), 7664 (base do SAE), 8018 (PBKDF2), 8110 (rede aberta cifrada), 8952 (portais de entrada) |
| E-mail | 1047 (mensagens repetidas), 1939 (POP3), 5321 e 5322 (SMTP e formato), 6376 (DKIM), 7208 (SPF), 7505 (MX nulo), 8314 (TLS no acesso à caixa), 9051 (IMAP), 9989 (DMARC) |
| Voz | 2474 e 3246 (prioridade), 3261 (SIP), 3550 e 3551 (RTP), 3711 e 5764 (SRTP), 4787 (NAT com UDP), 6562 (taxa variável cifrada), 6716 (Opus), 8445 (ICE), 8489 (STUN), 8656 (TURN), 8866 (SDP) |
| VPN | 3948 e 4106 (ESP com UDP e com AES-GCM), 4301 a 4303 (IPsec), 7296 (IKEv2), 9329 (IPsec sobre TCP) |
