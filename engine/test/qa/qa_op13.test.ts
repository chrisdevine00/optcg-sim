/** Official Q&A (OP-13) rulings that are not already asserted by the card's own test. */
import { describe, expect, it } from 'vitest';
import { applyOp, withAbilities, type Ability } from '../../src/testing.ts';
import {
  accept,
  BLUE,
  dec,
  endCounter,
  expectDecision,
  game,
  hand,
  none,
  passBlock,
  pick,
  play,
  PLAIN_BLUE,
  PLAIN_PURPLE,
  V,
} from '../cards/helpers.ts';
import { mk as mk13, RA } from '../cards/helpers-op13g1.ts';
import { canPick, koBy, mk as mk13b, settle, V as V2 } from '../cards/helpers-op13g2.ts';
import { plantOpponentEffect } from '../cards/helpers-rgl-penel.ts';
import { boost } from '../cards/helpers-op15g1.ts';
import { plantRun } from '../cards/helpers-w5c1.ts';
import { idsOf, mine } from '../cards/helpers-op13g3.ts';
import { acceptUse } from '../cards/helpers-w57.ts';
import { mine as mine4, TRIG2 } from '../cards/helpers-op13g4.ts';
import { activate } from '../cards/helpers-w3s.ts';

const koCount = (g: { eventsOfType: (t: string) => unknown[] }): number =>
  g.eventsOfType('KO').length;

describe('OP13-002 Portgas.D.Ace', () => {
  // Q2 and Q3 ask the same thing: the [Trigger] is resolved before this Leader's draw.
  it('Q2/Q3: a [Trigger] resolves first, then the Leader\'s "when you take damage" draw; no order is offered', () => {
    const g = game(
      {
        leader: { card: 'OP13-002', don: 1 },
        life: ['OP13-109', V.c2, V.c2],
        costArea: { active: 3, rested: 0 },
      },
      { leader: PLAIN_BLUE, characters: [V.c7] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c7), target: g.leader('p1') });
    if (dec(g)?.kind === 'optional') g.act({ type: 'optional', accept: false });
    passBlock(g);
    endCounter(g);
    expectDecision(g, 'trigger', 'p1');
    g.act({ type: 'trigger', activate: true });
    // The [Trigger] ("draw 2, trash 1") is mid-resolution; the Leader's draw has not happened yet.
    expectDecision(g, 'choose', 'p1');
    expect(hand(g, 'p1')).toHaveLength(2);
    pick(g, [g.zone('p1', 'hand')[0]!.instance]);
    expect(dec(g)?.kind).not.toBe('order');
    // Now the Leader's draw: 2 - 1 + 1.
    expect(hand(g, 'p1')).toHaveLength(2);
  });
});

describe('OP13-008 Emporio.Ivankov', () => {
  it('Q5: trashing Ivankov instead of a K.O. is not a K.O. (no K.O. happens)', () => {
    const g = mk13({ characters: ['OP13-008', RA.c5] }, {}, { turn: 4, activePlayer: 'p2' });
    plantOpponentEffect(g, { ko: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } } });
    pick(g, [g.find('p1', 'characters', 'OP13-008')]);
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expect(idsOf(g, 'p1', 'trash')).toEqual(['OP13-008']);
    expect(koCount(g)).toBe(0);
  });
});

describe('OP13-017 Monkey.D.Dragon', () => {
  it('Q7: at 2000 power or less Dragon can still take the -2000 instead (power goes to 0 or below)', () => {
    const g = mk13({ characters: ['OP13-017', RA.c5] }, {}, { turn: 4, activePlayer: 'p2' });
    const dragon = g.find('p1', 'characters', 'OP13-017');
    boost(g, dragon, -5000, 4); // 7000 -> 2000
    expect(g.power(dragon)).toBe(2000);
    plantOpponentEffect(g, { ko: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } } });
    pick(g, [g.find('p1', 'characters', RA.c5)]);
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expect(g.zone('p1', 'characters').map((c) => c.card)).toContain(RA.c5);
    expect(g.power(dragon)).toBe(0);
  });
});

describe('OP13-028 Shanks', () => {
  // The script bars every play from the hand (`cannotPlay ... from: 'hand'`), so an effect that
  // plays a Character from the hand is stopped too (the pick is offered with max 0). The ruling
  // bars only plays by paying the normal cost.
  it.fails(
    'Q9: after the [On Play], an effect that plays a Character from your hand still works',
    () => {
      const g = mk13({ hand: ['OP13-028', V.c1], characters: [V.c2] });
      play(g, 'OP13-028');
      expect(g.isLegal({ type: 'playCard', card: g.find('p1', 'hand', V.c1), player: 'p1' })).toBe(
        false,
      );
      plantRun(g, 'p1', V.c2, [
        {
          do: {
            play: {
              what: {
                from: 'hand',
                owner: 'you',
                filter: { category: ['Character'] },
                pick: { upTo: 1 },
              },
            },
          },
        },
      ]);
      pick(g, [g.find('p1', 'hand', V.c1)]);
      expect(g.zone('p1', 'characters').map((c) => c.card)).toContain(V.c1);
    },
  );
});

