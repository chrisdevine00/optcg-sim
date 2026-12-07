/**
 * Bandai Q&A audit: EB05. Each test sets up the position the ruling describes and asserts the
 * answer. Rulings already asserted exactly by a card test are cited in docs/research/qa-audit.
 */
import { describe, expect, it } from 'vitest';
import { queries } from '@optcg/engine';
import { applyOp, internals } from '../../src/testing.ts';
import {
  accept,
  BLUE,
  endCounter,
  expectDecision,
  game,
  hand,
  option,
  pick,
  play,
  PLAIN_BLUE,
  PLAIN_PURPLE,
  V,
  dec,
  passBlock,
} from '../cards/helpers.ts';
import { counterStep, SHC_LEADER } from '../cards/helpers-luffyace.ts';
import { battle, ids } from '../cards/helpers-hancock-rosi.ts';
import { BBP_LEADER } from '../cards/helpers-a09g4.ts';
import { CROSS_GUILD } from '../cards/helpers-eb05g2.ts';

describe('EB05-006 Miss Buckingham Stussy', () => {
  const start = () =>
    game(
      { leader: PLAIN_PURPLE, characters: ['EB05-006', V.c2] },
      { leader: PLAIN_BLUE, characters: [V.c6] },
    );
  const use = (g: ReturnType<typeof start>) =>
    g.act({
      type: 'activate',
      card: g.find('p1', 'characters', 'EB05-006'),
      ability: 'power-swing',
    });

  it('Q1: -4000 may go on my own Character and +3000 on an opposing one', () => {
    const g = start();
    use(g);
    option(g, '1');
    const mine = g.find('p1', 'characters', V.c2);
    pick(g, [mine]);
    expect(g.power(mine)).toBe(0);
    const h = start();
    use(h);
    option(h, '0');
    const theirs = h.find('p2', 'characters', V.c6);
    pick(h, [theirs]);
    expect(h.power(theirs)).toBe(11000);
  });

  it('Q2: the Life card is already in my hand when I choose between the two effects', () => {
    const g = start();
    use(g);
    expectDecision(g, 'choose', 'p1');
    expect(hand(g, 'p1')).toEqual([BLUE]);
    expect(g.life('p1')).toBe(2);
  });
});

describe("EB05-008 Luffy, Now's Your Chance", () => {
  it('Q3: [Counter] works with no Characters at all (the condition is "none of cost 5 or more")', () => {
    const g = counterStep(
      { leader: SHC_LEADER, hand: ['EB05-008'], costArea: { active: 1, rested: 0 } },
      {},
      V.c6,
    );
    g.act({ type: 'activate', card: g.find('p1', 'hand', 'EB05-008'), ability: 'counter' });
    pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(9000);
    endCounter(g);
    expect(g.life('p1')).toBe(3);
  });
});

describe('EB05-014 Shirahoshi', () => {
  it('Q5: [On Play] may add 2 {Neptunian} cards, and 2 [Megalo] cards', () => {
    for (const pair of [
      ['OP11-026', 'OP11-027'],
      ['OP11-112', 'OP11-112'],
    ]) {
      const g = game(
        {
          leader: PLAIN_PURPLE,
          hand: ['EB05-014'],
          deck: [...pair, V.c1, V.c2, V.c3, BLUE, BLUE],
          costArea: { active: 1, rested: 0 },
        },
        { leader: PLAIN_BLUE },
      );
      play(g, 'EB05-014');
      pick(g, [
        g.find('p1', 'deck', pair[0]!, 0),
        g.find('p1', 'deck', pair[1]!, pair[0] === pair[1] ? 1 : 0),
      ]);
      expect(hand(g, 'p1').sort()).toEqual([...pair].sort());
    }
  });
});

describe('EB05-020 My name is Shirahoshi!!', () => {
  it('Q6: on my first turn I can rest my Leader [Shirahoshi] and draw 2', () => {
    const g = game(
      {
        leader: 'OP11-022',
        hand: ['EB05-020'],
        costArea: { active: 1, rested: 0 },
      },
      { leader: PLAIN_BLUE },
      { turn: 1, activePlayer: 'p1' },
    );
    play(g, 'EB05-020');
    accept(g);
    expect(g.card(g.leader('p1')).rested).toBe(true);
    expect(hand(g, 'p1')).toHaveLength(2);
  });
});

