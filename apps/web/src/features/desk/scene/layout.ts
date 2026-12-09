import * as THREE from 'three';
import { SCREEN_SIZE, screenPose } from './objects/laptop';
import type { DeskObjectKey, DeskVariant } from './types';

export const CAMERA_FOV = 24;

const SCREEN_RAISE = 0.04;
const HALF_FOV = Math.tan(THREE.MathUtils.degToRad(CAMERA_FOV) / 2);

export type PropKey = DeskObjectKey | 'mouse' | 'earbuds' | 'keyboard';

type Placement = [x: number, z: number, turn: number, scale: number];
type Mark = [x: number, z: number];

interface Layout {
  design: { width: number; height: number; top: number; bottom: number };
  depth: number;
  tilt: number;
  stretch: number;
  objects: Partial<Record<PropKey, Placement>>;
  labels: Partial<Record<DeskObjectKey, Mark>>;
}

export const LAYOUTS: Record<DeskVariant, Layout> = {
  wide: {
    design: { width: 1440, height: 900, top: 121, bottom: 744 },
    depth: 0.64,
    tilt: 0.12,
    stretch: 1.22,
    objects: {
      laptop: [-0.0035, -0.1349, 0, 0.9478],
      keyboard: [0.0202, 0.0821, -0.02, 0.7241],
      mouse: [0.1866, 0.0926, -0.1, 0.6289],
      ask: [-0.159, 0.1023, 0.07, 0.9462],
      notebook: [-0.3779, -0.1293, 0.12, 0.6992],
      board: [-0.232, -0.1066, 1.6108, 0.9312],
      mate: [0.1908, -0.0709, 0, 0.9723],
      thermos: [0.3361, -0.2252, 0.5, 0.9784],
      books: [0.4003, -0.0804, -0.12, 0.6927],
      badge: [-0.3999, 0.14, -0.07, 1.2309],
      photos: [-0.279, 0.1327, 0, 0.8548],
      phone: [0.2795, 0.1323, -0.13, 0.933],
      sheet: [0.4047, 0.1306, 0.07, 0.5839],
      earbuds: [0.1764, 0.1945, 0.3, 0.6203],
    },
    labels: {
      laptop: [-0.0036, -0.033],
      notebook: [-0.3764, -0.033],
      board: [-0.231, -0.033],
      mate: [0.2018, -0.033],
      books: [0.4064, -0.033],
      badge: [-0.3987, 0.2071],
      photos: [-0.2784, 0.2071],
      ask: [-0.159, 0.1346],
      phone: [0.2784, 0.2071],
      sheet: [0.4029, 0.2071],
    },
  },
  tall: {
    design: { width: 390, height: 844, top: 81, bottom: 740 },
    depth: 1.12,
    tilt: 0.08,
    stretch: 1.4,
    objects: {
      laptop: [0, -0.3024, 0, 1.4199],
      badge: [-0.1591, -0.0166, -0.07, 1.1382],
      mate: [-0.0182, 0, 0, 1.1404],
      books: [0.1557, -0.0046, -0.1, 0.778],
      notebook: [-0.1581, 0.1554, 0.1, 0.5781],
      board: [0.0001, 0.1722, -0.05, 1.2147],
      photos: [0.1592, 0.1499, 0, 0.9506],
      sheet: [-0.1576, 0.3519, 0.06, 0.5071],
      phone: [0.0001, 0.3486, -0.12, 0.8626],
      ask: [0.1569, 0.3615, 0.06, 1.6384],
    },
    labels: {
      laptop: [0, -0.1498],
      badge: [-0.159, 0.0452],
      mate: [0, 0.0452],
      books: [0.159, 0.0452],
      notebook: [-0.1581, 0.2327],
      board: [0, 0.2327],
      photos: [0.1581, 0.2327],
      sheet: [-0.1572, 0.418],
      phone: [0, 0.418],
      ask: [0.1572, 0.418],
    },
  },
};

export const BOARD_TILES: Record<DeskVariant, { columns: number; rows: number }> = {
  wide: { columns: 17, rows: 5 },
  tall: { columns: 11, rows: 10 },
};

export interface Pose {
  position: THREE.Vector3;
  target: THREE.Vector3;
}

export interface DeskFrame {
  pose: Pose;
  stretch: number;
}

const SHORT = 480;
const NARROW = 352;

function insetsFor(variant: DeskVariant, width: number, height: number) {
  if (variant === 'tall') return { top: 81, bottom: width < NARROW ? 156 : 104 };
  if (height < SHORT) return { top: 56, bottom: 102 };
  return height < 760 ? { top: 92, bottom: 122 } : { top: 121, bottom: 156 };
}

export function deskFrame(variant: DeskVariant, width: number, height: number): DeskFrame {
  const { design, depth, tilt, stretch } = LAYOUTS[variant];
  const limit = height < SHORT ? 1.5 : stretch;
  const insets = insetsFor(variant, width, height);
  const free = Math.max(height - insets.top - insets.bottom, 1);
  const scale = Math.min(width / design.width, free / (design.bottom - design.top));
  const unit = depth / (design.height * scale);
  const middle = (design.top + design.bottom - design.height) / 2;
  const shift = insets.top + free / 2 - height / 2 - middle * scale;
  const target = new THREE.Vector3(0, 0, -shift * unit);
  const direction = new THREE.Vector3(0, 1, tilt).normalize();
  const distance = (height * unit) / (2 * HALF_FOV);
  return {
    pose: { target, position: target.clone().addScaledVector(direction, distance) },
    stretch: THREE.MathUtils.clamp(width / (design.width * scale), 1, limit),
  };
}

function fit(width: number, height: number, aspect: number) {
  return Math.max(height / (2 * HALF_FOV), width / (2 * HALF_FOV * aspect));
}

export function focusPose(point: THREE.Vector3, aspect: number): Pose {
  const target = new THREE.Vector3(point.x, 0.0135, point.z);
  const direction = new THREE.Vector3(0, 1, 0.22).normalize();
  return {
    target,
    position: target.clone().addScaledVector(direction, fit(0.3, 0.22, aspect)),
  };
}

export function laptopPose(laptop: THREE.Vector3, scale: number, aspect: number): Pose {
  const { center, normal, up } = screenPose(laptop, scale);
  const distance = fit(
    (SCREEN_SIZE.width * scale) / 0.86,
    (SCREEN_SIZE.height * scale) / 0.8,
    aspect,
  );
  const target = center.clone().addScaledVector(up, -SCREEN_RAISE * 2 * distance * HALF_FOV);
  return { target, position: target.clone().addScaledVector(normal, distance) };
}
