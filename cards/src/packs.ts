import op18 from '../data/packs/OP-18.json';
import type { Artwork, Card } from './schema.ts';

/**
 * Booster packs for sealed play (owner, 2026-12-04). A pack is a list of slots; each slot draws a
 * rarity by its odds, then a card of that rarity. Bandai does not publish pack contents, so the
 * slots and odds are community estimates (`PackSpec.source` says from where, and `estimate` is
 * shown to the player). The random numbers come from the caller (`draw(n)` returns 0..n-1), so the
 * engine's seeded generator makes a pool that can be rebuilt from its seed.
 */
export interface PackSlot {
  /** How many cards this slot gives. */
  count: number;
  /** Rarity → relative weight. */
  odds: Record<string, number>;
  /**
   * The pack's hit: the only slot whose cards can come as an alternate printing (`pullArts` with
   * `hitOnly`). OP-18's is its 12th card (owner, 2026-12-17).
   */
  hit?: boolean;
}
export interface PackSpec {
  set: string;
  name: string;
  cardsPerPack: number;
  /** How many packs a player opens at a sealed event (Bandai's sealed rules sheet suggests 6). */
  packsPerPlayer: number;
  /** True when the slots and odds are not published by Bandai. */
  estimate: boolean;
  source: string;
  slots: PackSlot[];
  /** How often a card comes as one of its alternate printings; absent, every card is a base one. */
  alternates?: {
    packsPerBox: number;
    /** Cards per box, by kind. */
    perBox: Record<AlternateKind, number>;
    /** How many printings of a kind the product has, cards of other sets included. */
    printings: Record<AlternateKind, number>;
    /**
     * Cards of each rarity a pack held before 2026-12-17, when the slots changed: events saved before
     * then (`pullArts` without `hitOnly`) keep the printings they were opened with.
     */
    perPackBefore?: Record<string, number>;
  };
  /** Card numbers by rarity (the set's base printings). */
  cards: Record<string, string[]>;
}

/** The sets that can be opened, by set code. */
export const PACKS: Readonly<Record<string, PackSpec>> = { 'OP-18': op18 as unknown as PackSpec };

/** A number from 0 to n-1. */
export type Draw = (n: number) => number;

/** One pack: `cardsPerPack` card numbers, no card twice. */
export function openPack(spec: PackSpec, draw: Draw): string[] {
  const out: string[] = [];
  for (const slot of spec.slots) {
    const rarities = Object.entries(slot.odds).filter(([r]) => (spec.cards[r]?.length ?? 0) > 0);
    const total = rarities.reduce((s, [, w]) => s + w, 0);
    for (let i = 0; i < slot.count; i++) {
      let roll = draw(total);
      let rarity = rarities[0]![0];
      for (const [r, w] of rarities) {
        if (roll < w) {
          rarity = r;
          break;
        }
        roll -= w;
      }
      // A card already in this pack is drawn again (a pack never holds two of one card).
      const left = spec.cards[rarity]!.filter((id) => !out.includes(id));
      const from = left.length > 0 ? left : spec.cards[rarity]!;
      out.push(from[draw(from.length)]!);
    }
  }
  return out;
}

/** A player's packs for a sealed event, pack by pack. */
export function openPacks(spec: PackSpec, draw: Draw, packs = spec.packsPerPlayer): string[][] {
  return Array.from({ length: packs }, () => openPack(spec, draw));
}

/** The chance that one card of a pack's slot is of this rarity, 0 to 1. */
export function slotOdds(slot: PackSlot, rarity: string): number {
  const total = Object.values(slot.odds).reduce((s, w) => s + w, 0);
  return total > 0 ? (slot.odds[rarity] ?? 0) / total : 0;
}

/** How many cards of a rarity a pack holds on average. */
export const perPack = (spec: PackSpec, rarity: string): number =>
  spec.slots.reduce((s, slot) => s + slot.count * slotOdds(slot, rarity), 0);

/** The kinds of printing that are rarer than the card itself. */
export type AlternateKind = 'alt' | 'leader' | 'special' | 'treasure' | 'super';

