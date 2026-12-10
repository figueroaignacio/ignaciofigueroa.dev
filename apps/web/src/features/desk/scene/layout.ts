import * as THREE from 'three';
import { SCREEN_SIZE, screenPose } from './objects/laptop';
import type { DeskObjectKey, DeskVariant } from './types';

export const CAMERA_FOV = 24;

const SCREEN_RAISE = 0.04;
const HALF_FOV = Math.tan(THREE.MathUtils.degToRad(CAMERA_FOV) / 2);

export type PropKey = DeskObjectKey | 'mouse' | 'earbuds' | 'keyboard' | 'crumbs';

type Placement = [x: number, z: number, turn: number, scale: number, raise?: number];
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
      laptop: [-0.0574, -0.1156, 0.11, 0.9478],
      keyboard: [0.0225, 0.122, -0.1, 0.7241],
      mouse: [0.202, 0.0825, 0.5, 0.6289],
      ask: [-0.1547, 0.1388, 0.34, 0.9462],
      notebook: [-0.3672, -0.1084, 0.42, 0.6992],
      board: [-0.2592, 0.1178, 2.0708, 0.9312],
      mate: [0.1533, -0.0923, -0.5, 0.9723],
      crumbs: [0.2185, 0.0115, 0, 1],
      thermos: [0.3764, -0.226, 1.5, 0.9784],
      books: [0.4201, -0.0604, -0.4, 0.6927],
      badge: [-0.4008, 0.1416, -0.34, 1.2309],
      photos: [0.2766, -0.0953, 0.3, 0.8548],
      phone: [0.3024, 0.1416, 0.3, 0.933, 0.004],
      sheet: [0.4202, 0.1486, -0.24, 0.5839],
      earbuds: [0.1538, 0.2127, 1.7, 0.6203],
    },
    labels: {
      laptop: [-0.0556, 0.0001],
      notebook: [-0.3658, -0.0198],
      board: [-0.2582, 0.1885],
      mate: [0.1754, -0.0521],
      books: [0.4165, 0.0104],
      badge: [-0.3994, 0.2172],
      photos: [0.295, -0.0226],
      ask: [-0.1407, 0.1754],
      phone: [0.3025, 0.2169],
      sheet: [0.4167, 0.2314],
    },
  },
  tall: {
    design: { width: 390, height: 844, top: 81, bottom: 740 },
    depth: 1.12,
    tilt: 0.08,
    stretch: 1.4,
    objects: {
      laptop: [0.004, -0.2982, -0.07, 1.4199],
      badge: [-0.158, -0.008, -0.32, 1.1382],
      mate: [-0.004, -0.024, -0.4, 1.1404],
      crumbs: [0.0625, 0.02, 0, 1.1],
      books: [0.1633, -0.008, -0.36, 0.778],
      notebook: [-0.1439, 0.1722, 0.46, 0.5781],
      board: [0.0119, 0.1563, 0.28, 1.2147],
      photos: [0.1571, 0.1669, 0.34, 0.86],
      sheet: [-0.1484, 0.353, -0.26, 0.5071],
      phone: [-0.0066, 0.3399, 0.34, 0.8626],
      ask: [0.1562, 0.3504, -0.34, 1.6384],
    },
    labels: {
      laptop: [0.0016, -0.13],
      badge: [-0.1566, 0.0626],
      mate: [0.0015, 0.0433],
      books: [0.1521, 0.0667],
      notebook: [-0.169, 0.2433],
      board: [0.012, 0.23],
      photos: [0.159, 0.2403],
      sheet: [-0.1468, 0.426],
      phone: [-0.0065, 0.414],
      ask: [0.1564, 0.4184],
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
