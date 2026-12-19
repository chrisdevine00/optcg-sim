/**
 * OP05-111 Hotori (Character, Yellow, cost 3, 3000, Counter +1000, Sky Island).
 *
 * Card text: "[On Play] You may play 1 [Kotori] from your hand: Add up to 1 of your opponent's
 * Characters with a cost of 3 or less to the top or bottom of your opponent's Life cards face-up."
 *
 * No official Q&A names this card. Kotori scenery: OP15-064 (Purple cost 1, [Activate: Main] only).
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import { act, play } from '../helpers.ts';
import { myTurn, side, choices, kind, cardOf, offered, skipUnusable, canFinish } from './kit.ts';
import { C, cardsIn, no, optionIds, pickOpt, sortedIn, yes } from './helpers-op05-ind-g5.ts';

const HOTORI = 'OP05-111';
const KOTORI = 'OP15-064';
const KOTORI2 = 'OP05-103'; // Yellow cost 3; a second card named [Kotori]
const HOLLY = 'OP05-110'; // Sky Island, but not Kotori

function hg(m: Partial<PlayerSpec> = {}, o: Partial<PlayerSpec> = {}) {
  return myTurn(
    side(C.luffyLeader, C.red, {
      hand: [HOTORI, KOTORI],
      costArea: { active: 3, rested: 0 },
      ...m,
    }),
    side(C.luffyLeader, C.blue, { characters: [C.c3, C.c4], life: [C.c1, C.c2], ...o }),
  );
}
/** Play Hotori and say yes to the "play Kotori" cost, picking the Kotori in hand. */
function payKotori(g: ReturnType<typeof hg>, kotori = KOTORI) {
  play(g, g.find('p1', 'hand', HOTORI));
  yes(g);
  expect(kind(g)).toBe('choose');
  act(g, { type: 'pick', choice: g.find('p1', 'hand', kotori) });
  if (
    kind(g) === 'choose' &&
    cardsIn(g, 'p1', 'characters').includes(kotori) === false &&
    canFinish(g)
  ) {
    // still choosing the cost: not expected
  }
}
const pickTarget = (g: ReturnType<typeof hg>, card: string) =>
  act(g, { type: 'pick', choice: g.find('p2', 'characters', card) });

describe('OP05-111 Hotori: [On Play] play a [Kotori] from hand: put an opposing cost-3-or-less Character into their Life face-up', () => {
  it('happy path (top): Kotori is played, the cost-3 Character becomes the opponent’s TOP Life card, face-up', () => {
    const g = hg();
    payKotori(g);
    pickTarget(g, C.c3);
    expect(optionIds(g).sort()).toEqual(['bottom', 'top']);
    pickOpt(g, 'top');
    expect(sortedIn(g, 'p1', 'characters')).toEqual([HOTORI, KOTORI].sort());
    expect(cardsIn(g, 'p2', 'characters')).toEqual([C.c4]);
    const life = g.zone('p2', 'life');
    expect(life.map((c) => c.card)).toEqual([C.c3, C.c1, C.c2]);
    expect(life[0]!.faceUp).toBe(true);
  });

  it('bottom: the Character becomes the opponent’s BOTTOM Life card, face-up', () => {
    const g = hg();
    payKotori(g);
    pickTarget(g, C.c3);
    pickOpt(g, 'bottom');
    const life = g.zone('p2', 'life');
    expect(life.map((c) => c.card)).toEqual([C.c1, C.c2, C.c3]);
    expect(life[2]!.faceUp).toBe(true);
  });

  it('the opponent’s Life goes up by one; Hotori stays on the field', () => {
    const g = hg();
    payKotori(g);
    pickTarget(g, C.c3);
    pickOpt(g, 'top');
    expect(g.life('p2')).toBe(3);
    expect(cardsIn(g, 'p1', 'characters')).toContain(HOTORI);
  });

  it('"cost of 3 or less": costs 1, 2 and 3 are offered, cost 4 is not', () => {
    const g = hg({}, { characters: [C.c1, C.c2, C.c3, C.c4] });
    payKotori(g);
    expect(
      choices(g)
        .map((i) => cardOf(g, i))
        .sort(),
    ).toEqual([C.c1, C.c2, C.c3].sort());
  });

  it('a Character with cost 4 only: Kotori is still played but nothing is placed', () => {
    const g = hg({}, { characters: [C.c4] });
    payKotori(g);
    if (kind(g) === 'choose' && canFinish(g)) act(g, { type: 'done' });
    expect(cardsIn(g, 'p1', 'characters')).toContain(KOTORI);
    expect(cardsIn(g, 'p2', 'characters')).toEqual([C.c4]);
    expect(g.life('p2')).toBe(2);
  });

  it('"up to 1": choosing no target after paying leaves the Life alone, and Kotori was played', () => {
    const g = hg();
    payKotori(g);
    act(g, { type: 'done' });
    expect(cardsIn(g, 'p1', 'characters')).toContain(KOTORI);
    expect(g.life('p2')).toBe(2);
    expect(sortedIn(g, 'p2', 'characters')).toEqual([C.c3, C.c4].sort());
  });

  it('the cost: only a [Kotori] can be played, not other cards in hand (Holly, Marco)', () => {
    const g = hg({ hand: [HOTORI, KOTORI, HOLLY, C.c3] });
    play(g, g.find('p1', 'hand', HOTORI));
    yes(g);
    expect(choices(g)).toEqual([g.find('p1', 'hand', KOTORI)]);
  });

  it('a different card named [Kotori] (OP05-103) also pays the cost', () => {
    const g = hg({ hand: [HOTORI, KOTORI2] }, { characters: [C.c3] });
    payKotori(g, KOTORI2);
    expect(cardsIn(g, 'p1', 'characters')).toContain(KOTORI2);
  });

  it('"you may": declining plays no Kotori and places nothing', () => {
    const g = hg();
    play(g, g.find('p1', 'hand', HOTORI));
    expect(offered(g, 'p1')).toBe(true);
    no(g);
    expect(cardsIn(g, 'p1', 'hand')).toEqual([KOTORI]);
    expect(cardsIn(g, 'p1', 'characters')).toEqual([HOTORI]);
    expect(g.life('p2')).toBe(2);
    expect(sortedIn(g, 'p2', 'characters')).toEqual([C.c3, C.c4].sort());
  });

  it('with no [Kotori] in hand the cost cannot be paid: nothing happens', () => {
    const g = hg({ hand: [HOTORI, HOLLY] });
    play(g, g.find('p1', 'hand', HOTORI));
    // the engine may ask "do this?" anyway; whatever is asked, nothing can be paid, so nothing happens
    for (let i = 0; i < 4 && kind(g) !== 'main'; i++) {
      skipUnusable(g, 'p1');
      if (kind(g) === 'optional') yes(g);
      else if (kind(g) === 'choose') act(g, { type: 'done' });
    }
    expect(kind(g)).toBe('main');
    expect(cardsIn(g, 'p1', 'characters')).toEqual([HOTORI]);
    expect(g.life('p2')).toBe(2);
    expect(sortedIn(g, 'p2', 'characters')).toEqual([C.c3, C.c4].sort());
  });

  it('an opponent with no Life cards gets exactly 1 Life card from it', () => {
    const g = hg({}, { life: [] });
    payKotori(g);
    pickTarget(g, C.c3);
    pickOpt(g, 'top');
    expect(g.life('p2')).toBe(1);
    expect(g.zone('p2', 'life')[0]!.faceUp).toBe(true);
  });
});
