import * as THREE from 'three';
import { studioEnvironment } from './environment';
import {
  BOARD_TILES,
  CAMERA_FOV,
  deskFrame,
  focusPose,
  laptopPose,
  LAYOUTS,
  type DeskFrame,
  type Pose,
  type PropKey,
} from './layout';
import { createMaterials, type Materials } from './materials';
import { createCrumbs, createMate, createThermos } from './objects/drinks';
import {
  createBoard,
  createBooks,
  createPhotos,
  createVolumes,
  VOLUME_SIZE,
  type Volume,
} from './objects/extras';
import { createKeyboard, type Keyboard } from './objects/keyboard';
import { createLaptop, SCREEN_SIZE, screenPose, type Laptop } from './objects/laptop';
import {
  createAskKey,
  createBadge,
  createEarbuds,
  createMouse,
  createNotebook,
  createPhone,
  createFolder,
  type AskKey,
} from './objects/props';
import { createSurface, type Surface } from './objects/surface';
import type {
  DeskObjectKey,
  DeskVariant,
  SceneAssets,
  SceneFonts,
  SceneState,
  SceneStrings,
  ScreenPoint,
  ScreenRect,
} from './types';

export interface DeskSceneOptions {
  canvas: HTMLCanvasElement;
  fonts: SceneFonts;
  strings: SceneStrings;
  assets: SceneAssets;
  onHover: (key: DeskObjectKey | null) => void;
  onSelect: (key: DeskObjectKey) => void;
  onDismiss: () => void;
  onFrame: () => void;
}

const INTERACTIVE: DeskObjectKey[] = [
  'laptop',
  'ask',
  'mate',
  'thermos',
  'badge',
  'notebook',
  'phone',
  'sheet',
  'books',
  'photos',
  'board',
];

const LIFT: Record<DeskObjectKey, number> = {
  laptop: 0.004,
  ask: 0.006,
  mate: 0.01,
  thermos: 0.008,
  badge: 0.008,
  notebook: 0.008,
  phone: 0.008,
  sheet: 0.006,
  books: 0.006,
  photos: 0.006,
  board: 0.008,
};

const LIGHTING = {
  dark: { environment: 1, hemisphere: 0.75, lamp: 1, fill: 0.35 },
  light: { environment: 1.15, hemisphere: 1, lamp: 1.2, fill: 0.5 },
} as const;

const LAMP: Record<
  DeskVariant,
  { position: [number, number, number]; power: number; angle: number }
> = {
  wide: { position: [-0.85, 1.35, -0.6], power: 7.5, angle: 0.85 },
  tall: { position: [-0.8, 1.9, -0.9], power: 12, angle: 0.8 },
};

const MAT = {
  wide: { inset: 12, radius: 26, mark: true },
  tall: { inset: 6, radius: 22, mark: false },
} as const;

const SPREAD_SECONDS = 0.95;

interface Slot {
  position: THREE.Vector3;
  scale: number;
}

function glide(value: number) {
  const t = THREE.MathUtils.clamp(value, 0, 1);
  return t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
}

export class DeskScene {
  private readonly options: DeskSceneOptions;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(CAMERA_FOV, 1.6, 0.05, 12);
  private readonly probe = new THREE.PerspectiveCamera(CAMERA_FOV, 1.6, 0.05, 12);
  private readonly raycaster = new THREE.Raycaster();
  private readonly pointer = new THREE.Vector2();
  private readonly sway = new THREE.Vector2();
  private readonly position = new THREE.Vector3();
  private readonly target = new THREE.Vector3();
  private readonly scratch = new THREE.Vector3();
  private readonly materials: Materials;
  private readonly surface: Surface;
  private readonly laptop: Laptop;
  private readonly askKey: AskKey;
  private readonly keyboard: Keyboard;
  private readonly props = new Map<PropKey, THREE.Group>();
  private readonly rest = new Map<PropKey, THREE.Vector3>();
  private readonly away = new Map<PropKey, THREE.Vector3>();
  private readonly volumes: Volume[];
  private readonly boards: Record<DeskVariant, THREE.Group>;
  private readonly lifts = new Map<DeskObjectKey, number>();
  private readonly pickables: THREE.Object3D[] = [];
  private readonly hemisphere = new THREE.HemisphereLight(0xd6deea, 0x1b1a19, 1);
  private readonly lamp = new THREE.SpotLight(0xfff6ec, 10, 0, 0.85, 1, 2);
  private readonly fill = new THREE.DirectionalLight(0xbfd0ff, 0.3);
  private readonly environment: THREE.WebGLRenderTarget;

