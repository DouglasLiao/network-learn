"""Lê uma lista DASH e monta os pedidos."""
import xml.etree.ElementTree as ET

LISTA = """
<MPD mediaPresentationDuration="PT12S">
 <Period><AdaptationSet>
  <SegmentTemplate duration="4" startNumber="1"
   media="$RepresentationID$/$Number$.m4s"/>
  <Representation id="360p" bandwidth="1000000"/>
  <Representation id="720p" bandwidth="3000000"/>
  <Representation id="1080p" bandwidth="5000000"/>
 </AdaptationSet></Period>
</MPD>
"""

raiz = ET.fromstring(LISTA)
modelo = raiz.find(".//SegmentTemplate").get("media")
versoes = {
    r.get("id"): int(r.get("bandwidth"))
    for r in raiz.iter("Representation")
}


def escolhe(medida):
    """A melhor versão em 80% da taxa medida."""
    cabem = [
        nome
        for nome, taxa in versoes.items()
        if taxa <= medida * 0.8
    ]
    return (cabem or list(versoes)[:1])[-1]


for parte, medida in enumerate((7e6, 2e6, 4e6), 1):
    caminho = modelo.replace(
        "$RepresentationID$", escolhe(medida)
    ).replace("$Number$", str(parte))
    print("GET", caminho)
# GET 1080p/1.m4s
# GET 360p/2.m4s
# GET 720p/3.m4s