/**
 * Which kind of rarer printing an artwork is, or null for an ordinary one (the base printing, a
 * reprint, or another picture at the same rarity, as OP18-093 Sleeptids has). Upstream says so in the
 * rarity (`SP`, `TR`) or in the label ("SP", "Manga", "Alternate Art").
 */
export function alternateKind(card: Card, art: Artwork | undefined): AlternateKind | null {
  if (!art || art === card.artworks[0]) return null;
  const label = art.label ?? '';
  if (/\bSPR?\b/.test(`${art.rarity} ${label}`)) return 'special';
  if (/\bTR\b|treasure rare/i.test(`${art.rarity} ${label}`)) return 'treasure';
  if (/manga|super|gold/i.test(label)) return 'super';
  if (/alternate|parallel|full art/i.test(label) || (!label && /_p\d/.test(art.artworkId)))
    return card.category === 'Leader' ? 'leader' : 'alt';
  return null;
}

/**
 * The artwork each opened card came as: an artwork id, or null for the card's first one. `draw` is
 * used twice for every card, known or not, so the answer for one card does not depend on which others
 * are loaded; `openPacks` has its own, so the same seed still opens the same cards.
 * A printing's chance is its share of the kind's rate per box over how often the card is pulled.
 *
 * With `hitOnly` (events from 2026-12-17 on), only a card of the pack's hit slot can come as a rarer
 * printing, so a pack holds at most one; the rates per box stay the same. Without it, any card can,
 * as events saved before then were opened.
 */
export function pullArts(
  spec: PackSpec,
  packs: readonly (readonly string[])[],
  cards: ReadonlyMap<string, Card>,
  draw: Draw,
  hitOnly = false,
): (string | null)[][] {
  const a = spec.alternates;
  if (!a) return packs.map((p) => p.map(() => null));
  const own = (c: Card) => c.artworks.filter((x) => x.product === spec.set && x.imageUrls.full);
  const rarityOf = new Map(Object.entries(spec.cards).flatMap(([r, l]) => l.map((id) => [id, r])));
  // Which place in a pack each slot fills.
  const slotAt: PackSlot[] = spec.slots.flatMap((s) => Array<PackSlot>(s.count).fill(s));
  const hits = spec.slots.filter((s) => s.hit);
  const STEPS = 1_000_000;
  const artOf = (id: string, place: number): string | null => {
    const roll = draw(STEPS) / STEPS;
    const pick = draw(STEPS);
    const c = cards.get(id);
    const rarity = rarityOf.get(id);
    if (!c || !rarity) return null;
    // How often this card is pulled in a box, from the places that can give a rarer printing.
    const pulls = hitOnly
      ? hits.reduce((s, h) => s + h.count * slotOdds(h, rarity), 0)
      : (a.perPackBefore?.[rarity] ?? perPack(spec, rarity));
    const perBox = (pulls * a.packsPerBox) / spec.cards[rarity]!.length;
    // A Leader in the hit slot is there as one of its rarer printings (owner, 2026-12-17): its
    // plain printing comes in place of a Common, never last.
    if (hitOnly && slotAt[place]?.hit && c.category === 'Leader') {
      const rare = own(c).flatMap((x) => {
        const k = alternateKind(c, x);
        return k ? [{ x, w: a.perBox[k] / a.printings[k] }] : [];
      });
      const total = rare.reduce((s, r) => s + r.w, 0);
      let at = roll * total;
      for (const r of rare) if ((at -= r.w) < 0) return r.x.artworkId;
    }
    if (!hitOnly || slotAt[place]?.hit) {
      let at = 0;
      for (const x of own(c)) {
        const k = alternateKind(c, x);
        if (!k) continue;
        at += a.perBox[k] / a.printings[k] / perBox;
        if (roll < at) return x.artworkId;
      }
    }
    // Pictures at the card's own rarity are equally likely.
    const plain = own(c).filter((x) => alternateKind(c, x) === null);
    return plain.length > 1 ? plain[pick % plain.length]!.artworkId : null;
  };
  return packs.map((p) => p.map(artOf));
}
