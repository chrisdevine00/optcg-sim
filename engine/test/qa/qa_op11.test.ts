/**
 * Q&A audit of OP-11 (docs/research/qa-audit/qa_op11.json): one test per ruling on a scripted card.
 * Rulings already asserted exactly by a card test are cited in the ledger instead of repeated here.
 */
import { describe, expect, it } from 'vitest';
import { applyOp, withAbilities, type Ability } from '../../src/testing.ts';
import type { TestGame } from '../fixtures/index.ts';
import {
  accept,
  dec,
  don,
  endCounter,
  expectDecision,
  game,
  none,
  passBlock,
  pick,
  play,
  PLAIN_BLUE,
  PLAIN_PURPLE,
  V,
} from '../cards/helpers.ts';
import {
  activate,
  canHit,
  canPick,
  ids,
  koByEffect,
  mk,
  NAVY,
  NAVY_LEADER,
  offeredAb,
  settle,
} from '../cards/helpers-op11g1.ts';
import { buff } from '../cards/helpers-op11g1.ts';
import { plantOpponentEffect } from '../cards/helpers-rgl-penel.ts';

const opp = { turn: 4, activePlayer: 'p2' } as const;
const cardsIn = (g: TestGame, p: 'p1' | 'p2', zone: Parameters<TestGame['zone']>[1]) =>
  g.zone(p, zone).map((c) => c.card);
const R = (card: string) => ({ card, rested: true });
const THIS_TURN = (card: string) => ({ card, playedThisTurn: true });

describe('OP11-001 Koby', () => {
  const sixInTrash = [V.c1, V.c2, V.c3, V.c4, V.c5, V.c6];

  it('Q1: two {Navy} Characters removed by one effect are both saved, for one payment of 3 trash cards', () => {
    const g = mk(
      { leader: 'OP11-001', characters: [NAVY.c5, NAVY.c2], trash: sixInTrash },
      {},
      opp,
    );
    plantOpponentEffect(g, { ko: { from: 'characters', owner: 'opponent' } });
    expectDecision(g, 'optional', 'p1');
    accept(g);
    while (dec(g)?.kind === 'choose') g.act(g.legal().find((a) => a.type === 'pick')!);
    settle(g);
    expect(ids(g, 'p1', 'characters').sort()).toEqual([NAVY.c2, NAVY.c5].sort());
    expect(g.zone('p1', 'trash')).toHaveLength(3); // 6 - 3, not 6 - 6
    expect(g.zone('p1', 'deck')).toHaveLength(13);
  });

  // ENGINE GAP: simultaneous K.O.s are processed one at a time. Character A (no replacement possible with 2
  // cards in the trash) goes to the trash first, which makes 3 cards, and the replacement is then offered for B.
  // Both are removed at the same moment, so Koby's effect should not be available for either.
  it.fails(
    'Q3: two Characters K.O.d together with 2 cards in the trash cannot use it for one of them',
    () => {
      const g = mk(
        { leader: 'OP11-001', characters: [NAVY.c5, NAVY.c2], trash: [V.c1, V.c2] },
        {},
        opp,
      );
      plantOpponentEffect(g, { ko: { from: 'characters', owner: 'opponent' } });
      expect(dec(g)?.kind).not.toBe('optional');
      settle(g);
      expect(ids(g, 'p1', 'characters')).toEqual([]);
      expect(g.zone('p1', 'trash')).toHaveLength(4);
    },
  );
});

