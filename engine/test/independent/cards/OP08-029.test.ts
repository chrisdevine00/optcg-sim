/**
 * OP08-029 Pekoms (Character, Green, cost 4, 6000, no Counter, {Minks}/{Big Mom Pirates}, Strike).
 *
 * Card text: "If this Character is active, your {Minks} type Characters with a cost of 3 or less other than
 * [Pekoms] cannot be K.O.'d by effects."
 *
 * Rules: a continuous effect with an "if active" condition (CR 8-3-2); "cannot be K.O.'d by effects"
 * stops K.O. caused by card effects, not K.O. by battle (CR 8-1-3-?; QA-GR); "other than [Pekoms]" is by
 * name; the cost limit 3 is inclusive; {Minks} is an exact type match (CR 2-4-3). The opponent's K.O.
 * effect is OP18-115 (K.O. a Character with cost 5 or less).
 */
import { describe, expect, it } from 'vitest';
import {
  CH,
  LD,
  V,
  attack,
  kind,
  choices,
  choose,
  theirs,
  noDefence,
  drive,
  trash,
} from './helpers-op08-ind-g2.ts';
import type { TestGame } from '../../fixtures/index.ts';

const PEKOMS = 'OP08-029';
const SHISHILIAN = 'OP08-025'; // Green, cost 3, 4000, Minks
const KO_POWER5 = 'OP18-115'; // Yellow Event, cost 4: [Main] K.O. up to 1 of your opponent's Characters with a cost of 5 or less.
const KO_COST4 = KO_POWER5;

function game(p1Chars: (string | { card: string; rested?: boolean })[], event = KO_POWER5) {
  return theirs(
    LD.kid,
    { characters: p1Chars },
    {
      hand: [event],
      characters: [
        { card: CH.sunny, rested: true },
        { card: CH.sai, rested: true },
      ],
    },
  );
}

/** p2 plays its K.O. Event and aims at `target` if the engine offers it. */
function koEffect(g: TestGame, event: string, target: string) {
  const ev = g.find('p2', 'hand', event);
  g.act({ type: 'playCard', card: ev });
  if (kind(g) === 'choose' && choices(g).includes(target)) choose(g, [target]);
  drive(g, 'p2');
  drive(g, 'p1');
}
const onField = (g: TestGame, c: string, nth = 0) =>
  g.zone('p1', 'characters').filter((x) => x.card === c).length > nth;

describe("OP08-029 Pekoms: if active, your {Minks} Characters with cost <=3 other than [Pekoms] cannot be K.O.'d by effects", () => {
  it("a cost-2 {Minks} Character survives the opponent's K.O. effect", () => {
    const g = game([PEKOMS, V.bb]);
    koEffect(g, KO_POWER5, g.find('p1', 'characters', V.bb));
    expect(onField(g, V.bb)).toBe(true);
  });

  it('cost boundary: a cost-3 {Minks} Character is protected too', () => {
    const g = game([PEKOMS, SHISHILIAN]);
    koEffect(g, KO_POWER5, g.find('p1', 'characters', SHISHILIAN));
    expect(onField(g, SHISHILIAN)).toBe(true);
  });

  it("cost boundary: a cost-4 {Minks} Character is NOT protected and is K.O.'d", () => {
    const g = game([PEKOMS, V.pedro]);
    koEffect(g, KO_POWER5, g.find('p1', 'characters', V.pedro));
    expect(onField(g, V.pedro)).toBe(false);
    expect(trash(g)).toContain(V.pedro);
  });

  it('a non-{Minks} Character with cost <=3 is not protected', () => {
    const g = game([PEKOMS, CH.sai]);
    koEffect(g, KO_POWER5, g.find('p1', 'characters', CH.sai));
    expect(onField(g, CH.sai)).toBe(false);
  });

  it('"other than [Pekoms]": another card named Pekoms ({Minks}, cost 3) is not protected', () => {
    const g = game([PEKOMS, V.pekomsY]);
    koEffect(g, KO_POWER5, g.find('p1', 'characters', V.pekomsY));
    expect(onField(g, V.pekomsY)).toBe(false);
  });

  it('Pekoms itself is not covered: a K.O. effect for cost 5 or less K.O.s it (cost 4)', () => {
    const g = game([PEKOMS], KO_COST4);
    koEffect(g, KO_COST4, g.find('p1', 'characters', PEKOMS));
    expect(onField(g, PEKOMS)).toBe(false);
  });

  it('"If this Character is active": a rested Pekoms gives no protection', () => {
    const g = game([{ card: PEKOMS, rested: true }, V.bb]);
    koEffect(g, KO_POWER5, g.find('p1', 'characters', V.bb));
    expect(onField(g, V.bb)).toBe(false);
  });

  it('only "by effects": the same Character is K.O.\'d in battle (rested BB hit by a 5000 Leader)', () => {
    const g = game([PEKOMS, { card: V.bb, rested: true }]);
    attack(g, g.leader('p2'), g.find('p1', 'characters', V.bb));
    noDefence(g);
    expect(onField(g, V.bb)).toBe(false);
  });

  it("control: with no Pekoms the cost-2 {Minks} Character is K.O.'d by the effect", () => {
    const g = game([V.bb]);
    koEffect(g, KO_POWER5, g.find('p1', 'characters', V.bb));
    expect(onField(g, V.bb)).toBe(false);
  });
});
