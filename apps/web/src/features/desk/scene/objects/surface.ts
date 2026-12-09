import * as THREE from 'three';
import { facingUp } from '../geometry';
import { debossTexture, fabricTexture, stitchTexture } from '../textures';

export type Ground = (x: number, y: number) => THREE.Vector3;

interface MatFrame {
  width: number;
  height: number;
  inset: number;
  radius: number;
  mark: boolean;
}

export interface Surface {
  group: THREE.Group;
  lay: (frame: MatFrame, ground: Ground) => void;
}

const HEM = 5;
const STITCH = 3.2;
const CORNER_STEPS = 12;

function outline({ width, height, inset, radius }: MatFrame, grow: number) {
  const edge = inset + grow;
  const r = Math.max(radius - grow, 1);
  const right = width - edge - r;
  const bottom = height - edge - r;
  const corners = [
    { x: right, y: edge + r, from: -90 },
    { x: right, y: bottom, from: 0 },
    { x: edge + r, y: bottom, from: 90 },
    { x: edge + r, y: edge + r, from: 180 },
  ];
  return corners.flatMap(({ x, y, from }) =>
    Array.from({ length: CORNER_STEPS + 1 }, (_, step) => {
      const angle = THREE.MathUtils.degToRad(from + (step * 90) / CORNER_STEPS);
      return new THREE.Vector2(x + Math.cos(angle) * r, y + Math.sin(angle) * r);
    }),
  );
}

function matGeometry(frame: MatFrame, ground: Ground) {
  const points = outline(frame, 0).map(({ x, y }) => {
    const point = ground(x, y);
    return new THREE.Vector2(point.x, -point.z);
  });
  const geometry = new THREE.ShapeGeometry(new THREE.Shape(points));
  geometry.rotateX(-Math.PI / 2);
  return geometry;
}

function hemGeometry(frame: MatFrame, ground: Ground) {
  const outer = outline(frame, 0);
  const inner = outline(frame, HEM);
  const position: number[] = [];
  const normal: number[] = [];
  const uv: number[] = [];
  const index: number[] = [];
  let length = 0;
  for (let i = 0; i <= outer.length; i++) {
    const out = outer[i % outer.length]!;
    const into = inner[i % inner.length]!;
    if (i > 0) length += out.distanceTo(outer[i - 1]!);
    const a = ground(out.x, out.y);
    const b = ground(into.x, into.y);
    position.push(a.x, 0.0003, a.z, b.x, 0.0003, b.z);
    normal.push(0, 1, 0, 0, 1, 0);
    uv.push(length / STITCH, 1, length / STITCH, 0);
    if (i < outer.length) {
      const base = i * 2;
      index.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(index);
  return geometry;
}

export function createSurface(): Surface {
  const group = new THREE.Group();

  const table = new THREE.Mesh(
    new THREE.PlaneGeometry(6, 6),
    new THREE.MeshStandardMaterial({ color: 0x020202, roughness: 0.95, envMapIntensity: 0.4 }),
  );
  table.rotation.x = -Math.PI / 2;
  table.position.y = -0.004;

  const fabric = fabricTexture();
  const mat = new THREE.Mesh(
    new THREE.BufferGeometry(),
    new THREE.MeshStandardMaterial({
      map: fabric,
      bumpMap: fabric,
      bumpScale: 0.8,
      roughness: 0.94,
      metalness: 0,
      envMapIntensity: 0.5,
    }),
  );
  mat.receiveShadow = true;

  const hem = new THREE.Mesh(
    new THREE.BufferGeometry(),
    new THREE.MeshStandardMaterial({
      map: stitchTexture(),
      roughness: 0.95,
      envMapIntensity: 0.4,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
  );
  hem.receiveShadow = true;

  const higo = new THREE.Mesh(
    facingUp(0.03, 0.03),
    new THREE.MeshStandardMaterial({
      map: debossTexture(),
      transparent: true,
      depthWrite: false,
      roughness: 0.96,
      metalness: 0,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
  );
  higo.receiveShadow = true;

  const lay = (frame: MatFrame, ground: Ground) => {
    mat.geometry.dispose();
    hem.geometry.dispose();
    mat.geometry = matGeometry(frame, ground);
    hem.geometry = hemGeometry(frame, ground);
    const corner = ground(frame.width - 54, frame.height - 52);
    higo.position.set(corner.x, 0.0004, corner.z);
    higo.visible = frame.mark;
  };

  group.add(table, mat, hem, higo);
  return { group, lay };
}
