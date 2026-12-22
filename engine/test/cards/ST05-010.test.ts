/** ST05-010 Zephyr. */
import { describe, expect, it } from 'vitest';
import { withAbilities, withKeywords, type Ability } from '../../src/testing.ts';
import {
  dec,
  endCounter,
  expectDecision,
  game,
  passBlock,
  payDon,
  PLAIN_BLUE,
  PLAIN_PURPLE,
  takeDamage,
} from './helpers.ts';
import { activate } from './helpers-w3s.ts';

const ID = 'ST05-010'; // cost 7, 8000, <Strike>
const STRIKE = 'OP02-080'; // Dobon, cost 2, 4000, <Strike>, vanilla
const STRIKE2 = 'ST04-012'; // Page One, cost 4, 6000, <Strike>, vanilla
const SLASH = 'OP02-077'; // Solitaire, cost 3, 5000, <Slash>, vanilla
const STRIKE_BLOCKER = 'OP03-031'; // Pearl, cost 2, 2000, <Strike>, [Blocker] only
const SLASH_BLOCKER = 'OP02-012'; // Blenheim, cost 2, 3000, <Slash>, [Blocker] only
type G = ReturnType<typeof game>;
const zephyr = (g: G, p: 'p1' | 'p2' = 'p1') => g.power(g.find(p, 'characters', ID));

/** p1's Zephyr attacks; p2 holds `theirs` (rested) and `blockers` (active). */
const attacking = (theirs: string[], blockers: string[] = []) =>
  game(
    { leader: PLAIN_PURPLE, characters: [ID] },
    {
      leader: PLAIN_BLUE,
      characters: [...theirs.map((card) => ({ card, rested: true })), ...blockers],
    },
  );
/** p2's turn: Zephyr (rested) is attacked by p2's `attackers`. */
const attacked = (attackers: string[], leader = PLAIN_BLUE) =>
  game(
    { leader: PLAIN_PURPLE, characters: [{ card: ID, rested: true }] },
    { leader, characters: attackers },
    { turn: 4, activePlayer: 'p2' },
  );
const attack = (g: G, p: 'p1' | 'p2', attacker: string, target: string | null) => {
  const q = p === 'p1' ? 'p2' : 'p1';
  g.act({
    type: 'attack',
    attacker: attacker === 'leader' ? g.leader(p) : g.find(p, 'characters', attacker),
    target: target ? g.find(q, 'characters', target) : g.leader(q),
  });
};

