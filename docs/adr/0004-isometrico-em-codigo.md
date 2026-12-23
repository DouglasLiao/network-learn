# 0004. Estilo isométrico escuro, com dispositivos feitos em código

- **Situação:** aceita
- **Data:** 23/12/2026

## Contexto

O plano inicial previa modelos `.glb` prontos. Os encontrados para servidor e roteador eram realistas, com marcas de
fabricantes, pagos ou sem relação com redes, e não combinavam entre si.

## Decisão

Adotar o desenho isométrico da referência, em paleta escura e com contorno claro. Modelar em código o roteador, o
switch, o firewall e o servidor, que são basicamente caixas. Usar `.glb` só se faltar uma forma orgânica.

## Consequências

- O estilo é uniforme, e cada porta ou luz pode ser animada.
- Não há modelos nem texturas para baixar, nem licenças de terceiros para acompanhar.
- Formas complexas dão mais trabalho em código do que num editor 3D.
