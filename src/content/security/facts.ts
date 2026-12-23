export const FIREWALL_KINDS = [
  ["Filtro de pacotes", "Olha cada pacote sozinho: endereços, portas e protocolo."],
  ["Com estado", "Também lembra as conexões abertas, e reconhece o que é resposta."],
  ["De aplicação", "Abre o conteúdo e entende o protocolo. É mais lento e, com TLS, precisa ter a chave."],
] as const

/** What each choice of key gives, for a message from Alice to Bob. */
export const KEY_CHOICES = [
  ["Pública de Bob", "Só Bob lê. É sigilo"],
  ["Privada de Alice", "Todos leem, e todos sabem que foi ela. É assinatura"],
  ["Pública de Alice", "Só Alice leria. Não serve para Bob"],
] as const

export const SPECS = [
  ["TLS atual", "Versão 1.3, de 2018"],
  ["Abertura do TLS 1.3", "1 ida e volta antes dos dados"],
  ["Cifras do TLS 1.3", "AES-GCM, AES-CCM e ChaCha20-Poly1305"],
  ["Chave do AES", "128, 192 ou 256 bits"],
  ["Chave do RSA", "2048 bits no mínimo, 4096 para durar mais"],
  ["Curvas elípticas", "256 bits valem por 3072 do RSA"],
  ["SHA-256", "Resumo de 256 bits"],
  ["Portas comuns", "22 SSH, 80 HTTP, 443 HTTPS"],
] as const