  private state: SceneState = {
    view: 'top',
    covered: false,
    focus: null,
    absent: [],
    hover: null,
    theme: 'dark',
    still: false,
  };
  private variant: DeskVariant = 'wide';
  private frame: DeskFrame;
  private goal: Pose;
  private slots: Slot[] = [];
  private spread = 0;
  private width = 1;
  private height = 1;
  private lidAngle = 0;
  private lidVelocity = 0;
  private press = 0;
  private cover = 0;
  private pointerHover: DeskObjectKey | null = null;
  private pointerInside = false;
  private pointerDirty = false;
  private running = false;
  private disposed = false;
  private last = 0;
  private awakeUntil = 0;
  private snapped = false;

  constructor(options: DeskSceneOptions) {
    this.options = options;
    const { canvas, fonts, strings, assets } = options;

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;

    this.environment = studioEnvironment(this.renderer);
    this.scene.environment = this.environment.texture;
    this.scene.background = new THREE.Color(0x040405);

    this.materials = createMaterials();
    this.surface = createSurface();
    this.scene.add(this.surface.group);

    this.laptop = createLaptop(this.materials, fonts, strings, assets, this.wake);
    this.askKey = createAskKey(this.materials, fonts);
    this.keyboard = createKeyboard(fonts);

    this.register('laptop', this.laptop.group);
    this.register('ask', this.askKey.group);
    this.register('mate', createMate(this.materials));
    this.register('thermos', createThermos(this.materials));
    this.register('badge', createBadge(this.materials, fonts, strings, assets, this.wake));
    this.register('notebook', createNotebook(this.materials, fonts));
    this.register('phone', createPhone(this.materials, fonts, strings));
    this.register('sheet', createFolder(fonts, assets, this.wake));
    this.register('crumbs', createCrumbs());
    this.register('mouse', createMouse(this.materials));
    this.register('earbuds', createEarbuds(this.materials));
    this.register('keyboard', this.keyboard.group);
    this.register('books', createBooks(this.materials, fonts));
    this.register('photos', createPhotos(this.materials, assets.people, this.wake));
    this.boards = {
      wide: createBoard(this.materials, BOARD_TILES.wide.columns, BOARD_TILES.wide.rows),
      tall: createBoard(this.materials, BOARD_TILES.tall.columns, BOARD_TILES.tall.rows),
    };
    this.register('board', new THREE.Group().add(this.boards.wide, this.boards.tall));
    this.volumes = createVolumes(this.materials, fonts, strings.volumes);
    for (const { group } of this.volumes) {
      group.visible = false;
      this.scene.add(group);
    }

    this.lamp.target.position.set(0.05, 0, 0.05);
    this.lamp.castShadow = true;
    this.lamp.shadow.mapSize.set(2048, 2048);
    this.lamp.shadow.bias = -0.0002;
    this.lamp.shadow.normalBias = 0.002;
    this.lamp.shadow.radius = 5;
    this.lamp.shadow.camera.near = 0.4;
    this.lamp.shadow.camera.far = 3.5;
    this.fill.position.set(0.9, 1.2, 1.1);
    this.scene.add(this.hemisphere, this.lamp, this.lamp.target, this.fill);

    this.frame = deskFrame(this.variant, 1440, 900);
    this.goal = this.frame.pose;
    this.applyLayout();

    canvas.addEventListener('pointermove', this.onPointerMove);
    canvas.addEventListener('pointerleave', this.onPointerLeave);
    canvas.addEventListener('click', this.onClick);
  }

