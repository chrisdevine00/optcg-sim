/**
 * P-005 Kaido (Purple Character, cost 7, 8000, no Counter, <Strike>, {Animal Kingdom Pirates}/{The Four Emperors}).
 * "[Activate: Main] DON!! -2: This Character gains [Banish] during this turn."
 * Official Q&A: it may be activated several times in a turn; the extra [Banish] changes nothing.
 */
import { queries } from '@optcg/engine';
import { describe, expect, it } from 'vitest';
import {
  abilities,
  activate,
  act,
  attack,
  count,
  finish,
  hasKeyword,
  kind,
  LD,
  mine,
  payDon,
  trash,
  V,
} from './helpers-st0109-ind-g6.ts';

const K = 'P-005';
const TRIG = V.speed; // OP01-104 Speed: "[Trigger] Play this card."

const game = (p1: object = {}, p2: object = {}) =>
  mine(
    { leader: LD.luffy, characters: [K], ...p1 },
    { leader: LD.luffy, life: [TRIG, V.c1, V.c2], ...p2 },
  );
const kaido = (g: ReturnType<typeof game>) => g.find('p1', 'characters', K);
const donDeck = (g: ReturnType<typeof game>) => queries.don(g.state, 'p1').deck;

describe('P-005 Kaido', () => {
  it('has no [Banish] until the ability is used', () => {
    const g = game();
    expect(hasKeyword(g, kaido(g), 'Banish')).toBe(false);
    expect(abilities(g, kaido(g))).toHaveLength(1);
  });

  it('DON!! -2: two DON!! return to the DON!! deck and it gains [Banish]', () => {
    const g = game();
    const before = donDeck(g);
    activate(g, kaido(g));
    payDon(g, 2);
    expect(donDeck(g)).toBe(before + 2);
    expect(hasKeyword(g, kaido(g), 'Banish')).toBe(true);
  });

  it('with [Banish] the damaged Life card is trashed and its [Trigger] does not activate', () => {
    const g = game();
    activate(g, kaido(g));
    payDon(g, 2);
    attack(g, kaido(g), g.leader('p2'));
    finish(g);
    expect(trash(g, 'p2')).toEqual([TRIG]);
    expect(count(g, 'p2', 'life')).toBe(2);
    expect(g.zone('p2', 'hand')).toHaveLength(0);
  });

  it('without the ability the same hit adds the Life card to the hand (and its [Trigger] is offered)', () => {
    const g = game();
    attack(g, kaido(g), g.leader('p2'));
    for (let i = 0; i < 3 && kind(g) !== 'trigger'; i++) {
      if (kind(g) === 'block') act(g, { type: 'block', blocker: null });
      else if (kind(g) === 'counter') act(g, { type: 'endCounter' });
    }
    expect(kind(g)).toBe('trigger');
  });

  it('Q&A: it can be used again in the same turn (not once per turn)', () => {
    const g = game();
    activate(g, kaido(g));
    payDon(g, 2);
    expect(abilities(g, kaido(g))).toHaveLength(1);
    activate(g, kaido(g));
    payDon(g, 2);
    expect(donDeck(g)).toBe(4);
    expect(hasKeyword(g, kaido(g), 'Banish')).toBe(true);
  });

  it('it cannot be activated without 2 DON!! on the field', () => {
    const g = game({ costArea: { active: 1, rested: 0 } });
    expect(abilities(g, kaido(g))).toHaveLength(0);
  });

  it('the [Banish] lasts only this turn', () => {
    const g = game();
    activate(g, kaido(g));
    payDon(g, 2);
    act(g, { type: 'endTurn' });
    act(g, { type: 'endTurn' });
    expect(hasKeyword(g, kaido(g), 'Banish')).toBe(false);
  });

  it('DON!! may be paid from rested DON!! as well', () => {
    const g = game({ costArea: { active: 0, rested: 10 } });
    expect(abilities(g, kaido(g))).toHaveLength(1);
  });
});