describe('ST05-010 Zephyr', () => {
  it('owner (ST-05.1): attacks a <Strike> Character: +3000 at the [When Attacking] timing, for the turn', () => {
    const g = attacking([STRIKE]);
    attack(g, 'p1', ID, STRIKE);
    // Already before the Block Step.
    expectDecision(g, 'block', 'p2');
    expect(zephyr(g)).toBe(11000);
    passBlock(g);
    expectDecision(g, 'counter', 'p2');
    expect(zephyr(g)).toBe(11000);
    endCounter(g);
    expect(g.zone('p2', 'characters')).toEqual([]);
    expect(zephyr(g)).toBe(11000);
  });

  it('QA-ST05 Q4: attacked twice by <Strike> Characters in a turn, +6000', () => {
    const g = attacked([STRIKE2, STRIKE]);
    attack(g, 'p2', STRIKE2, ID);
    passBlock(g);
    expect(zephyr(g)).toBe(11000);
    endCounter(g);
    attack(g, 'p2', STRIKE, ID);
    passBlock(g);
    endCounter(g);
    expect(zephyr(g)).toBe(14000);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p2' });
  });

  it('attacked by a <Slash> Character: nothing', () => {
    const g = attacked([SLASH]);
    attack(g, 'p2', SLASH, ID);
    passBlock(g);
    expect(zephyr(g)).toBe(8000);
  });

  it('owner (ST-05.1): attacks the Leader and a <Strike> [Blocker] blocks: nothing', () => {
    const g = attacking([], [STRIKE_BLOCKER]);
    attack(g, 'p1', ID, null);
    g.act({ type: 'block', blocker: g.find('p2', 'characters', STRIKE_BLOCKER) });
    expectDecision(g, 'counter', 'p2');
    expect(zephyr(g)).toBe(8000);
  });

  it('owner (ST-05.1): attacks a <Strike> Character and a <Slash> [Blocker] blocks: the +3000 stays', () => {
    const h = attacking([STRIKE], [SLASH_BLOCKER]);
    attack(h, 'p1', ID, STRIKE);
    h.act({ type: 'block', blocker: h.find('p2', 'characters', SLASH_BLOCKER) });
    expectDecision(h, 'counter');
    expect(zephyr(h)).toBe(11000);
  });

  it('owner (ST-05.1): attacked by a <Strike> Character: +3000 after the Block Step, before Counters', () => {
    const g = attacked([STRIKE2]);
    attack(g, 'p2', STRIKE2, ID);
    expectDecision(g, 'block', 'p1');
    expect(zephyr(g)).toBe(8000);
    passBlock(g);
    expectDecision(g, 'counter', 'p1');
    expect(zephyr(g)).toBe(11000);
  });

  it('owner (ST-05.1): attacked by a <Strike> Character, another card blocks: nothing', () => {
    const g = game(
      { leader: PLAIN_PURPLE, characters: [{ card: ID, rested: true }, SLASH_BLOCKER] },
      { leader: PLAIN_BLUE, characters: [STRIKE2] },
      { turn: 4, activePlayer: 'p2' },
    );
    attack(g, 'p2', STRIKE2, ID);
    g.act({ type: 'block', blocker: g.find('p1', 'characters', SLASH_BLOCKER) });
    expectDecision(g, 'counter', 'p1');
    expect(zephyr(g)).toBe(8000);
  });

  it('owner (ST-05.1): Zephyr blocks a <Strike> attacker: +3000 before Counters', () => {
    const g = game(
      { leader: PLAIN_PURPLE, characters: [ID] },
      { leader: PLAIN_BLUE, characters: [STRIKE2] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.state = withKeywords(g.state, ID, ['Blocker']);
    attack(g, 'p2', STRIKE2, null);
    g.act({ type: 'block', blocker: g.find('p1', 'characters', ID) });
    expectDecision(g, 'counter', 'p1');
    expect(zephyr(g)).toBe(11000);
  });

  it('a <Strike> Leader is not a Character: attacking it or attacked by it, nothing (R4)', () => {
    const g = game(
      { leader: PLAIN_PURPLE, characters: [ID] },
      { leader: PLAIN_PURPLE, characters: [] }, // ST04-001 Kaido, <Strike>
    );
    attack(g, 'p1', ID, null);
    passBlock(g);
    expect(zephyr(g)).toBe(8000);
    endCounter(g);
    takeDamage(g);

    const h = attacked([], PLAIN_PURPLE);
    attack(h, 'p2', 'leader', ID);
    passBlock(h);
    expect(zephyr(h)).toBe(8000);
  });

  it('owner (ST-05.1): the attacked <Strike> Character leaves the battle at the attack: the +3000 from [When Attacking] stays', () => {
    const g = attacking([STRIKE]);
    // p2's Leader returns its attacked Character to hand on the attack: the battle ends.
    g.state = withAbilities(g.state, PLAIN_BLUE, [
      {
        id: 'bounce',
        kind: 'auto',
        when: ['onOpponentAttack'],
        effect: [
          {
            do: {
              move: {
                what: { from: 'characters', owner: 'you', pick: { exactly: 1 } },
                to: { zone: 'hand' },
              },
            },
          },
        ],
      } as unknown as Ability,
    ]);
    attack(g, 'p1', ID, STRIKE);
    while (dec(g)?.kind === 'choose') g.act(g.legal().find((a) => a.type === 'pick')!);
    expect(g.zone('p2', 'characters')).toEqual([]);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
    expect(zephyr(g)).toBe(11000);
  });

  it('[Activate: Main] [Once Per Turn] DON!! -1: +2000 during this turn, once', () => {
    const g = game(
      { leader: PLAIN_PURPLE, characters: [ID], costArea: { active: 3, rested: 0 } },
      { leader: PLAIN_BLUE },
    );
    const z = g.find('p1', 'characters', ID);
    activate(g, z, 'activate-power');
    payDon(g);
    expect(zephyr(g)).toBe(10000);
    expect(g.legal().some((a) => a.type === 'activate' && a.card === z)).toBe(false);
  });
});
