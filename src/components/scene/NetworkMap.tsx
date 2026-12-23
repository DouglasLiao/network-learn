import Block from "./Block";
import { DEVICES } from "./devices";
import { PALETTE } from "./palette";
import { LINKS, NODE_IDS, NODES, PLATES, type NodeId } from "./topology";

function Cable({ from, to }: { from: NodeId; to: NodeId }) {
  const [x1, , z1] = NODES[from].position;
  const [x2, , z2] = NODES[to].position;
  return (
    <mesh position={[(x1 + x2) / 2, 0.1, (z1 + z2) / 2]} rotation={[0, -Math.atan2(z2 - z1, x2 - x1), 0]}>
      <boxGeometry args={[Math.hypot(x2 - x1, z2 - z1), 0.12, 0.12]} />
      <meshLambertMaterial color={PALETTE.cable} />
    </mesh>
  );
}

/** The static network: ground plates, cables and devices. */
export default function NetworkMap() {
  return (
    <>
      {PLATES.map(({ id, center, size }) => (
        <Block key={id} size={[size[0], 0.3, size[1]]} position={[center[0], -0.15, center[2]]} color={PALETTE.plate} />
      ))}

      {LINKS.map(([from, to]) => (
        <Cable key={`${from}-${to}`} from={from} to={to} />
      ))}

      {NODE_IDS.map((id) => {
        const { kind, position } = NODES[id];
        const Device = DEVICES[kind];
        return (
          <group key={id} position={position}>
            <Device />
          </group>
        );
      })}
    </>
  );
}
