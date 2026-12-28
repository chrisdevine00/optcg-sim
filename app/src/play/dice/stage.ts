/**
 * The two dice of the opening roll, in 3D over the board (Dice.tsx loads this only when a game rolls).
 *
 * The picture plane is the mat itself: what lies on the mat is drawn exactly where the page has it, and
 * only what stands up from it has depth. The eye is over the player's edge of the table. How a die moves
 * is throw.ts; here it is only drawn, with its shadow. A frame is drawn only while something moves.
 *
 * One unit is a die's edge; x to the right, y up the page, z up from the mat.
 */
import {
  BackSide,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  Camera,
  Color,
  CustomBlending,
  DirectionalLight,
  DoubleSide,
  Group,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  NeutralToneMapping,
  OneFactor,
  OneMinusSrcAlphaFactor,
  PlaneGeometry,
  PMREMGenerator,
  Quaternion,
  Scene,
  ShaderMaterial,
  Vector2,
  Vector3,
  WebGLRenderer,
  type WebGLRenderTarget,
} from 'three';
import type { PlayerId } from '@optcg/engine';
import type { Rect } from '../board/layout.ts';
// (Part of this chunk, so the 3D is here whole or not at all.)
import die from './die.bin?url&inline';
import { diceMoment } from './moments.ts';
import {
  lying,
  poseAt,
  spin,
  throwDie,
  top,
  type Area,
  type Pose,
  type Quat,
  type Throw,
  type Vec,
} from './throw.ts';

/** Where a player's die may roll, may stop, and lies before its first throw: on the page, in pixels. */
export interface Side {
  area: Rect;
  rest: Rect;
  home: { x: number; y: number };
}
export interface Table {
  /** The canvas. */
  page: Rect;
  sides: Record<PlayerId, Side>;
  /** A die's edge, in pixels. */
  edge: number;
}

/** Where the light comes from: over the left shoulder of the player across. */
const LIGHT = new Vector3(-0.42, 0.55, 1).normalize();
/** How high a die is held, and how fast the hand shakes it. */
const HELD = 1.9;
const FAST = 6;
/** A fling this fast sounds the hardest (edges a second). */
const HARD = 34;

/** The die's two parts, its body and its pips (scripts/make-die.py has the format). */
function readDie(): BufferGeometry[] {
  const text = atob(die.slice(die.indexOf(',') + 1));
  const d = new DataView(Uint8Array.from(text, (c) => c.charCodeAt(0)).buffer);
  const [n, m] = [d.getUint16(0, true), d.getUint16(2, true)];
  const position = new Float32Array(n * 3);
  const normal = new Float32Array(n * 3);
  const color = new Float32Array(n * 3);
  const pip = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    const at = 4 + i * 12;
    for (let k = 0; k < 3; k++) {
      position[i * 3 + k] = (d.getInt16(at + k * 2, true) / 32767) * 0.6;
      normal[i * 3 + k] = d.getInt8(at + 6 + k) / 127;
      color[i * 3 + k] = d.getUint8(at + 10) / 255;
    }
    pip[i] = d.getUint8(at + 9);
  }
  const parts: number[][] = [[], []];
  for (let i = 0; i < m; i++) {
    const at = 4 + n * 12 + i * 6;
    const t = [0, 2, 4].map((k) => d.getUint16(at + k, true));
    parts[pip[t[0]!]! ? 1 : 0]!.push(...t);
  }
  return parts.map((index) => {
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(position, 3));
    g.setAttribute('normal', new BufferAttribute(normal, 3));
    g.setAttribute('color', new BufferAttribute(color, 3));
    g.setIndex(index);
    return g;
  });
}

