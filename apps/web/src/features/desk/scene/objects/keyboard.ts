import * as THREE from 'three';
import { facingUp, slab, solid } from '../geometry';
import { keyLegendTexture, type KeyLegend } from '../textures';
import type { SceneFonts } from '../types';

type KeySpec = [code: string, label: string, width?: number, before?: number];

const U = 0.019;
const GAP = 0.0028;
const RIM = 0.0095;
const CASE = 0.0095;
const CAP = 0.0034;
const TRAVEL = 0.0026;
const CAP_COLOR = new THREE.Color(0x141416);
const PRESSED_COLOR = new THREE.Color(0x34343a);
const ROW_GAP = 0.25;
const SPAN = 18.5;

const letters = (row: string): KeySpec[] => [...row].map((c) => [`Key${c}`, c]);

const ROWS: KeySpec[][] = [
  [
    ['Escape', 'esc'],
    ['F1', 'F1', 1, 1],
    ['F2', 'F2'],
    ['F3', 'F3'],
    ['F4', 'F4'],
    ['F5', 'F5', 1, 0.5],
    ['F6', 'F6'],
    ['F7', 'F7'],
    ['F8', 'F8'],
    ['F9', 'F9', 1, 0.5],
    ['F10', 'F10'],
    ['F11', 'F11'],
    ['F12', 'F12'],
    ['PrintScreen', 'prt', 1, 0.5],
    ['ScrollLock', 'scr'],
    ['Pause', 'pse'],
  ],
  [
    ['Backquote', '`'],
    ['Digit1', '1'],
    ['Digit2', '2'],
    ['Digit3', '3'],
    ['Digit4', '4'],
    ['Digit5', '5'],
    ['Digit6', '6'],
    ['Digit7', '7'],
    ['Digit8', '8'],
    ['Digit9', '9'],
    ['Digit0', '0'],
    ['Minus', '-'],
    ['Equal', '='],
    ['Backspace', 'delete', 2],
    ['Insert', 'ins', 1, 0.5],
    ['Home', 'home'],
    ['PageUp', 'pgup'],
  ],
  [
    ['Tab', 'tab', 1.5],
    ...letters('QWERTYUIOP'),
    ['BracketLeft', '['],
    ['BracketRight', ']'],
    ['Backslash', '\\', 1.5],
    ['Delete', 'del', 1, 0.5],
    ['End', 'end'],
    ['PageDown', 'pgdn'],
  ],
  [
    ['CapsLock', 'caps', 1.75],
    ...letters('ASDFGHJKL'),
    ['Semicolon', ';'],
    ['Quote', "'"],
    ['Enter', 'enter', 2.25],
  ],
  [
    ['ShiftLeft', 'shift', 2.25],
    ...letters('ZXCVBNM'),
    ['Comma', ','],
    ['Period', '.'],
    ['Slash', '/'],
    ['ShiftRight', 'shift', 2.75],
    ['ArrowUp', '↑', 1, 1.5],
  ],
  [
    ['ControlLeft', 'ctrl', 1.25],
    ['MetaLeft', 'win', 1.25],
    ['AltLeft', 'alt', 1.25],
    ['Space', '', 6.25],
    ['AltRight', 'alt', 1.25],
    ['Fn', 'fn', 1.25],
    ['ContextMenu', 'menu', 1.25],
    ['ControlRight', 'ctrl', 1.25],
    ['ArrowLeft', '←', 1, 0.5],
    ['ArrowDown', '↓'],
    ['ArrowRight', '→'],
  ],
];

const DEPTH_UNITS = ROWS.length + ROW_GAP;
export const KEYBOARD_SIZE = {
  width: SPAN * U + RIM * 2,
  depth: DEPTH_UNITS * U + RIM * 2,
};

export interface Keyboard {
  group: THREE.Group;
  press: (code: string, down: boolean) => void;
  release: () => void;
  step: (dt: number, still: boolean) => boolean;
}

