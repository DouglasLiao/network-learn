export const STATUS_CLASSES = [
  ["2xx", "Deu certo. O 200 traz o conteúdo pedido."],
  ["3xx", "Falta um passo. O 301 indica outro endereço; o 304 manda usar a cópia guardada."],
  ["4xx", "O pedido tem um problema. O 404 diz que o recurso não existe."],
  ["5xx", "O servidor falhou ao atender um pedido válido."],
] as const

export const RECORD_TYPES = [
  ["A", "Endereço IPv4 do nome"],
  ["AAAA", "Endereço IPv6 do nome"],
  ["NS", "Servidores que cuidam da zona"],
  ["CNAME", "Apelido que aponta para outro nome"],
  ["MX", "Servidores que recebem o e-mail do domínio"],
] as const

export const SPECS = [
  ["DNS", "Porta 53, em geral sobre UDP"],
  ["HTTP", "Porta 80"],
  ["HTTPS", "Porta 443"],
  ["Servidores raiz", "13 nomes, de A a M, com mais de mil máquinas"],
  ["Nome completo", "Até 253 caracteres"],
  ["HTTP/2", "Vários pedidos juntos numa conexão TCP"],
  ["HTTP/3", "Usa QUIC, sobre UDP"],
] as const
