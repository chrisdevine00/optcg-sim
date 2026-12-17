/**
 * The light and sparks around a card above Rare as it comes to the top of the pile (owner, 2026-12-15): which cards
 * get it, and the two canvases it is drawn on, one behind the card pile and one over it.
 */
import { alternateKind, type Card } from '@optcg/cards';

/** How much of a moment a card is. Each tier gathers longer and bursts bigger than the last. */
export type Tier = 'leader' | 'super' | 'alt' | 'special' | 'secret';

export interface TierLook {
  /** The word that lands with the card. */
  word: string;
  /** Seconds of gathering before the burst. */
  charge: number;
  sparks: number;
  beams: number;
  colors: readonly string[];
}
export const TIERS: Readonly<Record<Tier, TierLook>> = {
  leader: {
    word: 'Leader',
    charge: 0.35,
    sparks: 90,
    beams: 0,
    colors: ['#ffb27a', '#ff7a5c', '#ffffff'],
  },
  super: {
    word: 'Super Rare',
    charge: 0.45,
    sparks: 150,
    beams: 7,
    colors: ['#8fe3ff', '#5aa8ff', '#c7b3ff', '#ffffff'],
  },
  special: {
    word: 'Super alternate art',
    charge: 0.7,
    sparks: 300,
    beams: 14,
    colors: ['#ff9de1', '#b79bff', '#8fe3ff', '#ffffff'],
  },
  alt: {
    word: 'Alternate art',
    charge: 0.6,
    sparks: 220,
    beams: 11,
    colors: ['#8fe3ff', '#ff9de1', '#ffe45c', '#8dffb8', '#ffffff'],
  },
  secret: {
    word: 'Secret Rare',
    charge: 0.75,
    sparks: 320,
    beams: 14,
    colors: ['#ffd84a', '#ffb02e', '#fff3c4', '#ffffff'],
  },
};

/** The tier of a card above Rare, or null: a Common, Uncommon or Rare is simply there. */
export function tierOf(card: Card | undefined, artworkId?: string): Tier | null {
  if (!card) return null;
  const kind = alternateKind(
    card,
    card.artworks.find((a) => a.artworkId === artworkId),
  );
  if (kind === 'alt' || kind === 'leader') return card.rarity === 'SEC' ? 'secret' : 'alt';
  if (kind) return 'special';
  if (card.rarity === 'SEC') return 'secret';
  if (card.rarity === 'SR') return 'super';
  if (card.rarity === 'L') return 'leader';
  return null;
}

/**
 * The foil a card is printed with (owner, 2026-12-17), by its rarity and printing; null for a Common
 * or an Uncommon, which have none. The last two cards of an OP-18 pack are the Rare-or-better ones,
 * so those are its two foils.
 */
export type Finish = 'rare' | 'leader' | 'super' | 'secret' | 'alt' | 'special' | 'manga';
export function finishOf(card: Card | undefined, artworkId?: string): Finish | null {
  if (!card) return null;
  const art = card.artworks.find((a) => a.artworkId === artworkId);
  const kind = alternateKind(card, art);
  if (kind === 'super') return /manga/i.test(art?.label ?? '') ? 'manga' : 'special';
  if (kind === 'special' || kind === 'treasure') return 'special';
  if (card.rarity === 'SEC') return 'secret';
  if (kind) return 'alt';
  if (card.rarity === 'SR') return 'super';
  if (card.rarity === 'L') return 'leader';
  return card.rarity === 'R' ? 'rare' : null;
}

/** The words that land with it: its rarity, or what makes this printing rare. */
export function hitWord(card: Card | undefined, artworkId?: string): string {
  const tier = tierOf(card, artworkId);
  if (!card || !tier) return '';
  const art = card.artworks.find((a) => a.artworkId === artworkId);
  switch (alternateKind(card, art)) {
    case 'alt':
    case 'leader':
      return TIERS.alt.word;
    case 'special':
      return 'Special';
    case 'treasure':
      return 'Treasure Rare';
    case 'super':
      return /manga/i.test(art?.label ?? '') ? 'Manga art' : TIERS.special.word;
    default:
      return TIERS[tier].word;
  }
}

interface Bit {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  full: number;
  color: string;
  /** Pulled to this point while gathering; flung free after. */
  to?: { x: number; y: number };
}

export class HitFx {
  private bits: Bit[] = [];
  private rings: { x: number; y: number; t: number; w: number; color: string }[] = [];
  private beams: { a: number; w: number; l: number; s: number; color: string }[] = [];
  /** GSAP drives these: the beams' and the glow's strength, 0 to 1. */
  light = { beams: 0, glow: 0, x: 0, y: 0, size: 240 };
  private colors: readonly string[] = ['#ffffff'];
  private raf = 0;
  private last = 0;
  private w = 0;
  private h = 0;
  private back: CanvasRenderingContext2D | null;
  private front: CanvasRenderingContext2D | null;

  constructor(back: HTMLCanvasElement, front: HTMLCanvasElement) {
    this.back = back.getContext('2d');
    this.front = front.getContext('2d');
  }

  /** Aims at the card: its middle inside the canvases, and its width. */
  aim(x: number, y: number, size: number, look: TierLook) {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    for (const g of [this.back, this.front]) {
      if (!g) continue;
      const c = g.canvas;
      this.w = c.clientWidth;
      this.h = c.clientHeight;
      if (c.width !== Math.round(this.w * ratio) || c.height !== Math.round(this.h * ratio)) {
        c.width = Math.round(this.w * ratio);
        c.height = Math.round(this.h * ratio);
      }
      g.setTransform(ratio, 0, 0, ratio, 0, 0);
    }
    Object.assign(this.light, { x, y, size, beams: 0, glow: 0 });
    this.colors = look.colors;
    // Shafts of uneven width, length and spacing: light through water, not a ray pattern.
    this.beams = Array.from({ length: look.beams }, (_, i) => ({
      a: ((i + Math.random() * 0.8) / look.beams) * Math.PI * 2,
      w: 0.05 + Math.random() * 0.14,
      l: 1.2 + Math.random() * 1.3,
      s: (Math.random() < 0.5 ? -1 : 1) * (0.08 + Math.random() * 0.16),
      color: this.pick(),
    }));
  }
  private pick = () => this.colors[Math.floor(Math.random() * this.colors.length)]!;