describe('OP13-032 Nico Robin', () => {
  const lockedGame = () => {
    const g = mk13b({ hand: ['OP13-032'] }, { characters: [V2.c1, V2.c2] });
    play(g, 'OP13-032');
    pick(g, [g.find('p2', 'characters', V2.c1)]);
    return g;
  };

  it('Q12: a Character that cannot be rested cannot use an effect whose cost is resting it', () => {
    const g = lockedGame();
    g.act({ type: 'endTurn' });
    const planted = {
      id: 'r',
      kind: 'activate',
      when: 'activateMain',
      cost: [{ restSelf: true }],
      effect: [{ do: { draw: 1 } }],
    } as unknown as Ability;
    g.state = withAbilities(g.state, V2.c1, [planted]);
    g.state = withAbilities(g.state, V2.c2, [planted]);
    const offered = (card: string): boolean =>
      g.legal().some((a) => a.type === 'activate' && a.card === g.find('p2', 'characters', card));
    expect(offered(V2.c2)).toBe(true); // control
    expect(offered(V2.c1)).toBe(false);
  });

  it('Q13: a Character that cannot be rested cannot activate [Blocker]', () => {
    const g = game(
      { leader: PLAIN_PURPLE, characters: ['OP04-077', V.c1] },
      { leader: PLAIN_BLUE, characters: [V.c4] },
      { turn: 4, activePlayer: 'p2' },
    );
    const target = g.find('p1', 'characters', 'OP04-077');
    g.state = applyOp(g.state, {
      op: 'modifier',
      mod: {
        kind: 'cannotBeRested',
        target,
        duration: { kind: 'thisTurn', turn: 4 },
        controller: 'p2',
      },
    }).state;
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c4), target: g.leader('p1') });
    expectDecision(g, 'block', 'p1');
    expect(g.legal().some((a) => a.type === 'block' && a.blocker === target)).toBe(false);
  });
});

describe('OP13-033 Franky', () => {
  it('Q15: "your opponent\'s card" includes a Stage on their field', () => {
    const g = mk13b({ characters: ['OP13-033'] }, { characters: [V2.c1], stage: 'EB02-041' });
    koBy(g, 'p1', 'OP13-033', 'p2');
    expect(canPick(g, g.find('p2', 'stage', 'EB02-041'))).toBe(true);
    expect(canPick(g, g.leader('p2'))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V2.c1))).toBe(true);
  });
});

describe('OP13-042 Edward.Newgate', () => {
  it('Q17: the DON!! can go to the Leader and one Character only, never to two Characters', () => {
    const g = mk13b({
      hand: ['OP13-042', V.c1, V.c3],
      characters: [V2.c2, V2.c3],
      costArea: { active: 10, rested: 0 },
    });
    play(g, 'OP13-042');
    pick(g, [g.find('p1', 'hand', V.c1)]);
    pick(g, [g.find('p1', 'characters', V2.c2)]);
    settle(g);
    expect(g.card(g.leader('p1')).don).toBe(2);
    expect(g.card(g.find('p1', 'characters', V2.c2)).don).toBe(2);
    expect(g.card(g.find('p1', 'characters', V2.c3)).don).toBe(0);
    expect(g.card(g.find('p1', 'characters', 'OP13-042')).don).toBe(0);
  });
});

describe('OP13-047 Fossa', () => {
  it('Q18: trashing Fossa instead of a K.O. is not a K.O. (no K.O. happens)', () => {
    const g = mk13b(
      { characters: ['OP13-047'] },
      { leader: PLAIN_BLUE },
      { turn: 4, activePlayer: 'p2' },
    );
    plantOpponentEffect(g, { ko: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } } });
    pick(g, [g.find('p1', 'characters', 'OP13-047')]);
    accept(g);
    expect(idsOf(g, 'p1', 'trash')).toEqual(['OP13-047']);
    expect(koCount(g)).toBe(0);
  });
});

describe('OP13-053 Marshall.D.Teach', () => {
  it('Q20: Teach may trash himself as the cost and still draw; his battle then ends', () => {
    const g = mk13b({ characters: ['OP13-053', V2.c2], hand: [V.c1] });
    g.act({
      type: 'attack',
      attacker: g.find('p1', 'characters', 'OP13-053'),
      target: g.leader('p2'),
    });
    accept(g); // Teach is the only candidate: no choice is asked
    expect(idsOf(g, 'p1', 'trash')).toEqual(['OP13-053']);
    expect(hand(g, 'p1')).toHaveLength(2); // drew 1
    // No block or counter step follows: the battle is over and p1 is back at the Main Phase.
    expectDecision(g, 'main', 'p1');
    expect(g.life('p2')).toBe(3);
  });
});

