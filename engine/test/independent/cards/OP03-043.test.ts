/**
 * OP03-043 Gaimon (Blue Character, cost 2, 0 power, Counter +1000, {East Blue}).
 * "When you deal damage to your opponent's Life, you may trash 3 cards from the top of your deck.
 * If you do, trash this Character."
 * Q&A: it also works when another Character or the Leader of mine deals the damage; it does not
 * work when the opponent's Life moves by another card's effect; with [Double Attack] (2 damage) it
 * can be activated once only; it resolves before the [Trigger] of the Life card taken.
 * Scenery: OP03-025 Krieg ([DON!! x1] gains [Double Attack]); OP03-120 (Event: if the opponent has 4+
 * Life, trash 1 from the top of their Life).
 */
import { describe, expect, it } from 'vitest';
import type { TestGame } from '../../fixtures/index.ts';
import {
  act,
  answerOptional,
  answerTrigger,
  charIds,
  deckIds,
  deckOfN,
  defendNothing,
  finish,
  kind,
  playFromHand,
  pos,
  SCN,
  times,
  trashIds,
} from './helpers-op03-ind-g6.ts';

const X = 'OP03-043';
const KRIEG = SCN.krieg;
const LUFFY = 'ST01-001';

interface Opts {
  chars?: (string | { card: string; don?: number })[];
  life?: string[];
  deck?: string[];
  p2chars?: (string | { card: string; rested: boolean })[];
  hand?: string[];
  don?: number;
}
function game(o: Opts = {}): TestGame {
  return pos(
    {
      leader: LUFFY,
      characters: o.chars ?? [X],
      deck: o.deck ?? deckOfN(12),
      hand: o.hand,
      costArea: { active: 10 - (o.don ?? 0), rested: 0 },
    },
    { life: o.life ?? times(3, SCN.c1), characters: o.p2chars, deck: deckOfN(10) },
  );
}
const leaderHit = (g: TestGame) => {
  act(g, { type: 'attack', attacker: g.leader('p1'), target: g.leader('p2') });
  defendNothing(g);
};