describe('EB05-052 Gloriosa', () => {
  const attackLeader = (life: string[]) => {
    const g = game(
      { leader: PLAIN_PURPLE, characters: [V.c7] },
      { leader: PLAIN_BLUE, characters: ['EB05-052'], life },
    );
    g.act({ type: 'attack', attacker: g.find('p1', 'characters', V.c7), target: g.leader('p2') });
    passBlock(g);
    endCounter(g);
    return g;
  };

  it('Q13: with 0 Life, trashing Gloriosa instead of the lethal damage keeps me in the game', () => {
    const g = attackLeader([]);
    expectDecision(g, 'optional', 'p2');
    g.act({ type: 'optional', accept: true });
    expect(queries.result(g.state)).toBeNull();
    expect(g.zone('p2', 'characters')).toHaveLength(0);
    expect(dec(g)?.kind).toBe('main');
  });

  it('Q15: damage from an effect (the [On K.O.] of EB03-055 Nico Robin) is replaced too', () => {
    const g = game(
      { leader: PLAIN_PURPLE, characters: ['EB05-052', V.c7], life: [BLUE, BLUE, BLUE] },
      { leader: PLAIN_BLUE, characters: [{ card: 'EB03-055', rested: true }] },
    );
    // p2's Robin is K.O.'d on p1's turn, so it is p2's opponent's turn: its owner may deal 1 damage to p1.
    battle(g, g.find('p1', 'characters', V.c7), g.find('p2', 'characters', 'EB03-055'));
    expectDecision(g, 'optional', 'p2');
    g.act({ type: 'optional', accept: true });
    expectDecision(g, 'optional', 'p1');
    g.act({ type: 'optional', accept: true });
    expect(g.life('p1')).toBe(3);
    expect(ids(g, 'p1', 'characters')).toEqual([V.c7]);
  });
});

describe('EB05-057 Nojiko', () => {
  it('Q16: a rested DON!! can go to a Character with several attributes when one is <Special> or <Wisdom>', () => {
    // OP14-105 Gorgon Sisters: <Slash>/<Special>. OP12-055 Mohji & Cabaji: <Slash>/<Wisdom>.
    const g = game(
      {
        leader: PLAIN_PURPLE,
        characters: ['EB05-057', 'OP14-105', 'OP12-055', V.c1],
        costArea: { active: 0, rested: 1 },
      },
      { leader: PLAIN_PURPLE },
    );
    g.act({ type: 'activate', card: g.find('p1', 'characters', 'EB05-057'), ability: 'give' });
    const offered = g
      .legal()
      .flatMap((a) => (a.type === 'pick' && typeof a.choice === 'string' ? [a.choice] : []));
    expect(offered).toContain(g.find('p1', 'characters', 'OP14-105'));
    expect(offered).toContain(g.find('p1', 'characters', 'OP12-055'));
    expect(offered).not.toContain(g.find('p1', 'characters', V.c1));
    pick(g, [g.find('p1', 'characters', 'OP14-105')]);
    expect(g.card(g.find('p1', 'characters', 'OP14-105')).don).toBe(1);
  });
});

describe('EB05-059 Charlotte Pudding!!', () => {
  it('Q17: Daifuku (4000) is not immune while Linlin makes its base power 8000 during my turn', () => {
    const g = game(
      {
        leader: PLAIN_PURPLE,
        hand: ['EB05-059'],
        characters: [{ card: 'OP17-107', rested: true }, 'OP17-112'],
        deck: [BLUE, BLUE, BLUE],
        costArea: { active: 1, rested: 0 },
      },
      { leader: PLAIN_BLUE, characters: [V.c7] },
    );
    expect(g.power(g.find('p1', 'characters', 'OP17-107'))).toBe(8000);
    play(g, 'EB05-059');
    g.act({ type: 'endTurn' });
    battle(g, g.find('p2', 'characters', V.c7), g.find('p1', 'characters', 'OP17-107'));
    expect(ids(g, 'p1', 'characters')).toEqual(['OP17-112']);
  });
});

