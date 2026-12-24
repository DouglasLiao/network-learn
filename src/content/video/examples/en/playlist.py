"""Reads a DASH list and builds the requests."""
import xml.etree.ElementTree as ET

LIST = """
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

root = ET.fromstring(LIST)
template = root.find(".//SegmentTemplate").get("media")
versions = {
    r.get("id"): int(r.get("bandwidth"))
    for r in root.iter("Representation")
}


def choose(measured):
    """Best version within 80% of the measured rate."""
    fitting = [
        name
        for name, rate in versions.items()
        if rate <= measured * 0.8
    ]
    return (fitting or list(versions)[:1])[-1]


for number, measured in enumerate((7e6, 2e6, 4e6), 1):
    path = template.replace(
        "$RepresentationID$", choose(measured)
    ).replace("$Number$", str(number))
    print("GET", path)
# GET 1080p/1.m4s
# GET 360p/2.m4s
# GET 720p/3.m4s
