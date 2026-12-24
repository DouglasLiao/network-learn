# Decisões de arquitetura

Cada arquivo registra uma decisão que afeta o projeto como um todo: o contexto, o que foi decidido e o que isso
custa. As onze primeiras foram escritas em 23/12/2026, com a versão inicial pronta, a partir das conversas em que
foram tomadas.

| Nº | Decisão |
|---|---|
| [0001](0001-conteudo-top-down.md) | Ordem do Kurose, profundidade do Forouzan |
| [0002](0002-jornada-e-simuladores.md) | Jornada com rolagem e simuladores em tela própria |
| [0003](0003-camadas-nao-sao-lugares.md) | Cada parada define uma tomada |
| [0004](0004-isometrico-em-codigo.md) | Estilo isométrico escuro, com dispositivos feitos em código |
| [0005](0005-motores-puros.md) | Motores de simulação sem React |
| [0006](0006-html-sobre-a-cena.md) | Texto e controles em HTML, sobre a cena |
| [0007](0007-docker-com-watch.md) | Ambiente em Docker, com sincronização de arquivos |
| [0008](0008-progresso-no-navegador.md) | Progresso guardado no navegador |
| [0009](0009-sem-ponto-e-virgula.md) | Código sem ponto e vírgula |
| [0010](0010-testes-contra-producao.md) | Testes no navegador contra a imagem de produção |
| [0011](0011-controles-inertes.md) | Controles inertes até a página responder |
| [0012](0012-camadas-do-codigo.md) | Código em camadas, com dependências num só sentido |
| [0013](0013-cores-no-css.md) | Cores só no CSS, cada uma com seu motivo |
| [0014](0014-exemplos-em-arquivos.md) | Exemplos das lições em arquivos próprios |
| [0015](0015-recarga-sem-watch.md) | Recarga automática sem `--watch` |
| [0016](0016-parada-como-estado.md) | Jornada: a parada é um estado, escolhido por clique ou rolagem |
| [0017](0017-jornada-sempre-animada.md) | Jornada sempre animada |
| [0018](0018-uma-pagina-por-jornada.md) | Uma página por jornada |
| [0019](0019-um-mundo-com-quatro-mapas.md) | Um mundo só, com um mapa por jornada |
| [0020](0020-licoes-proprias-em-cada-jornada.md) | Lições próprias em cada jornada |
| [0021](0021-fundo-da-jornada-nas-licoes.md) | O fundo do simulador tem a cor da jornada |
| [0022](0022-idiomas-no-endereco.md) | O idioma fica no endereço, e os textos, em JSON |
| [0023](0023-parar-a-animacao-do-mapa.md) | Um botão para parar a animação do mapa |

## Registrar uma nova

Copie a estrutura de um arquivo existente e use o próximo número. Uma decisão aceita não é reescrita. Se ela
mudar, crie outra e marque a antiga como "substituída por NNNN". Só os caminhos de arquivos citados são atualizados.