/** A dark room with soft lamps, for the dice to reflect: warm over the table, cool behind. */
function room(): Scene {
  const s = new Scene();
  s.add(
    new Mesh(
      new BoxGeometry(14, 14, 14),
      new MeshBasicMaterial({ color: new Color(0.13, 0.12, 0.115), side: BackSide }),
    ),
  );
  const lamp = (w: number, h: number, at: Vec, r: number, g: number, b: number) => {
    const m = new Mesh(
      new PlaneGeometry(w, h),
      new MeshBasicMaterial({ color: new Color(r, g, b), side: DoubleSide }),
    );
    m.position.set(...at);
    m.lookAt(0, 0, 0);
    s.add(m);
  };
  // The big one hangs over the far side: the top of a die shows its glow, which tells the faces apart.
  lamp(6.4, 3.2, [-1.2, 4.6, 5.4], 6, 5.6, 4.9);
  lamp(3, 3, [1.5, -2.5, 6.5], 2.6, 2.4, 2.1);
  lamp(1.4, 6, [6.4, -1, 1.8], 6, 5.1, 3.9);
  lamp(8, 1.6, [0, -6.4, 1.6], 3.4, 3, 2.5);
  lamp(1.2, 5, [-6.4, -1.5, 1.4], 2.6, 3, 3.8);
  return s;
}

const discard = (o: Scene | Group) =>
  o.traverse((x) => {
    if (!(x instanceof Mesh)) return;
    (x.geometry as BufferGeometry).dispose();
    (x.material as MeshBasicMaterial).dispose();
  });

/**
 * The mat round a die: a pool of lamplight, and in it the shadow a rounded cube throws, worked out for
 * each point and softer with height. Without the light a shadow would not show on so dark a mat.
 */
const SHADOW = {
  vertexShader: `
    varying vec3 at;
    void main() {
      at = (modelMatrix * vec4(position, 1.0)).xyz;
      gl_Position = projectionMatrix * viewMatrix * vec4(at, 1.0);
    }`,
  fragmentShader: `
    uniform mat4 die;
    uniform vec3 light;
    uniform vec2 middle;
    varying vec3 at;
    float far(vec3 p) {
      vec3 q = abs((die * vec4(p, 1.0)).xyz) - 0.385;
      return length(max(q, 0.0)) + min(max(q.x, max(q.y, q.z)), 0.0) - 0.115;
    }
    void main() {
      float lit = 1.0;
      float t = 0.03;
      for (int i = 0; i < 28; i++) {
        float d = far(at + light * t);
        lit = min(lit, 0.5 + 0.5 * d / (0.13 * t + 0.02));
        if (lit < 0.0 || t > 7.0) break;
        t += clamp(d, 0.05, 0.5);
      }
      lit = clamp(lit, 0.0, 1.0);
      lit = lit * lit * (3.0 - 2.0 * lit);
      float near = 0.0;
      for (int i = 1; i <= 4; i++) {
        float h = 0.06 * float(i * i);
        near += max(0.0, h - far(at + vec3(0.0, 0.0, h))) / h * 0.32;
      }
      float dark = 1.0 - (1.0 - 0.72 * (1.0 - lit)) * (1.0 - 0.62 * clamp(near, 0.0, 1.0));
      float r = clamp(length(at.xy - middle) / 3.4, 0.0, 1.0);
      float pool = (1.0 - r * r) * (1.0 - r * r);
      // Premultiplied: the light is added, the shadow takes away.
      // (A grain of noise: eight bits of so dim a light would show as rings.)
      float grain = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5;
      vec3 warm = max(vec3(0.0), vec3(0.128, 0.098, 0.062) * pool + grain / 200.0 * step(0.002, pool));
      vec3 glow = warm * (1.0 - dark);
      // (Never more light than cover: browsers do not agree on what that shows over the page.)
      float cover = max(dark * smoothstep(1.0, 0.85, r), max(glow.r, max(glow.g, glow.b)));
      gl_FragColor = vec4(glow, cover);
    }`,
};

interface Die {
  player: PlayerId;
  group: Group;
  shade: Mesh<PlaneGeometry, ShaderMaterial>;
  pose: Pose;
  /** Lying still, in the hand, or thrown. */
  held: { to: Vec; since: number; shake: boolean } | null;
  fly: {
    t: Throw;
    at: number;
    hits: number;
    released: boolean;
    rate: number;
    value: number;
  } | null;
}

