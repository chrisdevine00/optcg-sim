/** OP08-075 Candy Maiden. */
import { describe, expect, it } from 'vitest';
import {
  accept,
  BLUE,
  dec,
  decline,
  don,
  none,
  option,
  payDon,
  pick,
  play,
  trash,
  V,
} from './helpers.ts';
import { canPick } from './helpers-w3s.ts';
import { damageWith } from './triggers.ts';
import { mk, PLAIN_PURPLE } from './helpers-op08g3.ts';

const ID = 'OP08-075';
const UP = { card: BLUE, faceUp: true };
const start = () =>
  mk(
    { hand: [ID], life: [UP, BLUE, UP], costArea: { active: 4, rested: 0 } },
    { characters: [V.c2, V.c3, { card: V.c1, rested: true }] },
  );
const lifeUp = (g: ReturnType<typeof start>) => g.zone('p1', 'life').map((c) => c.faceUp);

describe('OP08-075 Candy Maiden', () => {
  it('[Main] DON!! −1: rests up to 1 opponent Character with a cost of 2 or less, then turns all your Life face-down', () => {
    const g = start();
    play(g, ID);
    accept(g);
    payDon(g);
    expect(canPick(g, g.find('p2', 'characters', V.c2))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c2)]);
    expect(g.card(g.find('p2', 'characters', V.c2)).rested).toBe(true);
    expect(lifeUp(g)).toEqual([false, false, false]);
    expect(don(g, 'p1').deck).toBe(7);
    expect(trash(g, 'p1')).toEqual([ID]);
  });

  it('"up to 1": may rest nothing; the Life cards are still turned face-down', () => {
    const g = start();
    play(g, ID);
    accept(g);
    payDon(g);
    none(g);
    expect(g.card(g.find('p2', 'characters', V.c2)).rested).toBe(false);
    expect(lifeUp(g)).toEqual([false, false, false]);
  });

  it('with no qualifying target the Life cards are still turned face-down', () => {
    const g = mk(
      { hand: [ID], life: [UP, BLUE, UP], costArea: { active: 4, rested: 0 } },
      { characters: [V.c4] },
    );
    play(g, ID);
    accept(g);
    payDon(g);
    expect(lifeUp(g)).toEqual([false, false, false]);
    expect(dec(g)?.kind).toBe('main');
  });

  it('declining the DON!! −1 does nothing: no rest, the Life cards stay as they are (the Event is spent)', () => {
    const g = start();
    play(g, ID);
    decline(g);
    expect(g.card(g.find('p2', 'characters', V.c2)).rested).toBe(false);
    expect(lifeUp(g)).toEqual([true, false, true]);
    expect(don(g, 'p1').deck).toBe(6);
    expect(trash(g, 'p1')).toEqual([ID]);
  });

  it('needs a DON!! to return: with none on the field the Event cannot be activated', () => {
    const g = mk({ hand: [ID], costArea: { active: 0, rested: 0 }, donDeck: 10 });
    expect(g.isLegal({ type: 'playCard', card: g.find('p1', 'hand', ID), player: 'p1' })).toBe(
      false,
    );
  });

  it('[Trigger] add up to 1 DON!! from your DON!! deck and set it as active', () => {
    const g = damageWith(ID, { leader: PLAIN_PURPLE, costArea: { active: 1, rested: 1 } });
    g.act({ type: 'trigger', activate: true });
    option(g, '1');
    expect(don(g, 'p1')).toMatchObject({ active: 2, rested: 1, deck: 7 });
  });
});
