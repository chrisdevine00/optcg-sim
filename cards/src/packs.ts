import op18 from '../data/packs/OP-18.json';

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