describe('OP11-012 Franky', () => {
  const FRANKY = 'OP11-012';
  const RED_HAWK = 'OP01-026'; // [Counter] +4000 to a Leader/Character, then K.O. a Character with 4000 or less (unscripted)
  const withRedHawk = (g: TestGame): void => {
    g.state = withAbilities(g.state, RED_HAWK, [
      {
        id: 'counter',
        kind: 'activate',
        when: 'counter',
        effect: [
          {
            do: {
              power: {
                target: { from: ['leader', 'characters'], owner: 'you', pick: { upTo: 1 } },
                amount: 4000,
                duration: 'battle',
              },
            },
          },
          {
            do: {
              ko: {
                from: 'characters',
                owner: 'opponent',
                filter: { power: { lte: 4000 } },
                pick: { upTo: 1 },
              },
            },
          },
        ],
      } as unknown as Ability,
    ]);
  };
  /** p1 attacks with V.c1 beside Franky; p2 counters with Red Hawk, boosting its Leader and K.O.ing Franky. */
  const redHawkOnFranky = (): TestGame => {
    const g = game(
      { leader: 'ST01-001', characters: [FRANKY, V.c1] },
      { leader: PLAIN_BLUE, hand: [RED_HAWK], costArea: { active: 2, rested: 0 } },
    );
    withRedHawk(g);
    g.act({ type: 'attack', attacker: g.find('p1', 'characters', V.c1), target: g.leader('p2') });
    passBlock(g);
    g.act({ type: 'activate', card: g.find('p2', 'hand', RED_HAWK), ability: 'counter' });
    pick(g, [g.leader('p2')]);
    pick(g, [g.find('p1', 'characters', FRANKY)]);
    return g;
  };

  it("Q5: an Event's [Trigger] activated on your turn does not count as the opponent activating an Event", () => {
    const g = game(
      { leader: 'ST01-001', characters: [FRANKY, V.c7] },
      { leader: PLAIN_BLUE, life: ['OP09-115', V.c1] },
    );
    g.act({ type: 'attack', attacker: g.find('p1', 'characters', V.c7), target: g.leader('p2') });
    passBlock(g);
    endCounter(g);
    expectDecision(g, 'trigger', 'p2');
    g.act({ type: 'trigger', activate: true });
    expect(g.power(g.find('p1', 'characters', FRANKY))).toBe(4000);
    expect(g.power(g.find('p1', 'characters', V.c7))).toBe(9000);
  });

  it("Q6: the Event's effect resolves first, so Franky cannot be boosted in time to survive its K.O.", () => {
    const g = redHawkOnFranky();
    expect(cardsIn(g, 'p1', 'characters')).toEqual([V.c1]);
    expect(cardsIn(g, 'p1', 'trash')).toEqual([FRANKY]);
  });

  // ENGINE GAP: Franky's [Your Turn] trigger was queued when the Event was activated and still resolves after
  // the Event has K.O.'d him, so the other Characters get +2000. A queued trigger of a card that has left the
  // field before it resolves should be dropped. (Same cause as Q41 on Camie.)
  it.fails(
    "Q7: once the Event has K.O.'d Franky, its effect is not activated (the others get no +2000)",
    () => {
      const g = redHawkOnFranky();
      expect(g.power(g.find('p1', 'characters', V.c1))).toBe(3000);
    },
  );
});

describe('OP11-013 Prince Grus', () => {
  const GRUS = 'OP11-013';
  const BLK2 = 'OP04-077'; // [Blocker] only, 2000 power
  const canBlockWith = (g: TestGame, card: string): boolean =>
    g.legal().some((a) => a.type === 'block' && a.blocker === g.find('p2', 'characters', card));
  const attacked = (p2: object) => {
    const g = mk({ characters: [GRUS, V.c4] }, p2);
    g.act({ type: 'attack', attacker: g.find('p1', 'characters', GRUS), target: g.leader('p2') });
    return g;
  };

  it('Q8: a Character played after the effect was used is not affected and may block', () => {
    const EVENT = 'OP01-026'; // stand-in Counter Event that plays a Character from hand
    const g = mk(
      { characters: [GRUS, V.c4] },
      { hand: [EVENT, BLK2], costArea: { active: 2, rested: 0 } },
    );
    g.state = withAbilities(g.state, EVENT, [
      {
        id: 'counter',
        kind: 'activate',
        when: 'counter',
        effect: [
          {
            do: {
              play: {
                what: {
                  from: 'hand',
                  owner: 'you',
                  filter: { name: 'Ideo' },
                  pick: { exactly: 1 },
                },
              },
            },
          },
        ],
      } as unknown as Ability,
    ]);
    g.act({ type: 'attack', attacker: g.find('p1', 'characters', GRUS), target: g.leader('p2') });
    passBlock(g);
    g.act({ type: 'activate', card: g.find('p2', 'hand', EVENT), ability: 'counter' });
    while (dec(g)?.kind === 'choose') g.act(g.legal().find((a) => a.type === 'pick')!);
    endCounter(g);
    expect(cardsIn(g, 'p2', 'characters')).toEqual([BLK2]);
    expectDecision(g, 'main', 'p1');
    g.act({ type: 'attack', attacker: g.find('p1', 'characters', V.c4), target: g.leader('p2') });
    expectDecision(g, 'block', 'p2');
    expect(canBlockWith(g, BLK2)).toBe(true);
  });

  it('Q9: a Character that had 3000 or more when the effect was used, then drops to 2000, can still block', () => {
    const g = mk({ characters: [GRUS, V.c4] }, { characters: [BLK2] });
    buff(g, g.find('p2', 'characters', BLK2), 1000, 'p2'); // 3000
    g.act({ type: 'attack', attacker: g.find('p1', 'characters', GRUS), target: g.leader('p2') });
    expect(canBlockWith(g, BLK2)).toBe(true);
    buff(g, g.find('p2', 'characters', BLK2), -1000, 'p1'); // back to 2000 after the effect
    expect(g.power(g.find('p2', 'characters', BLK2))).toBe(2000);
    expect(canBlockWith(g, BLK2)).toBe(true);
  });

  it('Q10: a Character that had 2000 or less when the effect was used, then rises to 3000, still cannot block', () => {
    const g = attacked({ characters: [BLK2] });
    expect(canBlockWith(g, BLK2)).toBe(false);
    buff(g, g.find('p2', 'characters', BLK2), 1000, 'p2'); // 3000 after the effect
    expect(g.power(g.find('p2', 'characters', BLK2))).toBe(3000);
    expect(canBlockWith(g, BLK2)).toBe(false);
  });
});

