/**
 * The sealed pack, live in 3D (owner, 2026-12-15: "tilt and bend it", "bright" and "shiny"). One
 * Three.js scene that PackOpening.tsx loads on demand, only with Effects on Full and motion not
 * reduced, and only where WebGL works; without it the page shows a still of the pack.
 *
 * The pack is a soft foil pillow whose every point is placed again each frame: at rest it puffs
 * over its twelve cards; the pointer tilts it, as far as it tilts a card of the pile and no further,
 * and a press moves it a little with the hand. The foil gives; the cards in it never look bent
 * (owner, 2026-12-17). It opens the way a One Piece pack does, from the notch in its top edge near the
 * right, the strip pulled down that side. The cards then slide out of the torn side and come to rest
 * edge on over the page's own card pile, which takes over and comes round face up.
 *
 * One world unit is the pack's width. The origin is the middle of the page's card pile, whatever
 * the canvas around it, so the hand-over lines up.
 */
import {
  AdditiveBlending,
  BackSide,
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  DirectionalLight,
  DoubleSide,
  ExtrudeGeometry,
  FrontSide,
  Group,
  InstancedMesh,
  type Material,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  NeutralToneMapping,
  Object3D,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  PointLight,
  RepeatWrapping,
  Scene,
  Shape,
  SRGBColorSpace,
  type Texture,
  TextureLoader,
  Vector2,
  WebGLRenderer,
} from 'three';
import { gsap } from 'gsap';

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

/** Pack height over width, the crimped seals, and where the notch is: read off the product photo. */
const H = 1274 / 768;
const SEAL = 0.052;
const TEAR = 0.88;
/** The furthest the pointer tilts it: what it tilts a card (PackOpening.tsx), 9 and 11 degrees. */
const TILT_X = (9 * Math.PI) / 180;
const TILT_Y = (11 * Math.PI) / 180;
/** A card in the pack, in pack widths. */
const CARD_W = 0.8;
const CARD_H = (CARD_W * 88) / 63;
const CARD_D = 0.045;
const ROWS = 72;
const SHREDS = 90;

/** A cheap repeatable random, so the pack's creases are the same each time. */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s ^ (s >>> 15), 0x2c1b3c6d) + 0x9e3779b9) >>> 0;
    return ((s ^ (s >>> 13)) >>> 0) / 4294967296;
  };
}

const canvas2d = (w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d', { willReadFrequently: true })!];
};

/** The foil's small relief: fine creases all over, ridges across the two crimped seals. */
function creaseMap(): Texture {
  const W = 384;
  const Hh = Math.round(W * H);
  const [c, g] = canvas2d(W, Hh);
  const r = rng(18);
  g.fillStyle = '#808080';
  g.fillRect(0, 0, W, Hh);
  g.filter = 'blur(3px)';
  for (let i = 0; i < 70; i++) {
    const x = r() * W;
    // Most creases run in from the seals, as a heat-sealed pouch pulls; the rest lie anywhere.
    const top = r() < 0.5;
    const near = r() < 0.65;
    const y = near ? (top ? Hh * SEAL : Hh * (1 - SEAL)) : r() * Hh;
    const len = (near ? 0.07 + r() * 0.16 : 0.05 + r() * 0.12) * Hh;
    const a = near ? (top ? 1 : -1) * (Math.PI / 2) + (r() - 0.5) * 0.7 : r() * Math.PI;
    g.strokeStyle = r() < 0.5 ? 'rgb(190 190 190 / 0.5)' : 'rgb(60 60 60 / 0.5)';
    g.lineWidth = 2 + r() * 5;
    g.beginPath();
    g.moveTo(x, y);
    g.quadraticCurveTo(
      x + Math.cos(a) * len * 0.5 + (r() - 0.5) * 16,
      y + Math.sin(a) * len * 0.5,
      x + Math.cos(a) * len,
      y + Math.sin(a) * len,
    );
    g.stroke();
  }
  g.filter = 'none';
  for (const [y0, y1] of [
    [0, Hh * SEAL],
    [Hh * (1 - SEAL), Hh],
  ] as const)
    for (let y = y0; y < y1; y++) {
      const v = Math.round(128 + 90 * Math.sin((y - y0) * 1.5));
      g.fillStyle = `rgb(${v} ${v} ${v})`;
      g.fillRect(0, y, W, 1);
    }
  const src = g.getImageData(0, 0, W, Hh);
  const out = g.createImageData(W, Hh);
  const at = (x: number, y: number) =>
    src.data[(clamp(y, 0, Hh - 1) * W + clamp(x, 0, W - 1)) * 4]! / 255;
  for (let y = 0; y < Hh; y++)
    for (let x = 0; x < W; x++) {
      const nx = (at(x - 1, y) - at(x + 1, y)) * 2.6;
      const ny = (at(x, y + 1) - at(x, y - 1)) * 2.6;
      const l = Math.hypot(nx, ny, 1);
      out.data.set(
        [127 + (nx / l) * 127, 127 + (ny / l) * 127, 127 + (1 / l) * 127, 255],
        (y * W + x) * 4,
      );
    }
  g.putImageData(out, 0, 0);
  return new CanvasTexture(c);
}

