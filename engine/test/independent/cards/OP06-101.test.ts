/**
 * OP06-101 O-Nami (Yellow Character, cost 2, 3000, Counter +1000, {Straw Hat Crew}).
 * Text: "[On Play] Up to 1 of your Leader or Character cards gains [Banish] during this turn.
 * (When this card deals damage, the target card is trashed without activating its Trigger.)
 * [Trigger] K.O. up to 1 of your opponent's Characters with a cost of 5 or less."
 */
import { describe, expect, it } from 'vitest';
import { act, attack, endTurn } from '../helpers.ts';
import {
  C,
  mine,
  theirs,
  zone,
  n,
  drive,
  hitAndTrigger,
  kind,
  offeredIds,
  blockStep,
  counterStep,
  choose,
} from './helpers-op06-ind-g4.ts';

const NAMI = 'OP06-101';
// Speed OP01-104 has "[Trigger] Play this card.": a Life card that WOULD offer a Trigger.
const OPP_LIFE = [C.speed, C.c1, C.c2, C.c3];

function play(extra: Parameters<typeof mine>[0] = {}) {
  const g = mine({ hand: [NAMI], ...extra }, { life: OPP_LIFE });
  act(g, { type: 'playCard', card: g.find('p1', 'hand', NAMI) });
  return g;
}

describe('OP06-101 O-Nami: [On Play] [Banish] to a Leader or Character; [Trigger] K.O. a cost-5-or-less Character', () => {
  it('Leader with [Banish]: the hit Life card is trashed without a [Trigger] decision', () => {
    const g = play();
    drive(g, 'p1', { picks: [[g.leader('p1')]] });
    attack(g, g.leader('p1'), g.leader('p2'));
    blockStep(g);
    counterStep(g);
    expect(kind(g)).not.toBe('trigger');
    expect(zone(g, 'p2', 'trash')).toEqual([C.speed]);
    expect(g.life('p2')).toBe(3);
    expect(zone(g, 'p2', 'characters')).toEqual([]); // Speed's Trigger did not play it
  });

  it('without the [Banish] the same hit offers the [Trigger] (control)', () => {
    const g = play();
    drive(g, 'p1', { picks: [[]] });
    attack(g, g.leader('p1'), g.leader('p2'));
    blockStep(g);
    counterStep(g);
    expect(kind(g)).toBe('trigger');
  });

  it('a Character can receive it: the Character attacks and banishes', () => {
    const g = play({ characters: [C.c3] });
    drive(g, 'p1', { picks: [[g.find('p1', 'characters', C.c3)]] });
    attack(g, g.find('p1', 'characters', C.c3), g.leader('p2'));
    blockStep(g);
    counterStep(g);
    expect(kind(g)).not.toBe('trigger');
    expect(zone(g, 'p2', 'trash')).toEqual([C.speed]);
  });

  it("only our Leader and Characters can be chosen, including O-Nami herself, never the opponent's", () => {
    const g = mine({ hand: [NAMI], characters: [C.c3] }, { characters: [C.c4] });
    act(g, { type: 'playCard', card: g.find('p1', 'hand', NAMI) });
    const offered = g
      .legal()
      .flatMap((a) => (a.type === 'pick' && typeof a.choice === 'string' ? [a.choice] : []));
    expect(offered.sort()).toEqual(
      [g.leader('p1'), g.find('p1', 'characters', C.c3), g.find('p1', 'characters', NAMI)].sort(),
    );
  });

  it('"up to 1": it can be given to nobody', () => {
    const g = play();
    drive(g, 'p1', { picks: [[]] });
    expect(kind(g)).toBe('main');
  });

  it('only 1 card gets it: the Leader has [Banish], a Character does not', () => {
    const g = play({ characters: [C.c3] });
    drive(g, 'p1', { picks: [[g.leader('p1')]] });
    expect(g.card(g.leader('p1')).keywords).toContain('Banish');
    expect(g.card(g.find('p1', 'characters', C.c3)).keywords).not.toContain('Banish');
  });

  it('"during this turn": the [Banish] is gone on the next turn', () => {
    const g = play();
    drive(g, 'p1', { picks: [[g.leader('p1')]] });
    expect(g.card(g.leader('p1')).keywords).toContain('Banish');
    endTurn(g);
    endTurn(g);
    expect(g.card(g.leader('p1')).keywords).not.toContain('Banish');
  });

  it('[Trigger]: K.O. an opposing Character with cost 5 or less (cost 6 is not offered)', () => {
    const g = theirs({ life: [NAMI, C.c1, C.c2, C.c3] }, { characters: [C.c5, C.c6, C.c1] });
    hitAndTrigger(g, g.leader('p2'), g.leader('p1'), true);
    expect(offeredIds(g)).toEqual([C.c1, C.c5].sort());
    choose(g, [g.find('p2', 'characters', C.c5)]);
    expect(zone(g, 'p2', 'characters').sort()).toEqual([C.c1, C.c6].sort());
  });

  it('[Trigger] "up to 1": may K.O. nobody; declining the Trigger keeps the card in hand', () => {
    const g = theirs({ life: [NAMI, C.c1, C.c2, C.c3] }, { characters: [C.c5] });
    hitAndTrigger(g, g.leader('p2'), g.leader('p1'), false);
    expect(zone(g, 'p2', 'characters')).toEqual([C.c5]);
    expect(zone(g, 'p1', 'hand')).toEqual([NAMI]);
  });
});
void n;
void attack;