describe('OP11-014 Borsalino', () => {
  it('Q11: a Character played this turn picked for "can also attack active Characters" still cannot attack', () => {
    const g = mk(
      { leader: NAVY_LEADER, characters: ['OP11-014', THIS_TURN(NAVY.c2)] },
      { characters: [V.c4] },
    );
    const played = g.find('p1', 'characters', NAVY.c2);
    activate(g, g.find('p1', 'characters', 'OP11-014'), 'attack-active');
    pick(g, [played]);
    expect(canHit(g, played, g.find('p2', 'characters', V.c4))).toBe(false);
    expect(canHit(g, played, g.leader('p2'))).toBe(false);
  });
});

describe('OP11-018 Honesty Impact', () => {
  it('Q12: the -4000 may go to one Character and the K.O. to a different one', () => {
    const g = mk({ leader: NAVY_LEADER, hand: ['OP11-018'] }, { characters: [V.c4, V.c3] });
    play(g, 'OP11-018');
    pick(g, [g.find('p2', 'characters', V.c4)]); // -4000: 6000 -> 2000
    pick(g, [g.find('p2', 'characters', V.c3)]); // K.O. one with 6000 or less: a different one
    expect(cardsIn(g, 'p2', 'characters')).toEqual([V.c4]);
    expect(g.power(g.find('p2', 'characters', V.c4))).toBe(2000);
    expect(cardsIn(g, 'p2', 'trash')).toEqual([V.c3]);
  });
});

describe('OP11-022 Shirahoshi', () => {
  it('Q13: not activatable when the top Life card is already face-up', () => {
    const g = mk(
      {
        leader: 'OP11-022',
        hand: ['OP11-033'],
        life: [{ card: V.c1, faceUp: true } as never, V.c2, V.c3],
        costArea: { active: 6, rested: 0 },
      },
      {},
    );
    expect(g.zone('p1', 'life')[0]!.faceUp).toBe(true);
    expect(offeredAb(g, g.leader('p1'), 'play')).toBe(false);
    // Control: with the top card face-down it is offered.
    const h = mk(
      {
        leader: 'OP11-022',
        hand: ['OP11-033'],
        life: [V.c1, V.c2, V.c3],
        costArea: { active: 6, rested: 0 },
      },
      {},
    );
    expect(offeredAb(h, h.leader('p1'), 'play')).toBe(true);
  });
});

describe('OP11-023 Arlong', () => {
  it('Q14: discounted by 3 in hand, it can be played by Aladine (cost 6 or less) as a cost 4 card', () => {
    const ARLONG = 'OP11-023';
    const ALADINE = 'OP11-024';
    const g = mk(
      { leader: 'OP06-020', characters: [ALADINE], hand: [ARLONG, V.c1] },
      { characters: [V.c1, V.c2, V.c3, V.c4, V.c5].map(R) },
      opp,
    );
    expect(g.card(g.find('p1', 'hand', ARLONG)).cost).toBe(4);
    koByEffect(g, 'p1', ALADINE);
    accept(g);
    pick(g, [g.find('p1', 'hand', V.c1)]); // trash cost
    while (
      dec(g)?.kind === 'choose' &&
      g.legal().some((a) => a.type === 'pick' && typeof a.choice === 'object')
    )
      g.act(g.legal().find((a) => a.type === 'pick')!);
    expect(canPick(g, g.find('p1', 'hand', ARLONG))).toBe(true);
    pick(g, [g.find('p1', 'hand', ARLONG)]);
    expect(ids(g, 'p1', 'characters')).toEqual([ARLONG]);
  });
});