  /** Sparks drawn in toward the card. */
  gather(n: number) {
    const { x, y, size } = this.light;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const d = size * (0.9 + Math.random() * 0.9);
      const life = 0.35 + Math.random() * 0.3;
      this.bits.push({
        x: x + Math.cos(a) * d,
        y: y + Math.sin(a) * d,
        vx: 0,
        vy: 0,
        r: 1 + Math.random() * 2,
        life,
        full: life,
        color: this.pick(),
        to: {
          x: x + (Math.random() - 0.5) * size * 0.6,
          y: y + (Math.random() - 0.5) * size * 0.9,
        },
      });
    }
    this.start();
  }

  /** Everything let go at once, with a ring running out. */
  burst(n: number, force = 1) {
    const { x, y, size } = this.light;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const f = (180 + Math.random() ** 2 * 900) * force;
      const life = 0.7 + Math.random() * 1.1;
      this.bits.push({
        x: x + Math.cos(a) * size * 0.35,
        y: y + Math.sin(a) * size * 0.5,
        vx: Math.cos(a) * f,
        vy: Math.sin(a) * f - 120,
        r: 1.2 + Math.random() * 3.2,
        life,
        full: life,
        color: this.pick(),
      });
    }
    this.ring();
    this.start();
  }
  ring() {
    const { x, y } = this.light;
    this.rings.push({ x, y, t: 0, w: 14, color: this.colors[0]! });
    this.start();
  }

  start() {
    if (this.raf) return;
    this.last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - this.last) / 1000, 1 / 20);
      this.last = now;
      this.raf = this.draw(dt, now / 1000) ? requestAnimationFrame(tick) : 0;
    };
    this.raf = requestAnimationFrame(tick);
  }

  /** One frame; false when there is nothing left to draw. */
  private draw(dt: number, t: number): boolean {
    const { back, front, light } = this;
    if (!back || !front) return false;
    back.clearRect(0, 0, this.w, this.h);
    front.clearRect(0, 0, this.w, this.h);
    back.globalCompositeOperation = front.globalCompositeOperation = 'lighter';
    const { x, y, size } = light;
    if (light.glow > 0.004) {
      const r = size * (1.1 + 0.06 * Math.sin(t * 7));
      const g = back.createRadialGradient(x, y, size * 0.2, x, y, r);
      g.addColorStop(0, this.colors[0]!);
      g.addColorStop(1, 'transparent');
      back.globalAlpha = Math.min(1, light.glow) * 0.75;
      back.fillStyle = g;
      back.fillRect(x - r, y - r, r * 2, r * 2);
    }
    if (light.beams > 0.004)
      for (const b of this.beams) {
        b.a += b.s * dt;
        const l = size * b.l * (0.6 + 0.4 * light.beams);
        const g = back.createRadialGradient(x, y, size * 0.3, x, y, l);
        g.addColorStop(0, b.color);
        g.addColorStop(1, 'transparent');
        back.globalAlpha = light.beams * (0.3 + 0.14 * Math.sin(t * 3 + b.a * 5));
        back.fillStyle = g;
        back.beginPath();
        back.moveTo(x, y);
        back.arc(x, y, l, b.a - b.w, b.a + b.w);
        back.fill();
      }
    this.rings = this.rings.filter((r) => (r.t += dt) < 0.7);
    for (const r of this.rings) {
      const k = r.t / 0.7;
      back.globalAlpha = (1 - k) ** 1.5;
      back.strokeStyle = r.color;
      back.lineWidth = r.w * (1 - k) + 0.5;
      back.beginPath();
      back.arc(r.x, r.y, size * (0.4 + 1.6 * (1 - (1 - k) ** 3)), 0, Math.PI * 2);
      back.stroke();
    }
    this.bits = this.bits.filter((b) => (b.life -= dt) > 0);
    front.lineCap = 'round';
    for (const b of this.bits) {
      const x0 = b.x;
      const y0 = b.y;
      if (b.to) {
        const k = Math.min(1, dt * 7);
        b.x += (b.to.x - b.x) * k;
        b.y += (b.to.y - b.y) * k;
      } else {
        const drag = 1 - 2.4 * dt;
        b.vx *= drag;
        b.vy = b.vy * drag + 420 * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
      }
      // Each spark is a streak as long as its last step, so fast ones read as lines of light.
      front.globalAlpha = Math.min(1, (b.life / b.full) * 1.6);
      front.strokeStyle = b.color;
      front.lineWidth = b.r;
      front.beginPath();
      front.moveTo(x0 - (b.x - x0) * 0.8, y0 - (b.y - y0) * 0.8);
      front.lineTo(b.x + 0.01, b.y);
      front.stroke();
    }
    back.globalAlpha = front.globalAlpha = 1;
    return (
      this.bits.length > 0 || this.rings.length > 0 || light.beams > 0.004 || light.glow > 0.004
    );
  }

  stop() {
    cancelAnimationFrame(this.raf);
    this.raf = 0;
    this.bits = [];
    this.rings = [];
    this.light.beams = this.light.glow = 0;
    this.back?.clearRect(0, 0, this.w, this.h);
    this.front?.clearRect(0, 0, this.w, this.h);
  }
}