  private register(key: PropKey, group: THREE.Group) {
    this.props.set(key, group);
    this.scene.add(group);
    if ((INTERACTIVE as PropKey[]).includes(key)) {
      group.userData.deskKey = key;
      this.lifts.set(key as DeskObjectKey, 0);
    }
  }

  private groundAt(x: number, y: number, height = 0) {
    const ray = new THREE.Vector3((x / this.width) * 2 - 1, 1 - (y / this.height) * 2, 0.5)
      .unproject(this.probe)
      .sub(this.probe.position);
    return this.probe.position
      .clone()
      .addScaledVector(ray, (height - this.probe.position.y) / ray.y);
  }

  private awayFrom(key: PropKey, rest: THREE.Vector3) {
    if (this.variant === 'wide' && this.height >= 820 && this.width >= 1280) {
      if (key === 'mate') return this.groundAt(this.width - 48, this.height - 64);
      if (key === 'notebook') return this.groundAt(54, this.height + 12);
    }
    const reach = Math.abs(this.groundAt(this.width, this.height / 2).x) + 0.4;
    return key === 'laptop'
      ? rest.clone().setZ(rest.z - reach)
      : rest.clone().addScaledVector(rest.clone().normalize(), reach);
  }

  private applyLayout() {
    this.frame = deskFrame(this.variant, this.width, this.height);
    const { pose, stretch } = this.frame;
    this.probe.aspect = this.width / this.height;
    this.probe.position.copy(pose.position);
    this.probe.lookAt(pose.target);
    this.probe.updateProjectionMatrix();
    this.probe.updateMatrixWorld();
    this.surface.lay(
      { width: this.width, height: this.height, ...MAT[this.variant] },
      (x: number, y: number) => this.groundAt(x, y),
    );
    const { objects } = LAYOUTS[this.variant];
    for (const [key, group] of this.props) {
      const placement = objects[key];
      if (!placement) continue;
      const [x, z, turn, scale, raise = 0] = placement;
      const rest = new THREE.Vector3(x * stretch, raise, z);
      group.rotation.y = turn;
      group.scale.setScalar(scale);
      this.rest.set(key, rest);
      this.away.set(key, this.awayFrom(key, rest));
    }
    this.boards.wide.visible = this.variant === 'wide';
    this.boards.tall.visible = this.variant === 'tall';
    const lamp = LAMP[this.variant];
    this.lamp.position.set(...lamp.position);
    this.lamp.angle = lamp.angle;
    this.applyTheme();
    this.applyPresence();
  }

  private applyPresence() {
    const { objects } = LAYOUTS[this.variant];
    this.pickables.length = 0;
    for (const [key, group] of this.props) {
      const absent = (this.state.absent as PropKey[]).includes(key);
      group.visible = !absent && objects[key] !== undefined;
      if (group.visible && group.userData.deskKey) this.pickables.push(group);
    }
  }

  private applyTheme() {
    const look = LIGHTING[this.state.theme];
    this.scene.environmentIntensity = look.environment;
    this.hemisphere.intensity = look.hemisphere;
    this.lamp.intensity = look.lamp * LAMP[this.variant].power;
    this.fill.intensity = look.fill;
  }

  private laptopRest() {
    const [, , , scale] = LAYOUTS[this.variant].objects.laptop!;
    return { position: this.rest.get('laptop')!, scale };
  }

  private screenGoal() {
    const { position, scale } = this.laptopRest();
    return laptopPose(position, scale, this.width / this.height);
  }

  private retarget() {
    const focused = this.state.focus ? this.rest.get(this.state.focus) : undefined;
    if (focused) this.goal = focusPose(focused, this.width / this.height);
    else this.goal = this.state.view === 'screen' ? this.screenGoal() : this.frame.pose;
    if (!this.snapped) {
      this.position.copy(this.goal.position);
      this.target.copy(this.goal.target);
      this.snapped = true;
    }
  }