describe('OP11-034 Hatchan', () => {
  const HATCHAN = 'OP11-034';
  const BORSALINO = 'OP11-014'; // [Blocker]; [Activate: Main] You may rest this Character: ...
  const locked = () => {
    const g = mk({ leader: 'OP06-020', characters: [HATCHAN, V.c4] }, { characters: [BORSALINO] });
    activate(g, g.find('p1', 'characters', HATCHAN), 'no-rest');
    pick(g, [g.find('p2', 'characters', BORSALINO)]);
    return g;
  };

  it('Q17: a Character that cannot be rested cannot use an [Activate: Main] that rests it as a cost', () => {
    const g = locked();
    g.act({ type: 'endTurn' });
    expectDecision(g, 'main', 'p2');
    expect(offeredAb(g, g.find('p2', 'characters', BORSALINO), 'attack-active')).toBe(false);
    // Control: once the lock has run out (the end of p2's turn) it is offered again.
    g.act({ type: 'endTurn' });
    g.act({ type: 'endTurn' });
    expect(offeredAb(g, g.find('p2', 'characters', BORSALINO), 'attack-active')).toBe(true);
  });

  it('Q18: a Character that cannot be rested cannot activate [Blocker]', () => {
    const g = locked();
    g.act({ type: 'attack', attacker: g.find('p1', 'characters', V.c4), target: g.leader('p2') });
    expectDecision(g, 'block', 'p2');
    expect(g.legal().some((a) => a.type === 'block' && a.blocker !== null)).toBe(false);
  });
});

describe('OP11-040 Monkey.D.Luffy (Leader)', () => {
  it('Q20: the start-of-turn effect is offered before the turn draw and before the Refresh Phase', () => {
    const g = mk(
      {
        leader: 'OP11-040',
        hand: [],
        deck: [V.c1, V.c2, V.c3, V.c4, V.c5, V.c6, V.c7],
        costArea: { active: 0, rested: 8 },
      },
      {},
      { turn: 2, activePlayer: 'p2' },
    );
    g.act({ type: 'endTurn' });
    expectDecision(g, 'optional', 'p1');
    expect(g.zone('p1', 'hand')).toHaveLength(0); // the draw comes later
    expect(don(g, 'p1')).toMatchObject({ active: 0, rested: 8 }); // nor have the DON!! been set active
    accept(g);
    none(g); // takes no {Straw Hat Crew} card
    while (dec(g)?.kind === 'choose' || dec(g)?.kind === 'order')
      g.act(g.legal().find((a) => a.type === 'pick' || a.type === 'order' || a.type === 'done')!);
    expect(g.zone('p1', 'hand')).toHaveLength(1); // the Draw Phase card
  });
});