describe('OP03-043 Gaimon: when you deal damage to the opponent’s Life, may trash 3 from the deck; if so, trash itself', () => {
  it('my Leader dealing damage offers it; yes trashes 3 deck cards and Gaimon itself', () => {
    const g = game();
    leaderHit(g);
    expect(kind(g)).toBe('optional');
    answerOptional(g, true);
    finish(g);
    expect(trashIds(g)).toHaveLength(4);
    expect(trashIds(g)).toContain(X);
    expect(deckIds(g)).toHaveLength(9);
    expect(charIds(g)).toEqual([]);
    expect(g.life('p2')).toBe(2);
  });

  it('"you may": declining trashes nothing and Gaimon stays on the field', () => {
    const g = game();
    leaderHit(g);
    answerOptional(g, false);
    finish(g);
    expect(trashIds(g)).toEqual([]);
    expect(deckIds(g)).toHaveLength(12);
    expect(charIds(g)).toEqual([X]);
  });

  it('the 3 trashed are the top 3 of the deck', () => {
    const g = game({ deck: [SCN.c3, SCN.c4, SCN.c5, ...deckOfN(9)] });
    leaderHit(g);
    answerOptional(g, true);
    finish(g);
    expect(trashIds(g).sort()).toEqual([X, SCN.c3, SCN.c4, SCN.c5].sort());
    expect(deckIds(g)).toEqual(deckOfN(9));
  });

  it('Q&A: another Character of mine dealing the damage also activates it', () => {
    const g = game({ chars: [X, SCN.c4] });
    act(g, {
      type: 'attack',
      attacker: g.find('p1', 'characters', SCN.c4),
      target: g.leader('p2'),
    });
    defendNothing(g);
    expect(kind(g)).toBe('optional');
    answerOptional(g, true);
    finish(g);
    expect(trashIds(g)).toContain(X);
    expect(trashIds(g)).toHaveLength(4);
    expect(charIds(g)).toEqual([SCN.c4]);
  });

  it('Q&A: with [Double Attack] (2 damage) it can be activated once only', () => {
    const g = game({ chars: [X, { card: KRIEG, don: 1 }], don: 1, life: times(4, SCN.c1) });
    act(g, {
      type: 'attack',
      attacker: g.find('p1', 'characters', KRIEG),
      target: g.leader('p2'),
    });
    defendNothing(g);
    let prompts = 0;
    for (let i = 0; i < 10; i++) {
      if (kind(g) === 'optional') {
        answerOptional(g, true);
        prompts++;
      } else if (kind(g) === 'trigger') act(g, { type: 'trigger', activate: false });
      else break;
    }
    expect(g.life('p2')).toBe(2); // two damage were dealt
    expect(prompts).toBe(1);
    expect(trashIds(g)).toHaveLength(4); // 3 cards and Gaimon, not 6 and 2
    expect(deckIds(g)).toHaveLength(9);
  });

  it('a blocked attack deals no damage to Life, so it does not fire', () => {
    const g = game({ p2chars: [SCN.blocker] });
    act(g, { type: 'attack', attacker: g.leader('p1'), target: g.leader('p2') });
    act(g, { type: 'block', blocker: g.find('p2', 'characters', SCN.blocker) });
    finish(g);
    expect(g.life('p2')).toBe(3);
    expect(trashIds(g)).toEqual([]);
    expect(charIds(g)).toEqual([X]);
  });

  it('an attack on a Character deals no damage to Life, so it does not fire', () => {
    const g = game({ p2chars: [{ card: SCN.c1, rested: true }] });
    act(g, {
      type: 'attack',
      attacker: g.leader('p1'),
      target: g.find('p2', 'characters', SCN.c1),
    });
    defendNothing(g);
    finish(g);
    expect(trashIds(g)).toEqual([]);
    expect(charIds(g)).toEqual([X]);
  });

  it('Q&A: Life moved by another card’s effect (OP03-120 trashes the top Life) does not activate it', () => {
    const g = game({ hand: ['OP03-120'], life: times(4, SCN.c1), don: 0 });
    playFromHand(g, 'OP03-120');
    expect(kind(g)).toBe('optional'); // the Event's own "trash the top Life card?"
    answerOptional(g, true);
    expect(g.life('p2')).toBe(3); // the Event did trash a Life card
    expect(kind(g)).toBe('main'); // and Gaimon asked nothing
    expect(charIds(g)).toEqual([X]);
    expect(deckIds(g)).toHaveLength(12);
  });

  it('Q&A: it resolves before the [Trigger] of the Life card taken; the Trigger then still works', () => {
    const g = game({ life: [SCN.speed, SCN.c1, SCN.c1] });
    leaderHit(g);
    expect(kind(g)).toBe('optional');
    answerOptional(g, true);
    expect(trashIds(g)).toContain(X);
    expect(kind(g)).toBe('trigger');
    answerTrigger(g, true);
    finish(g);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toContain(SCN.speed);
  });

  it('it is about damage I deal: when the opponent damages my Life, my Gaimon does not fire', () => {
    const g = pos(
      { leader: LUFFY, characters: [X], deck: deckOfN(12), life: times(3, SCN.c1) },
      { characters: [SCN.c4], deck: deckOfN(10) },
      'p2',
    );
    act(g, {
      type: 'attack',
      attacker: g.find('p2', 'characters', SCN.c4),
      target: g.leader('p1'),
    });
    finish(g);
    expect(g.life('p1')).toBe(2);
    expect(trashIds(g)).toEqual([]);
    expect(charIds(g)).toEqual([X]);
  });

  it('two Gaimons: each is its own effect, so each may be used on the same damage', () => {
    const g = game({ chars: [X, X] });
    leaderHit(g);
    let prompts = 0;
    for (let i = 0; i < 12; i++) {
      if (kind(g) === 'optional') {
        answerOptional(g, true);
        prompts++;
      } else if (kind(g) === 'trigger') act(g, { type: 'trigger', activate: false });
      else if (kind(g) === 'order') g.act(g.legal().find((a) => a.type === 'order')!);
      else break;
    }
    expect(prompts).toBe(2);
    expect(charIds(g)).toEqual([]);
    expect(deckIds(g)).toHaveLength(6);
  });
});