describe('OP13-060 Amatsuki Toki', () => {
  it('Q22: trashing Toki instead of a K.O. is not a K.O. (no K.O. happens)', () => {
    const g = mine({ characters: ['OP13-060'] }, {}, 6);
    g.act({ type: 'endTurn' });
    plantOpponentEffect(g, { ko: { from: 'characters', owner: 'opponent', pick: { upTo: 1 } } });
    pick(g, [g.find('p1', 'characters', 'OP13-060')]);
    accept(g);
    expect(idsOf(g, 'p1', 'trash')).toEqual(['OP13-060']);
    expect(koCount(g)).toBe(0);
  });
});

describe('OP13-064 Gol.D.Roger', () => {
  it('Q23: Characters the opponent plays after the [On Play] resolves are not given -2000', () => {
    const g = game(
      { leader: PLAIN_PURPLE, hand: ['OP13-064'], costArea: { active: 10, rested: 0 } },
      { leader: PLAIN_BLUE, characters: [V.c5], hand: [V.c4], costArea: { active: 10, rested: 0 } },
    );
    play(g, 'OP13-064');
    accept(g);
    expect(g.power(g.find('p2', 'characters', V.c5))).toBe(5000);
    g.act({ type: 'endTurn' });
    g.act({ type: 'playCard', card: g.find('p2', 'hand', V.c4) });
    expect(g.power(g.find('p2', 'characters', V.c5))).toBe(5000); // still lowered
    expect(g.power(g.find('p2', 'characters', V.c4))).toBe(6000); // the new one is not
  });
});

describe('OP13-077 Go All the Way to the Top!!', () => {
  it('Q24: a Character with 5000 base power cannot be K.O.d even when its current power is 3000', () => {
    const g = mine(
      { leader: { card: PLAIN_PURPLE, don: 1 }, hand: ['OP13-077'] },
      { characters: [V.c3, V.c1] },
      6,
    );
    boost(g, g.find('p2', 'characters', V.c3), -2000, 3);
    expect(g.power(g.find('p2', 'characters', V.c3))).toBe(3000);
    play(g, 'OP13-077');
    accept(g);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(false);
    expect(canPick(g, g.find('p2', 'characters', V.c1))).toBe(true); // control: 3000 base
  });
});

describe('OP13-100 Jewelry Bonney', () => {
  it('Q33: the Character with a [Trigger] that was just played can itself receive the DON!!', () => {
    const g = mine4({ leader: 'OP13-100', hand: [TRIG2] }, {}, 6, 2);
    play(g, TRIG2);
    acceptUse(g, 'OP13-100');
    const d = dec(g)!;
    g.act({ type: 'pick', choice: { option: d.options![0]!.id } });
    expect(canPick(g, g.find('p1', 'characters', TRIG2))).toBe(true);
    pick(g, [g.find('p1', 'characters', TRIG2)]);
    expect(g.card(g.find('p1', 'characters', TRIG2)).don).toBe(2);
  });
});

describe('OP13-119 Portgas.D.Ace', () => {
  it('Q43: the opponent playing a Character through this effect does not trigger their own [Koala] Leader', () => {
    const g = game(
      {
        leader: PLAIN_PURPLE,
        hand: ['OP13-119'],
        costArea: { active: 6, rested: 1 },
        life: [BLUE, BLUE, BLUE],
      },
      {
        leader: 'OP12-081',
        characters: [V.c4],
        hand: [V.c3],
        life: [V.c1, V.c1, V.c1],
      },
    );
    g.act({ type: 'playCard', card: g.find('p1', 'hand', 'OP13-119') });
    none(g); // no DON!! to give
    pick(g, [g.find('p2', 'characters', V.c4)]);
    // p2 (the [Koala] player) plays V.c3 through Ace's effect.
    expectDecision(g, 'choose', 'p2');
    pick(g, [g.find('p2', 'hand', V.c3)]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c3]);
    // [Koala] only watches its opponent's plays: no question is asked and no Life card moves.
    expectDecision(g, 'main', 'p1');
    expect(g.life('p1')).toBe(3);
    expect(g.life('p2')).toBe(3);
  });
});

describe('OP13-120 Sabo', () => {
  it('Q44: a Character of cost 9 or more goes above 10 with +2 cost', () => {
    const g = mine4({ leader: PLAIN_PURPLE, characters: ['OP13-120', 'OP01-120'] }, {}, 2, 2);
    activate(g, g.find('p1', 'characters', 'OP13-120'), 'activate');
    pick(g, [g.find('p1', 'characters', 'OP01-120')]);
    expect(g.card(g.find('p1', 'characters', 'OP01-120')).cost).toBe(11);
  });
});