describe('OP11-041 Nami', () => {
  it('Q22: a card removed from your own Life on your turn can trigger it too', () => {
    const g = mk({ leader: 'OP11-041', hand: [] }, {});
    g.state = applyOp(g.state, { op: 'lifeToHand', player: 'p1', n: 1 }).state;
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expect(g.zone('p1', 'life')).toHaveLength(2);
    expect(g.zone('p1', 'hand')).toHaveLength(2); // the Life card and the draw
  });

  it('Q23: Kouzuki Hiyori moving a Life card to hand and one back to Life lets it activate', () => {
    const g = mk({ leader: 'OP11-041', hand: ['OP06-106', V.c1] }, {});
    play(g, 'OP06-106');
    for (let i = 0; i < 12 && dec(g)?.kind !== 'main'; i++) {
      const d = dec(g)!;
      if (d.kind === 'optional') g.act({ type: 'optional', accept: true });
      else g.act(g.legal().find((a) => a.type === 'pick' || a.type === 'order')!);
    }
    // Hiyori: -1 to hand (to 2), +1 back to Life (to 1); Nami's draw makes it 2.
    expect(g.zone('p1', 'hand')).toHaveLength(2);
    expect(g.zone('p1', 'life')).toHaveLength(3);
  });

  it('Q24: a Life-rearranging effect that removes no card (Viola) does not trigger it', () => {
    const VIOLA = 'EB01-052'; // unscripted; stand-in: look at all Life cards and put them back in any order
    const g = mk({ leader: 'OP11-041', hand: [VIOLA] }, {});
    g.state = withAbilities(g.state, VIOLA, [
      {
        id: 'on-play',
        kind: 'auto',
        when: ['onPlay'],
        effect: [{ do: { lookAtLife: { owner: 'you', n: 'all', place: 'anyOrder' } } }],
      } as unknown as Ability,
    ]);
    play(g, VIOLA);
    for (let i = 0; i < 6 && dec(g)?.kind !== 'main'; i++) {
      const d = dec(g)!;
      expect(d.kind).not.toBe('optional'); // Nami never asks
      g.act(g.legal().find((a) => a.type === 'pick' || a.type === 'order' || a.type === 'done')!);
    }
    expect(cardsIn(g, 'p1', 'characters')).toEqual([VIOLA]);
    expect(g.zone('p1', 'hand')).toHaveLength(0);
    expect(g.zone('p1', 'life')).toHaveLength(3);
  });
});

/** p2 attacks p1's Leader with V.c4 whose planted [When Attacking] runs `action` against p1. */
const attackedWith = (
  p1: Parameters<typeof game>[0],
  action: Record<string, unknown>,
): TestGame => {
  const g = game(p1, { leader: PLAIN_BLUE, characters: [V.c4] }, opp);
  g.state = withAbilities(g.state, V.c4, [
    {
      id: 'wa',
      kind: 'auto',
      when: ['whenAttacking'],
      effect: [{ do: action }],
    } as unknown as Ability,
  ]);
  g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c4), target: g.leader('p1') });
  return g;
};

describe('OP11-043 Vinsmoke Ichiji', () => {
  // ENGINE GAP: `fire` (engine/src/flow.ts) checks an auto's `conditions` when it queues the trigger, i.e. at
  // the attack declaration, before the attacker's [When Attacking] has removed the non-GERMA Character. "This
  // effect can be activated when ..." should be read when the turn player's effect has finished and Ichiji's
  // turn comes, so the engine never offers Ichiji here.
  it.fails(
    "Q25: after the attacker's [When Attacking] removes your non-GERMA Character, Ichiji can be used",
    () => {
      const g = attackedWith(
        { leader: PLAIN_PURPLE, characters: ['OP11-043', V.c1] },
        {
          ko: {
            from: 'characters',
            owner: 'opponent',
            filter: { cost: { lte: 1 } },
            pick: { exactly: 1 },
          },
        },
      );
      while (dec(g)?.kind === 'choose') g.act(g.legal().find((a) => a.type === 'pick')!);
      expect(cardsIn(g, 'p1', 'characters')).toEqual(['OP11-043']);
      expectDecision(g, 'optional', 'p1');
      accept(g);
      pick(g, [g.leader('p1')]);
      expect(g.power(g.leader('p1'))).toBe(6000);
      expect(g.zone('p1', 'trash')).toHaveLength(3); // V.c1 and the 2 cards from the deck
    },
  );
});

describe('OP11-044 Vinsmoke Judge', () => {
  it('Q26: a {GERMA 66} Character played after the effect was used gets no +1000', () => {
    const NIJI = 'OP11-045'; // {GERMA 66}, cost 5, 6000
    const g = mk({ leader: PLAIN_PURPLE, characters: ['OP11-044'], hand: [V.c1, NIJI] }, {});
    activate(g, g.find('p1', 'characters', 'OP11-044'), 'power');
    pick(g, [g.find('p1', 'hand', V.c1)]);
    expect(g.power(g.find('p1', 'characters', 'OP11-044'))).toBe(9000);
    play(g, NIJI);
    expect(g.power(g.find('p1', 'characters', NIJI))).toBe(6000);
  });
});

describe('OP11-049 Carrot', () => {
  it("Q27: removed by the attacker's [When Attacking], Carrot cannot use his [On Your Opponent's Attack]", () => {
    const g = attackedWith(
      { leader: PLAIN_PURPLE, characters: ['OP11-049'] },
      { ko: { from: 'characters', owner: 'opponent', pick: { exactly: 1 } } },
    );
    while (dec(g)?.kind === 'choose') g.act(g.legal().find((a) => a.type === 'pick')!);
    expect(cardsIn(g, 'p1', 'characters')).toEqual([]);
    expect(dec(g)?.kind).toBe('block');
    expect(g.power(g.leader('p1'))).toBe(5000);
  });
});

