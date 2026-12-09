import * as THREE from 'three';

type Panel = [x: number, y: number, z: number, width: number, height: number, power: number];

const PANELS: Panel[] = [
  [0, 6, -4, 7, 3, 1.6],
  [-6, 4, 1, 3, 5, 1.3],
  [6, 4, 2, 2, 5, 0.9],
];

export function studioEnvironment(renderer: THREE.WebGLRenderer) {
  const studio = new THREE.Scene();
  studio.add(
    new THREE.Mesh(
      new THREE.SphereGeometry(20),
      new THREE.MeshBasicMaterial({ color: 0x050506, side: THREE.BackSide }),
    ),
  );
  for (const [x, y, z, width, height, power] of PANELS) {
    const panel = new THREE.Mesh(
      new THREE.PlaneGeometry(width, height),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color().setScalar(power),
        side: THREE.DoubleSide,
      }),
    );
    panel.position.set(x, y, z);
    panel.lookAt(0, 0, 0);
    studio.add(panel);
  }
  const generator = new THREE.PMREMGenerator(renderer);
  const target = generator.fromScene(studio, 0.03);
  generator.dispose();
  studio.traverse((node) => {
    if (!(node instanceof THREE.Mesh)) return;
    node.geometry.dispose();
    node.material.dispose();
  });
  return target;
}