describe('EB05-021 Alvida', () => {
  it('Q20: a Character played with [On Play] cannot then play a further Character (ST25-003)', () => {
    const g = game(
      {
        leader: PLAIN_BLUE,
        hand: ['EB05-021', 'ST25-003', CROSS_GUILD, V.c1],
        deck: [V.c2, V.c3, V.c4, V.c5],
        costArea: { active: 10, rested: 0 },
      },
      { leader: PLAIN_BLUE },
    );
    play(g, 'EB05-021');
    pick(g, [g.find('p1', 'hand', 'ST25-003')]);
    // ST25-003 [On Play]: draw 2, trash 1, then play a {Cross Guild} Character with cost 4 or less.
    while (dec(g)?.kind === 'choose' && g.legal().some((a) => a.type === 'pick'))
      g.act(g.legal().find((a) => a.type === 'pick')!);
    expect(
      g
        .zone('p1', 'characters')
        .map((c) => c.card)
        .sort(),
    ).toEqual(['EB05-021', 'ST25-003'].sort());
  });
});

describe('EB05-010 Nico Robin', () => {
  /** p1 (Robin) has `chars`; on p2's turn p2's Black Hole negates and K.O.s the one named `target`. */
  const blackHole = (chars: (string | { card: string; don?: number })[], target: string) => {
    const g = game(
      {
        leader: 'EB05-010',
        characters: chars,
        deck: [V.c1, V.c2, V.c3, V.c4],
        life: [BLUE, BLUE, BLUE, BLUE],
      },
      {
        leader: BBP_LEADER,
        hand: ['OP09-098'],
        costArea: { active: 4, rested: 0 },
      },
      { turn: 4, activePlayer: 'p2' },
    );
    return { g, target: g.find('p1', 'characters', target) };
  };
  const castBlackHole = (g: ReturnType<typeof blackHole>['g'], target: string) => {
    play(g, 'OP09-098');
    pick(g, [target]);
  };

  // ENGINE GAP: the K.O.'d card's last-known information (ops/index.ts lastKnown) has no keywords, so
  // the `keyword` filter reads the card in the trash with its printed [Blocker] and the negation is lost.
  it.fails(
    'Q21: a Wisdom Character with printed [Blocker] (EB01-057) K.O.d after Black Hole negated it still triggers the Leader',
    () => {
      const { g, target } = blackHole(['EB01-057'], 'EB01-057');
      castBlackHole(g, target);
      expect(ids(g, 'p1', 'characters')).toEqual([]);
      expectDecision(g, 'optional', 'p1');
      accept(g);
      expect(g.life('p1')).toBe(5);
      expect(g.zone('p1', 'life')[0]!.card).toBe(V.c1);
    },
  );

  it('Q22: Vegapunk (EB04-057) with DON!! x1 and its own [Blocker] triggers the Leader once Black Hole negates it', () => {
    const { g, target } = blackHole([{ card: 'EB04-057', don: 1 }], 'EB04-057');
    expect(g.card(target).keywords).toContain('Blocker');
    castBlackHole(g, target);
    expect(ids(g, 'p1', 'characters')).toEqual([]);
    expectDecision(g, 'optional', 'p1');
    accept(g);
    expect(g.life('p1')).toBe(5);
  });

  // ENGINE GAP: same cause. The [Blocker] granted by an effect is dropped with the card's modifiers when
  // it leaves the field, so the filter sees no [Blocker] and the Leader fires when it must not.
  it.fails(
    'Q23: a [Blocker] gained from an effect cannot be negated, so the Leader does not trigger',
    () => {
      const { g, target } = blackHole(['OP03-046'], 'OP03-046');
      // As OP07-103 Tony Tony.Chopper's [Trigger] would: [Blocker] granted during this turn.
      g.state = applyOp(g.state, {
        op: 'modifier',
        mod: {
          kind: 'grant',
          target,
          keyword: 'Blocker',
          duration: { kind: 'thisTurn', turn: internals(g.state).turn },
          controller: 'p1',
        },
      }).state;
      expect(g.card(target).keywords).toContain('Blocker');
      castBlackHole(g, target);
      expect(ids(g, 'p1', 'characters')).toEqual([]); // it was K.O.'d (cost 2)
      expect(g.life('p1')).toBe(4);
      expect(g.zone('p1', 'deck')).toHaveLength(4);
      expect(dec(g)?.kind).not.toBe('optional');
    },
  );
});