describe('OP11-057 Pedro', () => {
  it('Q28: if [Blocker] is lost during the Counter Step the attack stays on Pedro', () => {
    const PEDRO = 'OP11-057';
    const g = game(
      { leader: PLAIN_PURPLE, characters: [PEDRO], hand: [V.c1, V.c2, V.c3, V.c4] },
      { leader: PLAIN_BLUE, characters: [V.c4] },
      opp,
    );
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c4), target: g.leader('p1') });
    expect(g.card(g.find('p1', 'characters', PEDRO)).keywords).toContain('Blocker');
    g.act({ type: 'block', blocker: g.find('p1', 'characters', PEDRO) });
    expectDecision(g, 'counter', 'p1');
    g.state = applyOp(g.state, { op: 'draw', player: 'p1', n: 1 }).state; // 5 cards in hand
    expect(g.card(g.find('p1', 'characters', PEDRO)).keywords).not.toContain('Blocker');
    endCounter(g);
    expect(cardsIn(g, 'p1', 'trash')).toEqual([PEDRO]); // 6000 against Pedro's 1000
    expect(g.life('p1')).toBe(3); // the Leader was never hit
  });
});

describe('OP11-058 Monkey.D.Luffy', () => {
  it('Q29: with 6 cards in hand it cannot attack at all, so an attack cost of trashing 2 is never reached', () => {
    // OP08-043 Newgate (the attack tax) is unscripted: only the half owned by this card is checked.
    const g = mk(
      { characters: ['OP11-058', V.c1], hand: [V.c1, V.c2, V.c3, V.c4, V.c5, V.c6] },
      {},
    );
    expect(canHit(g, g.find('p1', 'characters', 'OP11-058'), g.leader('p2'))).toBe(false);
    expect(canHit(g, g.find('p1', 'characters', V.c1), g.leader('p2'))).toBe(true);
  });
});

describe('OP11-059 Gum-Gum King Cobra', () => {
  it('Q30: with 5 cards in hand including the Event itself the Leader gains +4000', () => {
    const g = game(
      {
        leader: PLAIN_PURPLE,
        hand: ['OP11-059', V.c1, V.c2, V.c3, V.c4],
        costArea: { active: 2, rested: 0 },
      },
      { leader: PLAIN_BLUE, characters: [V.c7] },
      opp,
    );
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c7), target: g.leader('p1') });
    passBlock(g);
    g.act({ type: 'activate', card: g.find('p1', 'hand', 'OP11-059'), ability: 'counter' });
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(9000); // 5000 + 2000 + 2000
  });
});

describe('OP11-082 Aramaki', () => {
  it('Q33: a Character played this turn picked for "can also attack active Characters" still cannot attack', () => {
    const g = mk(
      { leader: NAVY_LEADER, characters: ['OP11-082', THIS_TURN(NAVY.c2)] },
      { characters: [V.c4] },
    );
    const played = g.find('p1', 'characters', NAVY.c2);
    activate(g, g.find('p1', 'characters', 'OP11-082'), 'activate');
    pick(g, [played]);
    expect(canHit(g, played, g.find('p2', 'characters', V.c4))).toBe(false);
  });
});

describe('OP11-084 Kuzan', () => {
  it('Q35: a Character played this turn picked for "can also attack active Characters" still cannot attack', () => {
    const g = mk(
      { leader: NAVY_LEADER, characters: ['OP11-084', THIS_TURN(NAVY.c2)] },
      { characters: [V.c4] },
    );
    const played = g.find('p1', 'characters', NAVY.c2);
    g.act({
      type: 'attack',
      attacker: g.find('p1', 'characters', 'OP11-084'),
      target: g.leader('p2'),
    });
    pick(g, [played]);
    passBlock(g);
    endCounter(g);
    while (dec(g)?.kind === 'trigger') g.act({ type: 'trigger', activate: false });
    expectDecision(g, 'main', 'p1');
    expect(canHit(g, played, g.find('p2', 'characters', V.c4))).toBe(false);
  });
});

