export const TUNNEL_BYTES = [
  ["IP de fora", "20 bytes, do seu computador ao gateway"],
  ["UDP", "8 bytes, para passar por roteadores que fazem NAT"],
  ["ESP", "8 bytes: que chaves usar (SPI) e o número do pacote"],
  ["Valor inicial", "8 bytes, para cifrar textos iguais de formas diferentes"],
  ["Pacote original", "Cifrado inteiro, com o cabeçalho e tudo"],
  ["Fecho", "2 bytes, mais 0 a 3 de enchimento"],
  ["Conferência", "16 bytes, que denunciam qualquer mudança"],
] as const

export const IPSEC_MODES = [
  ["Túnel", "O pacote inteiro vai dentro de outro. É o das VPNs"],
  ["Transporte", "Só a carga é protegida, e o IP original fica. Serve entre dois computadores"],
] as const

export const PRIVATE_RANGES = [
  ["10.0.0.0/8", "De 10.0.0.0 a 10.255.255.255"],
  ["172.16.0.0/12", "De 172.16.0.0 a 172.31.255.255"],
  ["192.168.0.0/16", "De 192.168.0.0 a 192.168.255.255"],
] as const

export const VPN_KINDS = [
  ["IPsec", "Na camada de rede, em geral dentro do próprio sistema e dos roteadores"],
  ["OpenVPN", "Um programa que usa TLS para combinar as chaves"],
  ["WireGuard", "Mais novo e pequeno, sempre sobre UDP"],
] as const

export const IPSEC_PROTOCOLS = [
  ["AH", "Confere quem enviou e se algo mudou. Não cifra"],
  ["ESP", "Cifra e confere. É o que se usa na prática"],
  ["IKE", "Apresenta os dois lados e combina as chaves, antes de tudo"],
] as const

export const RECEIVER_CHECKS = [
  ["1. SPI", "Diz qual associação usar: que chaves e que cifra"],
  ["2. Número", "Velho demais ou repetido? Descarta sem gastar mais nada"],
  ["3. Integridade", "Refaz a conta com a chave. Se não bate, descarta"],
  ["4. Janela", "Só agora anota o número como recebido"],
  ["5. Decifra", "Tira o embrulho e entrega o pacote original"],
] as const

export const IPSEC_NUMBERS = [
  ["50 e 51", "Números de protocolo do ESP e do AH, no cabeçalho IP"],
  ["UDP 500", "Porta do IKE"],
  ["UDP 4500", "Porta do IKE e do ESP quando há NAT no caminho"],
  ["32 bits", "Número de sequência. Antes de acabar, trocam-se as chaves"],
  ["64", "Tamanho recomendado da janela. O mínimo é 32"],
] as const