  resize(width: number, height: number) {
    if (this.disposed || width === 0 || height === 0) return;
    this.width = width;
    this.height = height;
    const aspect = width / height;
    const variant: DeskVariant = aspect < 0.9 ? 'tall' : 'wide';
    if (variant !== this.variant) this.snapped = false;
    this.variant = variant;
    this.applyLayout();
    this.renderer.setPixelRatio(THREE.MathUtils.clamp(window.devicePixelRatio || 1, 1.5, 1.75));
    this.renderer.setSize(width, height, false);
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
    this.retarget();
    this.wake();
  }

  update(next: SceneState) {
    if (this.disposed) return;
    const themeChanged = next.theme !== this.state.theme;
    this.state = next;
    if (themeChanged) this.applyTheme();
    this.applyPresence();
    this.retarget();
    this.wake();
  }

  pressAsk() {
    this.press = 1;
    this.wake();
  }

  typeKey(code: string, down: boolean) {
    this.keyboard.press(code, down);
    this.wake();
  }

  releaseKeys() {
    this.keyboard.release();
    this.wake();
  }

  placeVolumes(rects: ScreenRect[]) {
    this.slots = rects.map(({ left, top, width, height }) => {
      const x = left + width / 2;
      const y = top + height / 2;
      const probe = (level: number) =>
        this.groundAt(left, y, level).distanceTo(this.groundAt(left + width, y, level)) /
        VOLUME_SIZE.width;
      const scale = probe(VOLUME_SIZE.height * probe(0));
      const position = this.groundAt(x, y, VOLUME_SIZE.height * scale).setY(0);
      return { position, scale };
    });
    this.wake();
  }

  project(key: DeskObjectKey): ScreenPoint {
    const mark = LAYOUTS[this.variant].labels[key];
    if (!mark) return { x: 0, y: 0, visible: false };
    this.scratch.set(mark[0] * this.frame.stretch, 0, mark[1]);
    this.scratch.project(this.camera);
    return {
      x: (this.scratch.x * 0.5 + 0.5) * this.width,
      y: (-this.scratch.y * 0.5 + 0.5) * this.height,
      visible: this.scratch.z < 1 && Math.abs(this.scratch.x) < 1 && Math.abs(this.scratch.y) < 1,
    };
  }

  isWide() {
    return this.variant === 'wide';
  }

  screenQuad(): number[] | null {
    const halfWidth = SCREEN_SIZE.width / 2;
    const halfHeight = SCREEN_SIZE.height / 2;
    const corners = [
      [-halfWidth, halfHeight],
      [halfWidth, halfHeight],
      [halfWidth, -halfHeight],
      [-halfWidth, -halfHeight],
    ];
    const quad: number[] = [];
    for (const [x, z] of corners) {
      this.scratch.set(x ?? 0, 0, z ?? 0);
      this.laptop.screen.localToWorld(this.scratch);
      this.scratch.project(this.camera);
      if (this.scratch.z > 1) return null;
      quad.push(
        (this.scratch.x * 0.5 + 0.5) * this.width,
        (-this.scratch.y * 0.5 + 0.5) * this.height,
      );
    }
    return quad;
  }

