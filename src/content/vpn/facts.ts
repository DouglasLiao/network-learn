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

export const NAME_CHOICES = [
  ["DNS do café", "Vem com o Wi-Fi. Não conhece nomes internos e lê todas as perguntas"],
  ["DNS da empresa", "Vem com a VPN. Conhece tudo e anota tudo, até o que não é do trabalho"],
  ["Dividido", "Nomes da empresa vão para ela. Os outros seguem para o DNS de sempre"],
] as const

export const NAME_CLUES = [
  ["A pergunta", "No DNS comum, vai sem cifra. Quem está no caminho lê o nome"],
  ["O começo do HTTPS", "O navegador costuma dizer o nome do site antes de a cifra começar"],
  ["O endereço", "Sempre visível. Às vezes basta para saber que site é"],
] as const

export const NAME_NUMBERS = [
  ["53", "Porta do DNS comum, sem cifra"],
  ["853", "Porta do DNS sobre TLS"],
  ["443", "Porta do DNS sobre HTTPS, a mesma dos sites"],
  [".example", "Final reservado para exemplos. Nenhum site de verdade o usa"],
] as const

export const STACKED_LAYERS = [
  ["TCP do download", "Quer entregar o arquivo inteiro. Reenvia o que não foi confirmado a tempo"],
  ["TCP do túnel", "Quer entregar cada pacote, em ordem. Também reenvia o que não foi confirmado"],
  ["Rede", "Perde pacotes de vez em quando, sem avisar"],
] as const

export const STACK_NUMBERS = [
  ["1 s", "Menor espera recomendada antes de um reenvio. Muitos sistemas usam menos"],
  ["2 vezes", "Quanto a espera cresce a cada tentativa sem resposta"],
  ["3 repetidas", "Confirmações iguais que valem como aviso de perda"],
  ["1398 bytes", "Dados que cabem num segmento dentro do túnel da lição Rede: 1438 menos 40 de IP e TCP"],
  ["TCP 4500", "Porta do IPsec sobre TCP, para redes que barram o UDP"],
] as const

export const DOOR_CHECKS = [
  ["1. SPI", "Acha a associação. Se não existe, descarta"],
  ["2. Número e integridade", "Vê se é novo e se nada mudou, com a chave dela"],
  ["3. Decifra", "Tira o embrulho. Só agora os endereços de dentro aparecem"],
  ["4. Seletores", "Origem e destino de dentro cabem no acordo? Se não, descarta"],
  ["5. Entrega", "Manda o pacote original pela rede interna"],
] as const

export const DOOR_REACH = [
  ["VPN", "Do seu computador ao gateway"],
  ["HTTPS", "Do navegador ao servidor, com VPN ou sem ela"],
  ["Os dois", "O café não vê aonde você vai, e a empresa não vê o que você escreve"],
] as const

export const DOOR_NUMBERS = [
  ["32 bits", "Tamanho do SPI. Quem recebe é quem o escolhe"],
  ["/32", "Um endereço só, como o de um notebook"],
  ["/24", "256 endereços, de 10.0.0.0 a 10.0.0.255"],
  ["/16", "65.536 endereços, de 10.2.0.0 a 10.2.255.255"],
] as const
