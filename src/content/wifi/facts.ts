export const WIFI_FRAME = [
  ["Controle e duração", "4 bytes. Tipo do quadro, e por quanto tempo o ar fica ocupado"],
  ["Endereço 1", "6 bytes. Quem deve receber pelo ar"],
  ["Endereço 2", "6 bytes. Quem está transmitindo"],
  ["Endereço 3", "6 bytes. A rede, ou quem está do outro lado do roteador"],
  ["Sequência", "2 bytes. Descarta repetições, já que o Wi-Fi reenvia"],
  ["Conteúdo", "Até 2.304 bytes, cifrado depois do aperto de mão"],
  ["FCS", "4 bytes. O mesmo CRC-32 da Ethernet"],
] as const

export const KEY_PARTS = [
  ["Chave da rede (PMK)", "Sai da senha e do nome da rede, com 4.096 voltas de HMAC-SHA1"],
  ["Chave da sessão (PTK)", "Junta a chave da rede, os dois números sorteados e os dois MACs"],
  ["Assinatura (MIC)", "Prova que a mensagem veio de quem tem a chave da sessão"],
  ["Chave do grupo (GTK)", "Vai cifrada na 3 de 4. Protege o que é para todos"],
] as const

export const SECURITY_VERSIONS = [
  ["WEP, 1997", "Quebrado. Descobre-se a chave em minutos"],
  ["WPA, 2003", "Remendo do WEP. Abandonado"],
  ["WPA2, 2004", "AES. Seguro com uma senha forte"],
  ["WPA3, 2018", "Troca de chaves SAE: cada palpite exige falar com o roteador"],
] as const

export const WIFI_SPECS = [
  ["Família", "IEEE 802.11"],
  ["Faixas", "2,4, 5 e 6 GHz"],
  ["Anúncio da rede", "A cada 102,4 ms, por padrão"],
  ["Nome da rede (SSID)", "Até 32 bytes"],
  ["Senha do WPA2", "De 8 a 63 caracteres"],
  ["Acesso ao meio", "CSMA/CA, com confirmação de cada quadro"],
] as const

export const DHCP_FIELDS = [
  ["Portas", "UDP 67 no servidor, 68 no cliente"],
  ["Identificador da transação", "Sorteado pelo aparelho. Diz de quem é cada resposta"],
  ["MAC do cliente", "É por ele que o servidor reconhece quem volta"],
  ["Seu endereço", "O IP oferecido ou confirmado"],
  ["Opções", "Tipo da mensagem, máscara, saída, DNS e prazo"],
] as const

export const DHCP_OPTIONS = [
  ["1", "Máscara de sub-rede"],
  ["3", "Roteador de saída"],
  ["6", "Servidores DNS"],
  ["51", "Prazo do empréstimo"],
  ["53", "Tipo da mensagem"],
] as const

export const LEASE_MOMENTS = [
  ["50% do prazo", "Pede a renovação direto ao servidor"],
  ["87,5%", "Sem resposta, pede a qualquer servidor, por difusão"],
  ["100%", "Para de usar o endereço e recomeça do zero"],
] as const

export const SPECIAL_ADDRESSES = [
  ["0.0.0.0", "Ainda não tenho endereço. Só vale como origem"],
  ["255.255.255.255", "Todos nesta rede. Roteadores não repassam"],
  ["169.254.0.0/16", "Escolhido pelo próprio aparelho, sem DHCP. Não sai da rede local"],
] as const
