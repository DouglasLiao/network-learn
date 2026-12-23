export const MEDIA = [
  ["Par trançado", "Barato e fácil de instalar. É o cabo de rede comum, com até 100 m por trecho."],
  ["Cabo coaxial", "Mais protegido contra interferência. Comum em TV a cabo."],
  ["Fibra óptica", "Leva luz. Perde muito pouco e ignora interferência elétrica. Liga cidades e continentes."],
  ["Rádio", "Dispensa cabos, mas divide o ar com todos e sofre com paredes e distância."],
] as const

export const MODULATIONS = [
  ["ASK", "Muda a amplitude. Simples, mas o ruído também muda a amplitude"],
  ["FSK", "Muda a frequência. Resiste bem, e gasta mais banda"],
  ["PSK", "Muda a fase. Com quatro fases, são dois bits por símbolo"],
  ["QAM", "Muda fase e amplitude. É a do Wi-Fi, do 4G, do 5G e da TV a cabo"],
] as const

export const FORMULAS = [
  ["Amostragem", "Mais de 2 × a maior frequência do sinal"],
  ["Nyquist, sem ruído", "Taxa = 2 × B × log₂ L"],
  ["Shannon, com ruído", "Taxa = B × log₂(1 + S/N)"],
  ["Decibéis", "10 × log₁₀(S/N)"],
  ["Voz no telefone", "8 mil amostras/s × 8 bits = 64 kb/s"],
  ["Áudio de CD", "44,1 mil amostras/s, para sons de até 20 kHz"],
] as const

export const SPECS = [
  ["Perda de 3 dB", "Metade da potência"],
  ["Perda de 10 dB", "Um décimo da potência"],
  ["Velocidade na fibra", "Cerca de 200.000 km/s"],
  ["Atraso na fibra", "5 ms a cada 1.000 km"],
  ["Cabo de par trançado", "Até 100 m por trecho"],
  ["Faixas do Wi-Fi", "2,4, 5 e 6 GHz"],
  ["Ethernet a 10 Mb/s", "Código Manchester"],
  ["Ethernet a 400 Gb/s", "PAM-4 em várias versões"],
] as const