export class DiceStage {
  private readonly renderer: WebGLRenderer;
  private readonly scene = new Scene();
  private readonly camera = new Camera();
  private readonly glow: WebGLRenderTarget;
  private readonly parts: BufferGeometry[];
  private readonly eye = new Vector3();
  private readonly materials: MeshStandardMaterial[] = [];
  private readonly dice: Record<PlayerId, Die>;
  private table!: Table;
  private raf = 0;
  private last = 0;
  private gone = false;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    table: Table,
    /** Whose die is the black one with gold pips; the other is gold with black pips. */
    black: PlayerId,
    private readonly on: {
      rest: (p: PlayerId) => void;
      /** The dice lie elsewhere than before. */
      moved: () => void;
      lost: () => void;
    },
    private readonly random: () => number = Math.random,
  ) {
    this.renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
    this.renderer.toneMapping = NeutralToneMapping;
    this.renderer.setClearColor(0, 0);
    const pm = new PMREMGenerator(this.renderer);
    const lamps = room();
    this.glow = pm.fromScene(lamps, 0.03);
    discard(lamps);
    pm.dispose();
    this.scene.environment = this.glow.texture;
    this.parts = readDie();
    const sun = new DirectionalLight(0xfff0d8, 1.7);
    sun.position.copy(LIGHT);
    this.scene.add(sun);
    this.camera.matrixAutoUpdate = false;

    // `glow`: a little light of its own, so gold is gold also where it reflects the dark.
    const look = (color: string, metalness: number, roughness: number, glow = 0) => {
      const m = new MeshStandardMaterial({
        color,
        metalness,
        roughness,
        vertexColors: true,
        emissive: color,
        emissiveIntensity: glow,
      });
      this.materials.push(m);
      return m;
    };
    const ink = look('#1a191d', 0, 0.36);
    // (Less of the lamps, or a side that turns through their light flashes gray.)
    ink.envMapIntensity = 0.5;
    const inlay = look('#ffcb63', 0.55, 0.42, 0.34);
    const brass = look('#ebb62c', 1, 0.33);
    const jet = look('#070708', 0, 0.42);
    const make = (player: PlayerId): Die => {
      const [body, pips] = player === black ? [ink, inlay] : [brass, jet];
      const group = new Group();
      group.add(new Mesh(this.parts[0], body), new Mesh(this.parts[1], pips));
      const shade = new Mesh(
        new PlaneGeometry(1, 1),
        new ShaderMaterial({
          ...SHADOW,
          uniforms: {
            die: { value: new Matrix4() },
            light: { value: LIGHT },
            middle: { value: new Vector2() },
          },
          transparent: true,
          premultipliedAlpha: true,
          blending: CustomBlending,
          blendSrc: OneFactor,
          blendDst: OneMinusSrcAlphaFactor,
          depthWrite: false,
        }),
      );
      shade.renderOrder = -1;
      this.scene.add(shade, group);
      return {
        player,
        group,
        shade,
        pose: { p: [0, 0, 0.5], q: [0, 0, 0, 1] },
        held: null,
        fly: null,
      };
    };
    this.dice = { p1: make('p1'), p2: make('p2') };
    canvas.addEventListener('webglcontextlost', this.lost);
    this.lay(table);
  }

  private lost = () => {
    if (!this.gone) this.on.lost();
  };

  /** Lays the table out, again when the window changes. A die in the air has then landed. */
  lay(table: Table): void {
    const before = this.table as Table | undefined;
    // (Its throw is measured in the old table: it ends here, before the die is moved to the new one.)
    const landed = Object.values(this.dice).filter((d) => d.fly);
    for (const d of landed) d.pose = poseAt(d.fly!.t, Infinity);
    this.table = table;
    const { page, edge } = table;
    this.renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    this.renderer.setSize(page.w, page.h, false);
    const [w, h] = [page.w / edge, page.h / edge];
    const long = Math.max(w, h);
    this.eye.set(w / 2, -0.86 * h, 1.75 * long);
    const { x, y, z } = this.eye;
    const near = z * 0.5;
    const k = near / z;
    this.camera.projectionMatrix.makePerspective(
      -x * k,
      (w - x) * k,
      -y * k,
      (-h - y) * k,
      near,
      z * 1.02,
    );
    this.camera.projectionMatrixInverse.copy(this.camera.projectionMatrix).invert();
    this.camera.matrix.makeTranslation(x, y, z);
    this.camera.matrixWorldNeedsUpdate = true;
    for (const d of Object.values(this.dice)) {
      const { rest } = table.sides[d.player];
      if (!before) this.home(d);
      else {
        // It keeps its place in its own area.
        const old = before.sides[d.player].rest;
        const px = before.page.x + d.pose.p[0] * before.edge;
        const py = before.page.y - d.pose.p[1] * before.edge;
        const f = (v: number, a: number, s: number) => Math.min(1, Math.max(0, (v - a) / s));
        d.pose.p = this.ground(
          rest.x + f(px, old.x, old.w) * rest.w,
          rest.y + f(py, old.y, old.h) * rest.h,
        );
        if (d.held) d.held.to = [d.pose.p[0], d.pose.p[1], HELD];
      }
    }
    this.draw();
    this.on.moved();
    for (const d of landed) this.landed(d);
  }

  /** Where a die lies before its first roll. */
  private home(d: Die): void {
    const { home } = this.table.sides[d.player];
    d.pose = { p: this.ground(home.x, home.y), q: lying(1, d.player === 'p1' ? 0.35 : 2.8) };
  }

  /** As before the first roll: what is in the air or in the hand is not thrown after all (a rewind). */
  clear(): void {
    for (const d of Object.values(this.dice)) {
      d.fly = d.held = null;
      this.home(d);
    }
    this.draw();
    this.on.moved();
  }

  /** A point of the page, on the mat, as the middle of a die that lies there. */
  private ground(x: number, y: number): Vec {
    const { page, edge } = this.table;
    return [(x - page.x) / edge, -(y - page.y) / edge, 0.5];
  }

  /** Where a die lies (the middle of its foot), on the page. */
  where(player: PlayerId): { x: number; y: number } {
    const { page, edge } = this.table;
    const { p } = this.dice[player].pose;
    return { x: page.x + p[0] * edge, y: page.y - p[1] * edge };
  }

  /** The number that is up, read from the die as it is drawn. */
  up(player: PlayerId): number {
    return top(this.dice[player].pose.q).value;
  }

  private zone({ x, y, w, h }: Rect): Area {
    const [x0, y1] = this.ground(x, y);
    const [x1, y0] = this.ground(x + w, y + h);
    return { x0, x1, y0, y1 };
  }

  /** In the hand: over (x, y) of the page, or just picked up from where it lies and shaken. */
  hold(player: PlayerId, at?: { x: number; y: number }): void {
    const d = this.dice[player];
    if (d.fly) return;
    let to: Vec = [d.pose.p[0], d.pose.p[1], HELD];
    if (at) {
      // What is held is nearer the eye: over the finger, not over the mat below it.
      const [x, y] = this.ground(at.x, at.y);
      const k = HELD / this.eye.z;
      to = [x + (this.eye.x - x) * k, y + (this.eye.y - y) * k, HELD];
      const a = this.zone(this.table.sides[player].area);
      to[0] = Math.min(a.x1, Math.max(a.x0, to[0]));
      to[1] = Math.min(a.y1, Math.max(a.y0, to[1]));
    }
    if (!d.held) diceMoment({ k: 'lift', player });
    d.held = { to, since: d.held?.since ?? 0, shake: !at };
    this.run();
  }

  /** Back on the mat, not thrown. */
  drop(player: PlayerId): void {
    const d = this.dice[player];
    if (!d.held) return;
    d.held = null;
    const { p, q } = d.pose;
    d.pose = { p: [p[0], p[1], 0.5], q };
    this.draw();
  }

  /** Throws a die so that it lands on `value`. `fling`: how fast the hand let go, in pixels a second. */
  throw(player: PlayerId, value: number, fling?: { x: number; y: number }): void {
    const d = this.dice[player];
    if (d.fly) this.finish(d);
    const { area, rest } = this.table.sides[player];
    const { edge } = this.table;
    const t = throwDie(
      {
        from: d.pose,
        ...(fling && d.held
          ? { fling: [fling.x / edge, -fling.y / edge] as [number, number] }
          : {}),
      },
      value,
      this.zone(area),
      this.zone(rest),
      this.random,
    );
    if (!d.held) diceMoment({ k: 'lift', player });
    d.held = null;
    d.fly = { t, at: 0, hits: 0, released: false, rate: 1, value };
    this.run();
  }

  /** What is in the air lands sooner, by the same way. */
  hurry(): void {
    for (const d of Object.values(this.dice)) if (d.fly) d.fly.rate = FAST;
  }

  /** A die lies with this number up (a game that is taken up again, a rewind). */
  put(player: PlayerId, value: number): void {
    const d = this.dice[player];
    d.fly = d.held = null;
    d.pose = { p: [d.pose.p[0], d.pose.p[1], 0.5], q: lying(value, 0.35 + value) };
    this.draw();
    this.on.moved();
  }

  private finish(d: Die): void {
    d.pose = poseAt(d.fly!.t, Infinity);
    this.landed(d);
  }
  private landed(d: Die): void {
    const { value } = d.fly!;
    d.fly = null;
    diceMoment({ k: 'rest', player: d.player, value });
    this.on.moved();
    this.on.rest(d.player);
  }

  private run(): void {
    if (this.raf || this.gone) return;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.tick);
  }

  private tick = (now: number) => {
    this.raf = 0;
    if (this.gone) return;
    // (A frame that was long in coming moves the dice no further than a twentieth of a second.)
    const dt = Math.min(0.05, Math.max(0, (now - this.last) / 1000));
    this.last = now;
    const done: Die[] = [];
    for (const d of Object.values(this.dice)) {
      if (d.fly) {
        const f = d.fly;
        f.at += dt * f.rate;
        if (!f.released && f.at >= f.t.release) {
          f.released = true;
          const [i, j] = [f.t.release, f.t.release + 0.03].map((s) => poseAt(f.t, s).p);
          const v = Math.hypot(j![0] - i![0], j![1] - i![1]) / 0.03;
          diceMoment({ k: 'throw', player: d.player, speed: Math.min(1, v / HARD) });
        }
        for (; f.hits < f.t.hits.length && f.t.hits[f.hits]!.t <= f.at; f.hits++)
          diceMoment({ k: 'hit', player: d.player, force: f.t.hits[f.hits]!.force });
        d.pose = poseAt(f.t, f.at);
        if (f.at >= f.t.length) done.push(d);
      } else if (d.held) {
        const h = d.held;
        h.since += dt;
        const k = 1 - Math.exp(-dt * 22);
        const wave = h.shake ? 0.13 : 0;
        const to: Vec = [
          h.to[0] + Math.sin(h.since * 31) * wave,
          h.to[1] + Math.cos(h.since * 27) * wave,
          h.to[2],
        ];
        const p = d.pose.p.map((c, i) => c + (to[i]! - c) * k) as Vec;
        // It leans the way it is pulled, and turns a little in the fingers.
        const w: Vec = [
          (d.pose.p[1] - p[1]) * 5 + Math.sin(h.since * 23) * wave * 0.5,
          (p[0] - d.pose.p[0]) * 5 + Math.cos(h.since * 19) * wave * 0.5,
          dt * 1.2,
        ];
        const q = new Quaternion(...spin(w, 1)).multiply(new Quaternion(...d.pose.q)).normalize();
        d.pose = { p, q: q.toArray() as Quat };
      }
    }
    this.draw();
    for (const d of done) this.finish(d);
    if (Object.values(this.dice).some((d) => d.fly ?? d.held)) this.run();
  };

  private draw(): void {
    if (this.gone) return;
    for (const { group, shade, pose } of Object.values(this.dice)) {
      const [x, y, z] = pose.p;
      group.position.set(x, y, z);
      group.quaternion.set(...pose.q);
      group.updateMatrixWorld();
      (shade.material.uniforms.die!.value as Matrix4).copy(group.matrixWorld).invert();
      // The piece of the mat it lights: round the point between the die and its shadow.
      const mx = x - ((LIGHT.x / LIGHT.z) * z) / 2;
      const my = y - ((LIGHT.y / LIGHT.z) * z) / 2;
      (shade.material.uniforms.middle!.value as Vector2).set(mx, my);
      shade.position.set(mx, my, 0);
      shade.scale.setScalar(6.8);
    }
    this.renderer.render(this.scene, this.camera);
  }

  dispose(): void {
    if (this.gone) return;
    this.gone = true;
    cancelAnimationFrame(this.raf);
    this.canvas.removeEventListener('webglcontextlost', this.lost);
    for (const { shade } of Object.values(this.dice)) {
      shade.geometry.dispose();
      shade.material.dispose();
    }
    this.materials.forEach((m) => m.dispose());
    this.parts.forEach((g) => g.dispose());
    this.glow.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }
}