describe('OP11-119 Koby', () => {
  it('Q45: a Character played this turn picked for "can also attack active Characters" still cannot attack', () => {
    const g = mk(
      { leader: NAVY_LEADER, hand: ['OP11-119'], characters: [THIS_TURN(NAVY.c2)] },
      { characters: [V.c4] },
    );
    const played = g.find('p1', 'characters', NAVY.c2);
    play(g, 'OP11-119');
    pick(g, [played]);
    expect(canHit(g, played, g.find('p2', 'characters', V.c4))).toBe(false);
  });
});

describe('OP11-092 Helmeppo', () => {
  it('Q38: a {SWORD} Character discarded as the cost can be the one played from the trash', () => {
    const SWORD = 'OP11-017'; // {Navy}{SWORD}, cost 6
    const g = game(
      {
        leader: PLAIN_PURPLE,
        hand: ['OP11-092', SWORD],
        deck: [V.c5, V.c6, V.c7],
        costArea: { active: 6, rested: 0 },
      },
      { leader: PLAIN_BLUE },
    );
    play(g, 'OP11-092');
    accept(g);
    pick(g, [g.find('p1', 'hand', SWORD)]); // the cost: the SWORD card goes to the trash
    expect(cardsIn(g, 'p1', 'trash')).toEqual([SWORD]);
    expect(canPick(g, g.find('p1', 'trash', SWORD))).toBe(true);
    pick(g, [g.find('p1', 'trash', SWORD)]);
    expect(cardsIn(g, 'p1', 'characters')).toEqual(['OP11-092', SWORD]);
  });
});

describe("OP11-097 After All These Years I'm Losing My Edge!!!", () => {
  it('Q39: a black Character used as a Counter earlier in the step can be added back to hand', () => {
    const EVENT = 'OP11-097';
    const COUNTER_CHAR = 'OP02-097'; // black, cost 1, [Counter] +1000
    const g = game(
      {
        leader: PLAIN_BLUE,
        hand: [COUNTER_CHAR, EVENT],
        trash: [V.c1, V.c2, V.c3, V.c4, V.c5, V.c6, V.c7, V.c1],
        costArea: { active: 3, rested: 0 },
      },
      { leader: PLAIN_BLUE, characters: [V.c3] },
      opp,
    );
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c3), target: g.leader('p1') });
    passBlock(g);
    g.act({ type: 'counter', card: g.find('p1', 'hand', COUNTER_CHAR), target: g.leader('p1') });
    expect(cardsIn(g, 'p1', 'trash')).toHaveLength(9);
    g.act({ type: 'activate', card: g.find('p1', 'hand', EVENT), ability: 'counter' });
    pick(g, [g.leader('p1')]);
    expect(canPick(g, g.find('p1', 'trash', COUNTER_CHAR))).toBe(true);
    pick(g, [g.find('p1', 'trash', COUNTER_CHAR)]);
    expect(cardsIn(g, 'p1', 'hand')).toEqual([COUNTER_CHAR]);
  });
});