  screenRest(): ScreenRect {
    const pose = this.screenGoal();
    const probe = this.camera.clone();
    probe.position.copy(pose.position);
    probe.lookAt(pose.target);
    probe.updateMatrixWorld();
    const { position, scale } = this.laptopRest();
    const { center, up } = screenPose(position, scale);
    const corner = (x: number, y: number) => {
      const point = center.clone().addScaledVector(up, y * scale);
      point.x += x * scale;
      point.project(probe);
      return [(point.x * 0.5 + 0.5) * this.width, (-point.y * 0.5 + 0.5) * this.height] as const;
    };
    const [left, top] = corner(-SCREEN_SIZE.width / 2, SCREEN_SIZE.height / 2);
    const [right, bottom] = corner(SCREEN_SIZE.width / 2, -SCREEN_SIZE.height / 2);
    return { left, top, width: right - left, height: bottom - top };
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    const { canvas } = this.options;
    canvas.removeEventListener('pointermove', this.onPointerMove);
    canvas.removeEventListener('pointerleave', this.onPointerLeave);
    canvas.removeEventListener('click', this.onClick);
    canvas.style.cursor = '';
    this.renderer.setAnimationLoop(null);
    this.scene.traverse((node) => {
      const mesh = node as THREE.Mesh;
      if (!mesh.isMesh) return;
      mesh.geometry.dispose();
      const list = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const material of list) {
        for (const value of Object.values(material)) {
          if (value instanceof THREE.Texture) value.dispose();
        }
        material.dispose();
      }
    });
    this.environment.dispose();
    this.renderer.dispose();
  }

  private readonly wake = () => {
    if (this.disposed) return;
    this.awakeUntil = performance.now() + 4000;
    if (this.running) return;
    this.running = true;
    this.last = 0;
    this.renderer.setAnimationLoop(this.tick);
  };

  private setPointer(event: PointerEvent | MouseEvent) {
    const box = this.options.canvas.getBoundingClientRect();
    this.pointer.set(
      ((event.clientX - box.left) / box.width) * 2 - 1,
      -((event.clientY - box.top) / box.height) * 2 + 1,
    );
  }

  private readonly onPointerMove = (event: PointerEvent) => {
    if (event.pointerType === 'touch') return;
    this.setPointer(event);
    this.pointerInside = true;
    this.pointerDirty = true;
    this.wake();
  };

  private readonly onPointerLeave = () => {
    this.pointerInside = false;
    this.pointerDirty = true;
    this.wake();
  };

  private readonly onClick = (event: MouseEvent) => {
    this.setPointer(event);
    if (this.state.view !== 'top' || this.state.focus) {
      this.options.onDismiss();
      return;
    }
    const key = this.pick();
    if (key) this.options.onSelect(key);
  };

  private pick(): DeskObjectKey | null {
    if (this.state.view !== 'top' || this.state.focus) return null;
    this.raycaster.setFromCamera(this.pointer, this.camera);
    const hits = this.raycaster.intersectObjects(this.pickables, true);
    for (const hit of hits) {
      if (!hit.object.parent?.visible) continue;
      let node: THREE.Object3D | null = hit.object;
      while (node) {
        const key = node.userData.deskKey as DeskObjectKey | undefined;
        if (key) return key;
        node = node.parent;
      }
    }
    return null;
  }

  private poseVolumes() {
    const pile = LAYOUTS[this.variant].objects.books!;
    const rest = this.rest.get('books')!;
    const [, , turn, size] = pile;
    const open = this.spread > 0.01 && this.slots.length > 0;
    const books = this.props.get('books');
    if (books) books.visible = !open && !this.state.absent.includes('books');
    this.volumes.forEach(({ group, turn: settled }, index) => {
      const slot = this.slots[index];
      group.visible = open && slot !== undefined;
      if (!slot || !open) return;
      const step = glide((this.spread - index * 0.07) / (1 - (this.volumes.length - 1) * 0.07));
      const start = size * 1.1;
      group.position.lerpVectors(rest, slot.position, step);
      group.position.y =
        (1 - step) * index * VOLUME_SIZE.height * start + Math.sin(Math.PI * step) * 0.05;
      group.scale.setScalar(THREE.MathUtils.lerp(start, slot.scale, step));
      group.rotation.y = THREE.MathUtils.lerp(turn + Math.PI / 2, settled, step);
    });
  }

  private readonly tick = (time: number) => {
    const dt = this.last ? Math.min((time - this.last) / 1000, 0.25) : 1 / 60;
    this.last = time;
    const { view, still, focus } = this.state;
    const browsing = !focus && view === 'top';

    const lidGoal = view === 'screen' ? 1 : 0;
    if (still) {
      this.lidAngle = lidGoal;
      this.lidVelocity = 0;
    } else {
      const stiffness = lidGoal ? 62 : 90;
      const damping = lidGoal ? 9.5 : 19;
      const steps = Math.max(1, Math.ceil(dt * 120));
      const step = dt / steps;
      for (let i = 0; i < steps; i++) {
        const force = stiffness * (lidGoal - this.lidAngle) - damping * this.lidVelocity;
        this.lidVelocity += force * step;
        this.lidAngle += this.lidVelocity * step;
        if (this.lidAngle < 0) {
          this.lidAngle = 0;
          this.lidVelocity = 0;
        }
      }
    }
    const coverGoal = this.state.covered ? 1 : 0;
    this.cover = still
      ? coverGoal
      : this.cover + (coverGoal - this.cover) * (1 - Math.exp(-dt * 9));
    this.laptop.setOpen(this.lidAngle, 1 - this.cover);
    const [, , askew] = LAYOUTS[this.variant].objects.laptop!;
    this.laptop.group.rotation.y = askew * (1 - THREE.MathUtils.clamp(this.lidAngle, 0, 1));

    const ease = still ? 1 : 1 - Math.exp(-dt * (view === 'screen' ? 2.7 : 3.4));
    this.position.lerp(this.goal.position, ease);
    this.target.lerp(this.goal.target, ease);

    const swayX = browsing && this.pointerInside && !still ? this.pointer.x * 0.02 : 0;
    const swayY = browsing && this.pointerInside && !still ? this.pointer.y * 0.012 : 0;
    const drift = 1 - Math.exp(-dt * 4);
    this.sway.x += (swayX - this.sway.x) * drift;
    this.sway.y += (swayY - this.sway.y) * drift;

    this.camera.position.copy(this.position);
    this.camera.lookAt(this.target);
    const reach = this.position.distanceTo(this.target);
    this.camera.translateX(this.sway.x);
    this.camera.translateY(this.sway.y);
    this.camera.rotateY(Math.atan(this.sway.x / reach));
    this.camera.rotateX(-Math.atan(this.sway.y / reach));

    if (this.pointerDirty) {
      this.pointerDirty = false;
      const key = this.pointerInside && browsing ? this.pick() : null;
      if (key !== this.pointerHover) {
        this.pointerHover = key;
        this.options.canvas.style.cursor = key ? 'pointer' : '';
        this.options.onHover(key);
      }
    }

    const spreadGoal = view === 'spread' ? 1 : 0;
    const stride = still ? 1 : dt / SPREAD_SECONDS;
    this.spread += THREE.MathUtils.clamp(spreadGoal - this.spread, -stride, stride);
    const leaving = glide(this.spread / 0.7);
    this.poseVolumes();

    const hovered = browsing ? (this.state.hover ?? this.pointerHover) : null;
    let moving = false;
    for (const [key, group] of this.props) {
      const rest = this.rest.get(key);
      const away = this.away.get(key);
      if (!rest || !away) continue;
      if (key === 'books') group.position.copy(rest);
      else group.position.lerpVectors(rest, away, leaving);
    }
    for (const [key, value] of this.lifts) {
      const goal = hovered === key ? 1 : 0;
      const next = still ? goal : value + (goal - value) * (1 - Math.exp(-dt * 9));
      if (Math.abs(next - goal) > 0.002) moving = true;
      this.lifts.set(key, next);
      const group = this.props.get(key);
      if (group) group.position.y = (this.rest.get(key)?.y ?? 0) + next * LIFT[key];
    }

    this.press = still ? 0 : this.press * Math.exp(-dt * 7);
    this.askKey.cap.position.y = 0.0105 - this.press * 0.0045;
    this.askKey.light.intensity = still ? 0.06 : 0.055 + Math.sin(time / 620) * 0.03;
    const typing = this.keyboard.step(dt, still);

    this.renderer.render(this.scene, this.camera);
    this.options.onFrame();

    const settled =
      this.position.distanceToSquared(this.goal.position) < 1e-8 &&
      Math.abs(this.lidAngle - lidGoal) < 1e-4 &&
      Math.abs(this.lidVelocity) < 1e-4 &&
      this.press < 0.002 &&
      Math.abs(this.cover - coverGoal) < 0.002 &&
      this.spread === spreadGoal &&
      !moving &&
      !typing;
    if (settled && time > this.awakeUntil) {
      this.running = false;
      this.renderer.setAnimationLoop(null);
    }
  };
}