export function createKeyboard(fonts: SceneFonts): Keyboard {
  const group = new THREE.Group();
  const { width, depth } = KEYBOARD_SIZE;

  const shell = new THREE.MeshStandardMaterial({ color: 0x101011, metalness: 0.2, roughness: 0.5 });
  const plate = new THREE.MeshStandardMaterial({ color: 0x0c0c0d, metalness: 0, roughness: 0.9 });
  const capMaterial = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    metalness: 0.05,
    roughness: 0.58,
  });

  const body = solid(new THREE.Mesh(slab(width, depth, CASE, 0.011, 0.0022), shell));
  const well = new THREE.Mesh(facingUp(width - RIM * 1.4, depth - RIM * 1.4), plate);
  well.position.y = CASE + 0.0001;
  well.receiveShadow = true;
  group.add(body, well);

  const specs = ROWS.flat();
  const caps = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), capMaterial, specs.length);
  caps.castShadow = true;
  caps.receiveShadow = true;

  const rest: THREE.Matrix4[] = [];
  const legends: KeyLegend[] = [];
  const index = new Map<string, number[]>();
  const left = -width / 2 + RIM;
  const top = -depth / 2 + RIM;
  const position = new THREE.Vector3();
  const scale = new THREE.Vector3();
  const rotation = new THREE.Quaternion();

  ROWS.forEach((row, r) => {
    let cursor = 0;
    const units = r + (r > 0 ? ROW_GAP : 0);
    for (const [code, label, size = 1, before = 0] of row) {
      cursor += before;
      position.set(
        left + (cursor + size / 2) * U,
        CASE + CAP / 2 + 0.0004,
        top + (units + 0.5) * U,
      );
      scale.set(size * U - GAP, CAP, U - GAP);
      const matrix = new THREE.Matrix4().compose(position, rotation, scale);
      const i = rest.length;
      caps.setMatrixAt(i, matrix);
      caps.setColorAt(i, CAP_COLOR);
      rest.push(matrix);
      legends.push({ label, x: cursor, y: units });
      index.set(code, [...(index.get(code) ?? []), i]);
      cursor += size;
    }
  });
  caps.instanceMatrix.needsUpdate = true;
  if (caps.instanceColor) caps.instanceColor.needsUpdate = true;
  group.add(caps);

  const print = new THREE.Mesh(
    facingUp(SPAN * U, DEPTH_UNITS * U),
    new THREE.MeshStandardMaterial({
      map: keyLegendTexture(fonts, legends, SPAN, DEPTH_UNITS),
      transparent: true,
      depthWrite: false,
      roughness: 0.6,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
  );
  print.position.set(left + (SPAN * U) / 2, CASE + CAP + 0.00045, top + (DEPTH_UNITS * U) / 2);
  group.add(print);

  const goal = new Float32Array(specs.length);
  const depthNow = new Float32Array(specs.length);
  const moved = new THREE.Matrix4();
  const tint = new THREE.Color();
  const offset = new THREE.Matrix4();

  const press = (code: string, down: boolean) => {
    for (const i of index.get(code) ?? []) goal[i] = down ? 1 : 0;
  };

  const release = () => goal.fill(0);

  const step = (dt: number, still: boolean) => {
    let moving = false;
    let dirty = false;
    const ease = still ? 1 : 1 - Math.exp(-dt * 38);
    for (let i = 0; i < goal.length; i++) {
      const target = goal[i] ?? 0;
      const now = depthNow[i] ?? 0;
      if (now === target) continue;
      let next = now + (target - now) * ease;
      if (Math.abs(next - target) < 0.01) next = target;
      else moving = true;
      depthNow[i] = next;
      offset.makeTranslation(0, -next * TRAVEL, 0);
      moved.multiplyMatrices(offset, rest[i]!);
      caps.setMatrixAt(i, moved);
      caps.setColorAt(i, tint.lerpColors(CAP_COLOR, PRESSED_COLOR, next));
      dirty = true;
    }
    if (dirty) {
      caps.instanceMatrix.needsUpdate = true;
      if (caps.instanceColor) caps.instanceColor.needsUpdate = true;
    }
    return moving || goal.some((value, i) => value !== depthNow[i]);
  };

  return { group, press, release, step };
}
