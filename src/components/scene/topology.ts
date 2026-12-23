import * as THREE from "three";

/**
 * Placeholder 3-node topology: Host -> Switch -> Server.
 * Replace/extend with the real OSI-layer stops later
 * (host -> switch -> router -> ISP -> servidor, etc).
 */
export const NODES = [
  { id: "host", label: "Host (Aplicação)", color: "#38bdf8", position: [-4, 0, 0] as [number, number, number] },
  { id: "switch", label: "Switch (Enlace)", color: "#a855f7", position: [0, 0, 0] as [number, number, number] },
  { id: "server", label: "Servidor (Aplicação)", color: "#22c55e", position: [4, 0, 0] as [number, number, number] },
];

export const PACKET_PATH = new THREE.CatmullRomCurve3(
  NODES.map((n) => new THREE.Vector3(...n.position)),
  false,
  "catmullrom",
  0.1
);