describe('OP11-102 Camie', () => {
  const CAMIE = 'OP11-102';
  const RED_HAWK = 'OP01-026'; // [Counter] +4000, then K.O. a Character with 4000 or less (unscripted: stand-in)
  const trigger = { id: 't', kind: 'trigger', effect: [{ do: { draw: 1 } }] } as Ability;

  // ENGINE GAP: Camie's [Your Turn] trigger was queued when the Event was activated and still resolves after
  // the Event has K.O.'d her: the engine asks "use Camie?" and trashes Life cards. A queued trigger of a card
  // that has left the field before it resolves should be dropped. (Same cause as Q7 on Franky.)
  it.fails("Q41: once an opposing Event has K.O.'d Camie, her effect cannot be activated", () => {
    const g = game(
      { leader: PLAIN_PURPLE, characters: [CAMIE, V.c1], life: [V.c2, V.c3, V.c4] },
      {
        leader: PLAIN_BLUE,
        hand: [RED_HAWK],
        life: [V.c1, V.c2, V.c3],
        costArea: { active: 2, rested: 0 },
      },
    );
    g.state = withAbilities(g.state, RED_HAWK, [
      {
        id: 'counter',
        kind: 'activate',
        when: 'counter',
        effect: [
          {
            do: {
              ko: {
                from: 'characters',
                owner: 'opponent',
                filter: { power: { lte: 4000 } },
                pick: { upTo: 1 },
              },
            },
          },
        ],
      } as unknown as Ability,
    ]);
    g.act({ type: 'attack', attacker: g.find('p1', 'characters', V.c1), target: g.leader('p2') });
    passBlock(g);
    g.act({ type: 'activate', card: g.find('p2', 'hand', RED_HAWK), ability: 'counter' });
    pick(g, [g.find('p1', 'characters', CAMIE)]);
    expect(cardsIn(g, 'p1', 'trash')).toEqual([CAMIE]);
    expect(dec(g)?.kind).toBe('counter'); // no "use Camie?" question
    expect(g.zone('p1', 'life')).toHaveLength(3);
    expect(g.zone('p2', 'life')).toHaveLength(3);
  });

  /** p1 (Camie) attacks p2's Leader with V.c7; p2's top Life card is `top`. Stops at the [Trigger] decision. */
  const hit = (p2: Parameters<typeof game>[1]) => {
    const g = game(
      { leader: PLAIN_PURPLE, characters: [CAMIE, V.c7], life: [V.c2, V.c3, V.c4] },
      p2,
    );
    g.act({ type: 'attack', attacker: g.find('p1', 'characters', V.c7), target: g.leader('p2') });
    passBlock(g);
    endCounter(g);
    expectDecision(g, 'trigger', 'p2');
    return g;
  };

  it('Q42: with 2 Life cards, a damage taken with a [Trigger] leaves 1, so Camie can be used but trashes nothing', () => {
    const g = hit({ leader: PLAIN_BLUE, life: ['OP02-060', V.c1] });
    g.state = withAbilities(g.state, 'OP02-060', [trigger]);
    g.act({ type: 'trigger', activate: true });
    if (dec(g)?.kind === 'optional') accept(g);
    expect(g.zone('p2', 'life')).toHaveLength(1);
    expect(g.zone('p1', 'life')).toHaveLength(3);
    expect(dec(g)?.kind).toBe('main');
  });

  it("Q43: Amaru's [Trigger] puts a card back on their Life, so Camie can trash a Life card from each side", () => {
    const g = hit({
      leader: PLAIN_BLUE,
      life: ['OP05-115', V.c1],
      hand: [V.c2, V.c3],
      deck: [V.c4, V.c5, V.c6],
    });
    g.act({ type: 'trigger', activate: true });
    while (dec(g)?.kind === 'optional' || dec(g)?.kind === 'choose')
      g.act(
        dec(g)!.kind === 'optional'
          ? { type: 'optional', accept: true }
          : g.legal().find((a) => a.type === 'pick')!,
      );
    // 2 Life - 1 (damage) = 1, +1 from Amaru = 2, then Camie trashes 1 each: 1 left for p2 and 2 for p1.
    expect(g.zone('p2', 'life')).toHaveLength(1);
    expect(g.zone('p1', 'life')).toHaveLength(2);
  });

  // ENGINE GAP: Enel's [Opponent's Turn] trigger was queued when the damage emptied their Life, earlier than
  // Camie's (queued when the [Trigger] was activated), and the engine resolves it first: Enel adds a Life card,
  // so Camie then sees 2 Life cards and trashes one from each side (p1 ends with 2 Life, p2 with 1). The turn
  // player's Camie should resolve first and see only the Trigger's card (no effect), then Enel's.
  it.fails(
    "Q44: with Enel on the other side, Camie does nothing and Enel's own effect then adds a Life card and trashes 1",
    () => {
      const g = hit({
        leader: 'OP05-098',
        life: ['OP06-115'],
        hand: [V.c2, V.c3, V.c4],
        deck: [V.c5, V.c6, V.c7, V.c1],
      });
      g.act({ type: 'trigger', activate: true });
      for (let i = 0; i < 12 && dec(g)?.kind !== 'main'; i++) {
        const d = dec(g)!;
        g.act(
          d.kind === 'optional'
            ? { type: 'optional', accept: true }
            : g.legal().find((a) => a.type === 'pick' || a.type === 'order' || a.type === 'done')!,
        );
      }
      expect(g.zone('p1', 'life')).toHaveLength(3); // Camie trashed nothing of ours
      expect(g.zone('p2', 'life')).toHaveLength(2); // the Trigger's card and Enel's card
      expect(g.zone('p2', 'hand')).toHaveLength(1); // 3 - 1 (Trigger) - 1 (Enel)
    },
  );
});