/** The pack's front when its art cannot be loaded: our own drawing, with the set written on it. */
function plainArt(set: string): Texture {
  const [c, g] = canvas2d(512, Math.round(512 * H));
  const grad = g.createLinearGradient(0, 0, 0, c.height);
  grad.addColorStop(0, '#1f4fb8');
  grad.addColorStop(1, '#0a1f4d');
  g.fillStyle = grad;
  g.fillRect(0, 0, c.width, c.height);
  g.save();
  g.translate(256, c.height * 0.6);
  g.rotate(-0.16);
  g.fillStyle = '#ffd84a';
  g.fillRect(-400, -70, 800, 140);
  g.fillStyle = '#131a2c';
  g.font = 'italic 800 104px "Barlow Condensed", sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(set, 0, 6);
  g.restore();
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

/** A dark studio with bright strip lights: what the foil reflects. */
function studio(): Scene {
  const s = new Scene();
  const room = new Mesh(
    new BoxGeometry(12, 12, 12),
    new MeshBasicMaterial({ color: new Color(0.2, 0.23, 0.32), side: BackSide }),
  );
  s.add(room);
  const strip = (
    w: number,
    h: number,
    x: number,
    y: number,
    z: number,
    i: number,
    tint = [1, 1, 1],
  ) => {
    const m = new Mesh(
      new PlaneGeometry(w, h),
      new MeshBasicMaterial({
        color: new Color(tint[0]! * i, tint[1]! * i, tint[2]! * i),
        side: DoubleSide,
      }),
    );
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    s.add(m);
  };
  strip(1.1, 8, -4.2, 1, 3.4, 13);
  strip(0.35, 8, -2.5, 1, 4.6, 16);
  strip(0.8, 7, 4.6, 0, 2.6, 10, [0.8, 0.93, 1]);
  strip(7, 1.4, 0, 5, 2.5, 9, [1, 0.97, 0.9]);
  strip(6, 0.7, 0, -5, 3, 4, [0.6, 0.8, 1]);
  return s;
}

/** A soft round light, for the glow inside the torn pack. */
function glowMap(): Texture {
  const [c, g] = canvas2d(128, 128);
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgb(255 255 255 / 1)');
  r.addColorStop(0.3, 'rgb(255 238 190 / 0.6)');
  r.addColorStop(1, 'rgb(255 216 74 / 0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
  return new CanvasTexture(c);
}

/** The twelve cards as one block with round corners, the card back across its two faces. */
function roundedDeck(): BufferGeometry {
  const w = CARD_W / 2;
  const h = CARD_H / 2;
  const r = CARD_W * 0.045;
  const s = new Shape();
  s.moveTo(-w + r, -h);
  s.lineTo(w - r, -h);
  s.absarc(w - r, -h + r, r, -Math.PI / 2, 0, false);
  s.lineTo(w, h - r);
  s.absarc(w - r, h - r, r, 0, Math.PI / 2, false);
  s.lineTo(-w + r, h);
  s.absarc(-w + r, h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(-w, -h + r);
  s.absarc(-w + r, -h + r, r, Math.PI, Math.PI * 1.5, false);
  const geo = new ExtrudeGeometry(s, { depth: CARD_D, bevelEnabled: false, curveSegments: 6 });
  geo.translate(0, 0, -CARD_D / 2);
  const pos = geo.getAttribute('position');
  const uv = geo.getAttribute('uv') as BufferAttribute;
  for (let i = 0; i < pos.count; i++)
    uv.setXY(i, pos.getX(i) / CARD_W + 0.5, pos.getY(i) / CARD_H + 0.5);
  return geo;
}

/** One sheet of foil: the part of the pack's front or back on one side of the tear. */
interface Sheet {
  geo: BufferGeometry;
  /** Each point at rest: u, v, and the side (+1 front, -1 back). */
  rest: Float32Array;
  strip: boolean;
}

/** A value that follows its target like a spring, so the foil wobbles when let go. */
class Spring {
  v = 0;
  to = 0;
  private s = 0;
  constructor(
    private k: number,
    private c: number,
  ) {}
  step(dt: number) {
    this.s += ((this.to - this.v) * this.k - this.s * this.c) * dt;
    this.v += this.s * dt;
  }
  kick(by: number) {
    this.s += by;
  }
}

export interface StageBox {
  /** The canvas, in CSS pixels. */
  w: number;
  h: number;
  /** The middle of the page's card pile inside it, and one card's width there. */
  cx: number;
  cy: number;
  card: number;
}

export class PackStage {
  private renderer: WebGLRenderer;
  private scene = new Scene();
  private camera = new PerspectiveCamera(28, 1, 0.1, 60);
  /** Where the pack is: GSAP moves `body`; the pointer's tilt is on `hand` inside it. */
  private body = new Group();
  private hand = new Group();
  private stripGroup = new Group();
  private sheets: Sheet[] = [];
  private stack = new Group();
  private shreds: InstancedMesh;
  private shred: { p: number[]; v: number[]; r: number[]; w: number[]; life: number; s: number }[] =
    [];
  private glow: Mesh;
  private inner = new PointLight(0xffe2a0, 0, 4);
  private key = new DirectionalLight(0xffffff, 1.7);
  private box: StageBox = { w: 1, h: 1, cx: 0.5, cy: 0.5, card: 240 };
  private px = 1;
  private springs = {
    rx: new Spring(120, 19),
    ry: new Spring(120, 19),
    mx: new Spring(120, 19),
    my: new Spring(120, 19),
    bx: new Spring(170, 18),
    by: new Spring(170, 18),
    tw: new Spring(150, 18),
    dent: new Spring(220, 14),
  };
  private dentAt = { u: 0.5, v: 0.5 };
  /** What the opening drives (0 to 1 each, except the bends). */
  private act = { tear: 0, mouth: 0, puff: 1, bendY: 0, twist: 0, shake: 0, spin: 0 };
  private jag: number[] = [];
  private raf = 0;
  private last = 0;
  private clock = 0;
  private tl: gsap.core.Timeline | null = null;
  private held: { x: number; y: number } | null = null;
  private trash: { dispose(): void }[] = [];
  /** Resolves once the pack can be drawn with its art on it. */
  ready: Promise<void>;

  constructor(
    private canvas: HTMLCanvasElement,
    opts: { art: string; back: string; set: string },
  ) {
    this.renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    this.renderer.toneMapping = NeutralToneMapping;
    this.renderer.toneMappingExposure = 1.12;

    const pmrem = new PMREMGenerator(this.renderer);
    const env = pmrem.fromScene(studio(), 0.012);
    this.scene.environment = env.texture;
    this.trash.push(env, pmrem, this.renderer);

    const r = rng(7);
    for (let j = 0; j <= ROWS; j++) this.jag.push((r() - 0.5) * 0.016 + Math.sin(j * 0.5) * 0.004);

    const creases = creaseMap();
    creases.wrapS = creases.wrapT = RepeatWrapping;
    const foil = {
      metalness: 0.4,
      roughness: 0.42,
      clearcoat: 0.4,
      clearcoatRoughness: 0.3,
      iridescence: 0.25,
      iridescenceIOR: 1.6,
      iridescenceThicknessMinimum: 180,
      iridescenceThicknessMaximum: 520,
      normalMap: creases,
      normalScale: new Vector2(0.9, 0.9),
      envMapIntensity: 0.6,
    };
    const front = new MeshPhysicalMaterial({ ...foil, side: FrontSide });
    const back = new MeshPhysicalMaterial({
      ...foil,
      side: FrontSide,
      color: 0xdfe6f5,
      metalness: 0.85,
    });
    const inside = new MeshStandardMaterial({
      color: 0xe8edf7,
      metalness: 1,
      roughness: 0.3,
      side: BackSide,
    });
    this.trash.push(front, back, inside, creases);

    for (const strip of [false, true])
      for (const side of [1, -1]) {
        const sheet = this.sheet(strip, side);
        this.sheets.push(sheet);
        const into = strip ? this.stripGroup : this.hand;
        into.add(new Mesh(sheet.geo, side > 0 ? front : back), new Mesh(sheet.geo, inside));
      }
    this.hand.add(this.stripGroup);
    this.body.add(this.hand);
    this.scene.add(this.body);

    const loader = new TextureLoader();
    const cardBack = loader.load(opts.back);
    cardBack.colorSpace = SRGBColorSpace;
    const edge = new MeshStandardMaterial({ color: 0xf2efe6, roughness: 0.7 });
    const face = new MeshPhysicalMaterial({
      map: cardBack,
      roughness: 0.5,
      clearcoat: 0.35,
      clearcoatRoughness: 0.25,
      envMapIntensity: 0.4,
    });
    const deck = roundedDeck();
    this.stack.add(new Mesh(deck, [face, edge] as Material[]));
    this.stack.visible = false;
    this.scene.add(this.stack);
    this.trash.push(cardBack, edge, face, deck);

    const bit = new PlaneGeometry(0.03, 0.014);
    const bits = new MeshStandardMaterial({ metalness: 1, roughness: 0.2, side: DoubleSide });
    this.shreds = new InstancedMesh(bit, bits, SHREDS);
    this.shreds.frustumCulled = false;
    this.shreds.visible = false;
    const tints = [0xffffff, 0xffd84a, 0xc9d6ee, 0xd94a5c];
    for (let i = 0; i < SHREDS; i++) this.shreds.setColorAt(i, new Color(tints[i % tints.length]));
    this.scene.add(this.shreds);
    this.trash.push(bit, bits, this.shreds);

    const gm = glowMap();
    const gmat = new MeshBasicMaterial({
      map: gm,
      color: 0xffd98a,
      transparent: true,
      blending: AdditiveBlending,
      depthWrite: false,
      opacity: 0,
    });
    const ggeo = new PlaneGeometry(1, 1);
    this.glow = new Mesh(ggeo, gmat);
    this.glow.position.set(TEAR - 0.5, 0, 0.03);
    this.glow.scale.set(0.9, 2.1, 1);
    this.hand.add(this.glow);
    this.inner.position.set(TEAR - 0.42, 0, 0.1);
    this.hand.add(this.inner);
    this.trash.push(gm, gmat, ggeo);

    this.key.position.set(-1.5, 2, 4);
    this.scene.add(this.key);

    this.ready = loader
      .loadAsync(opts.art)
      .catch(() => plainArt(opts.set))
      .then((art) => {
        art.colorSpace = SRGBColorSpace;
        art.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
        front.map = art;
        front.needsUpdate = true;
        this.trash.push(art);
      });
  }

  /** The grid of one sheet; its points are placed by `bend`. */
  private sheet(strip: boolean, side: number): Sheet {
    const cols = strip ? 8 : 40;
    const n = (cols + 1) * (ROWS + 1);
    const rest = new Float32Array(n * 3);
    const uv = new Float32Array(n * 2);
    const index: number[] = [];
    let k = 0;
    for (let j = 0; j <= ROWS; j++)
      for (let i = 0; i <= cols; i++, k++) {
        const v = j / ROWS;
        // The notch: a small V cut into the top and bottom edges where the tear begins.
        const tear = TEAR + this.jag[j]!;
        const u = strip ? tear + ((1 - tear) * i) / cols : (tear * i) / cols;
        rest.set([u, v, side], k * 3);
        // The back carries no print; its picture coordinates only place the creases.
        uv.set([u, v], k * 2);
        if (i < cols && j < ROWS) {
          const a = k;
          const b = k + 1;
          const c = k + cols + 1;
          const d = c + 1;
          index.push(...(side > 0 ? [a, b, d, a, d, c] : [a, d, b, a, c, d]));
        }
      }
    const geo = new BufferGeometry();
    geo.setAttribute('position', new BufferAttribute(new Float32Array(n * 3), 3));
    geo.setAttribute('uv', new BufferAttribute(uv, 2));
    geo.setIndex(index);
    this.trash.push(geo);
    return { geo, rest, strip };
  }

  /** Puts every point of the pack where the bends, the dent and the tear have it now. */
  private bend() {
    const { bx, by, tw, dent } = this.springs;
    const kx = bx.v || 1e-5;
    const ky = by.v + this.act.bendY || 1e-5;
    const twist = tw.v + this.act.twist;
    const t = this.act.tear;
    const front = H / 2 - t * H * 1.02;
    const curl = 2.5 * smooth(0, 0.35, t) + 1e-4;
    for (const s of this.sheets) {
      const pos = s.geo.getAttribute('position') as BufferAttribute;
      const out = pos.array as Float32Array;
      for (let i = 0; i < s.rest.length; i += 3) {
        const u = s.rest[i]!;
        const v = s.rest[i + 1]!;
        const side = s.rest[i + 2]!;
        let x = u - 0.5;
        let y = (v - 0.5) * H;
        // The pillow: flat at the seals and the edges, full over the cards.
        const ex = 1 - Math.abs(2 * u - 1) ** 5;
        const ey = smooth(SEAL * 0.9, SEAL + 0.11, v) * smooth(SEAL * 0.9, SEAL + 0.11, 1 - v);
        const pucker = Math.sin(u * 46 + v * 5) * 0.006 * ey * (1 - ey) * 4;
        let z = side * (0.062 * ex * ey * this.act.puff + 0.0015) + pucker;
        // The thumb's dent, and the mouth opening along the tear.
        if (dent.v !== 0 && side > 0) {
          const d2 = ((u - this.dentAt.u) / 0.2) ** 2 + (((v - this.dentAt.v) * H) / 0.24) ** 2;
          z -= dent.v * Math.exp(-d2);
        }
        if (!s.strip) {
          const lip = smooth(TEAR - 0.34, TEAR, u) * Math.sin(Math.PI * clamp(v, 0, 1)) ** 0.6;
          z += side * this.act.mouth * 0.13 * lip;
        } else if (t > 0 && y > front) {
          // Torn down to `front`: the strip above it curls out, forward, and over.
          const a = Math.min((y - front) * curl, 3.6);
          const c = a / Math.max(y - front, 1e-5);
          const dx = x - (TEAR - 0.5);
          const l = dx * 0.83 + z * 0.56;
          const p = -dx * 0.56 + z * 0.83;
          const along = (1 - Math.cos(a)) / c + l * Math.cos(a);
          y = front + Math.sin(a) / c - l * Math.sin(a);
          x = TEAR - 0.5 + along * 0.83 - p * 0.56;
          z = along * 0.56 + p * 0.83;
        }
        // The whole pack bends around its upright axis, then its level one, then twists.
        const ax = kx * x;
        const rx = 1 / kx + z;
        x = rx * Math.sin(ax);
        z = rx * Math.cos(ax) - 1 / kx;
        const ay = ky * y;
        const ry = 1 / ky + z;
        y = ry * Math.sin(ay);
        z = ry * Math.cos(ay) - 1 / ky;
        const w = twist * y;
        out[i] = x * Math.cos(w) + z * Math.sin(w);
        out[i + 1] = y;
        out[i + 2] = z * Math.cos(w) - x * Math.sin(w);
      }
      pos.needsUpdate = true;
      s.geo.computeVertexNormals();
    }
  }

  /** Fits the canvas and lines the scene up with the page's card pile. */
  fit(box: StageBox) {
    this.box = box;
    this.px = box.card * 1.2;
    this.renderer.setSize(box.w, box.h, false);
    this.camera.aspect = box.w / box.h;
    const tan = Math.tan((this.camera.fov * Math.PI) / 360);
    this.camera.position.z = box.h / this.px / (2 * tan);
    this.camera.setViewOffset(box.w, box.h, box.w / 2 - box.cx, box.h / 2 - box.cy, box.w, box.h);
  }

  /** The pointer over the pack, from -1 to 1 each way from its middle; null when it has left. */
  point(at: { x: number; y: number } | null) {
    const s = this.springs;
    if (this.held && at) {
      // Held: it comes along a little way, the foil giving under the thumb.
      const dx = at.x - this.held.x;
      const dy = at.y - this.held.y;
      s.mx.to = clamp(dx * 0.12, -0.1, 0.1);
      s.my.to = clamp(-dy * 0.12, -0.1, 0.1);
      s.bx.to = clamp(dx * 0.08, -0.08, 0.08);
      s.by.to = clamp(dy * 0.05, -0.05, 0.05);
      s.tw.to = 0;
      s.ry.to = clamp(at.x, -1, 1) * TILT_Y;
      s.rx.to = clamp(at.y, -1, 1) * TILT_X;
      return;
    }
    if (!at) {
      for (const k of ['rx', 'ry', 'mx', 'my', 'bx', 'by', 'tw', 'dent'] as const) s[k].to = 0;
      return;
    }
    const x = clamp(at.x, -1, 1);
    const y = clamp(at.y, -1, 1);
    s.ry.to = x * TILT_Y;
    s.rx.to = y * TILT_X;
    s.dent.to = Math.abs(x) < 1 && Math.abs(y) < 1 ? 0.01 : 0;
    this.dentAt = { u: clamp(0.5 + x / 2, 0.1, 0.9), v: clamp(0.5 - y / 2, 0.1, 0.9) };
  }
  grab(at: { x: number; y: number }) {
    this.held = at;
    this.springs.dent.to = 0.03;
  }
  release() {
    if (!this.held) return;
    this.held = null;
    for (const k of ['mx', 'my', 'bx', 'by', 'tw', 'dent'] as const) this.springs[k].to = 0;
  }

  /** A sealed pack comes into view, from the right. */
  deal(first: boolean) {
    this.tl?.kill();
    Object.assign(this.act, { tear: 0, mouth: 0, puff: 1, bendY: 0, twist: 0, shake: 0, spin: 0 });
    this.stack.visible = false;
    this.shreds.visible = false;
    this.body.visible = this.stripGroup.visible = true;
    this.stripGroup.position.set(0, 0, 0);
    this.stripGroup.rotation.set(0, 0, 0);
    (this.glow.material as MeshBasicMaterial).opacity = 0;
    this.inner.intensity = 0;
    this.release();
    const b = this.body;
    this.tl = gsap
      .timeline()
      .fromTo(
        b.position,
        first ? { x: 0, y: -2.2, z: 0.6 } : { x: 3.2, y: 0.5, z: 1 },
        { x: 0, y: 0, z: 0, duration: 0.85, ease: 'back.out(1.25)' },
        0,
      )
      .fromTo(
        b.rotation,
        first ? { x: -0.9, y: -2.4, z: 0.2 } : { x: 0.2, y: -3.4, z: -0.5 },
        { x: 0, y: 0, z: 0, duration: 1.05, ease: 'power3.out' },
        0,
      )
      .fromTo(
        this.act,
        { bendY: -0.1 },
        { bendY: 0, duration: 1.1, ease: 'elastic.out(1, 0.45)' },
        0.35,
      );
    this.start();
  }

  /** Foil flies off the tear, from height `y` on it. */
  private spray(y: number, n: number, force: number) {
    this.shreds.visible = true;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const f = force * (0.35 + Math.random());
      this.shred.push({
        p: [TEAR - 0.5 + this.body.position.x, y + this.body.position.y, 0.08],
        v: [Math.cos(a) * f * 0.8 + 0.5, Math.sin(a) * f + 0.9, Math.random() * f],
        r: [Math.random() * 6, Math.random() * 6, 0],
        w: [(Math.random() - 0.5) * 24, (Math.random() - 0.5) * 24, 0],
        life: 1.5 + Math.random() * 0.7,
        s: 0.6 + Math.random() * 1.6,
      });
    }
    if (this.shred.length > SHREDS) this.shred.splice(0, this.shred.length - SHREDS);
  }

  /** Opens the pack: the strip torn down its side, the cards out of it, and onto the page's pile. */
  open(done: () => void) {
    this.tl?.kill();
    this.point(null);
    this.release();
    const b = this.body;
    const st = this.stack;
    const glow = this.glow.material as MeshBasicMaterial;
    // The stack's size when its front face covers the page's card exactly.
    const land = this.box.card / (CARD_W * this.px);
    let sprayed = 0;
    const tl = gsap.timeline({ onComplete: done });
    this.tl = tl;
    tl.to(b.position, { x: 0, y: -0.05, z: -0.35, duration: 0.3, ease: 'power2.inOut' }, 0)
      .to(b.rotation, { x: 0.08, y: 0.19, z: 0.05, duration: 0.3, ease: 'power2.inOut' }, 0)
      .to(this.act, { bendY: 0.08, puff: 1.35, duration: 0.3, ease: 'power2.inOut' }, 0)
      // The pull: fast, the pack leaning against it.
      .to(b.position, { z: 0.75, y: 0.04, duration: 0.22, ease: 'power3.out' }, 0.3)
      .to(
        this.act,
        {
          tear: 1,
          duration: 0.62,
          ease: 'power2.in',
          onUpdate: () => {
            const step = Math.floor(this.act.tear * 16);
            if (step > sprayed) {
              this.spray(H / 2 - this.act.tear * H, 2, 1);
              sprayed = step;
            }
          },
        },
        0.3,
      )
      .to(b.rotation, { x: -0.08, y: -0.19, z: -0.12, duration: 0.6, ease: 'power2.in' }, 0.32)
      .to(this.act, { bendY: -0.08, twist: 0.06, duration: 0.5, ease: 'power1.in' }, 0.36)
      .to(this.act, { shake: 1, duration: 0.5, ease: 'power2.in' }, 0.35)
      // The strip comes away and flies past the camera; light pours out of the side.
      .add(() => this.spray(-0.2, 46, 2.3), 0.92)
      .to(
        this.stripGroup.position,
        { x: 1.9, y: -0.3, z: 2.6, duration: 0.75, ease: 'power2.out' },
        0.92,
      )
      .to(
        this.stripGroup.rotation,
        { x: -2.2, y: 1.4, z: -3.2, duration: 0.75, ease: 'power1.out' },
        0.92,
      )
      .set(this.stripGroup, { visible: false }, 1.68)
      .to(
        this.act,
        { shake: 0, bendY: 0.04, twist: 0, duration: 0.5, ease: 'elastic.out(1.2, 0.4)' },
        0.93,
      )
      .to(this.act, { mouth: 1, duration: 0.4, ease: 'back.out(2.2)' }, 0.93)
      .to(glow, { opacity: 0.95, duration: 0.1 }, 0.92)
      .to(this.inner, { intensity: 7, duration: 0.1 }, 0.92)
      .to(b.rotation, { x: 0.02, y: 0.42, z: 0.3, duration: 0.45, ease: 'back.out(1.8)' }, 0.95)
      .to(b.position, { x: -0.35, y: 0.1, z: 0.1, duration: 0.45, ease: 'power3.out' }, 0.95);

    // The cards: out of the side, up and over, and down on the pile edge on: the page's own pile
    // takes over there and comes round face up.
    tl.add(() => {
      st.visible = true;
      st.scale.setScalar(1);
      b.updateMatrixWorld();
      st.position.copy(b.position);
      st.rotation.copy(b.rotation);
    }, 1.22)
      .to(st.position, { x: 0.85, y: 0.16, z: 0.3, duration: 0.36, ease: 'power3.out' }, 1.22)
      .to(glow, { opacity: 0, duration: 0.4 }, 1.4)
      .to(this.inner, { intensity: 0, duration: 0.4 }, 1.4)
      .to(this.act, { mouth: 0.35, puff: 0.35, duration: 0.4, ease: 'power2.out' }, 1.3)
      // The empty pack is thrown down behind.
      .to(b.position, { x: -2.6, y: -2.6, z: -1.2, duration: 0.75, ease: 'power2.in' }, 1.4)
      .to(b.rotation, { x: 1.2, y: -1.1, z: 2.1, duration: 0.75, ease: 'power1.in' }, 1.4)
      .to(st.position, { x: 0.1, y: 0.12, z: 1, duration: 0.34, ease: 'sine.inOut' }, 1.56)
      .to(st.rotation, { x: 0, y: Math.PI * 1.5, z: 0, duration: 0.6, ease: 'power1.in' }, 1.5)
      .to(st.scale, { x: land, y: land, z: land, duration: 0.45, ease: 'power1.inOut' }, 1.6)
      .to(st.position, { x: 0, y: 0, z: 0, duration: 0.22, ease: 'power2.in' }, 1.9);
    this.start();
  }

  /** Straight to the end of the opening: the cards are asked for now. */
  stop() {
    this.tl?.kill();
    this.tl = null;
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.shred = [];
    this.renderer.clear();
  }

  private start() {
    if (this.raf) return;
    this.last = performance.now();
    const tick = (now: number) => {
      this.raf = requestAnimationFrame(tick);
      const dt = Math.min((now - this.last) / 1000, 1 / 20);
      this.last = now;
      this.draw(dt);
    };
    this.raf = requestAnimationFrame(tick);
  }

  /** One frame. */
  draw(dt: number) {
    this.clock += dt;
    const s = this.springs;
    // Small steps keep the stiff springs steady on a slow frame.
    for (let left = dt; left > 0; left -= 1 / 120)
      for (const k of Object.values(s)) k.step(Math.min(left, 1 / 120));
    const t = this.clock;
    const calm = 1 - smooth(0, 0.1, this.act.tear);
    const shake = this.act.shake * 0.018;
    // Breathing in the hand while it waits.
    this.hand.rotation.set(
      s.rx.v + Math.sin(t * 0.9) * 0.015 * calm,
      s.ry.v + Math.sin(t * 0.65) * 0.035 * calm,
      Math.sin(t * 0.5) * 0.012 * calm,
    );
    this.hand.position.set(
      s.mx.v + Math.sin(t * 91) * shake,
      s.my.v + Math.sin(t * 1.1) * 0.016 * calm + Math.cos(t * 77) * shake,
      0,
    );
    // The studio turns against the tilt, so the light runs across the foil; now and then it sweeps
    // over by itself.
    const sweep = Math.sin(t * 0.55) * 0.25;
    this.scene.environmentRotation.set(s.rx.v * 0.9, -s.ry.v * 1.3 + sweep * calm, 0);
    this.key.position.set(-1.5 + s.ry.v * 5 + sweep * 2, 2 - s.rx.v * 4, 4);
    if (this.body.visible) this.bend();

    const o = new Object3D();
    const none = new Matrix4().makeScale(0, 0, 0);
    for (let i = 0; i < SHREDS; i++) {
      const b = this.shred[i];
      if (!b || b.life <= 0) {
        this.shreds.setMatrixAt(i, none);
        continue;
      }
      b.life -= dt;
      b.v[1]! -= 3.4 * dt;
      for (let a = 0; a < 3; a++) {
        b.v[a]! *= 1 - 1.1 * dt;
        b.p[a]! += b.v[a]! * dt;
        b.r[a]! += b.w[a]! * dt;
      }
      o.position.set(b.p[0]!, b.p[1]!, b.p[2]!);
      o.rotation.set(b.r[0]!, b.r[1]!, 0);
      o.scale.setScalar(b.s * Math.min(1, b.life * 2.5));
      o.updateMatrix();
      this.shreds.setMatrixAt(i, o.matrix);
    }
    this.shreds.instanceMatrix.needsUpdate = true;
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.stop();
    for (const t of this.trash) t.dispose();
  }
}
