/**
 * OP-07 wave, G1: the duration "until the end of your next turn" (OP07-018 KEEP OUT, OP07-099
 * Usopp's [Trigger]). It ends at the End Phase of the controller's next turn: given on the
 * opponent's turn, that is the next turn (QA-OP07 Q5: a KEEP OUT given then lasts through that
 * player's next turn); given on the controller's own turn, the turn after next.
 * Planted on vanilla cards; each test fails with the gap reverted.
 */
import { describe, expect, it } from 'vitest';
import { withAbilities, type Ability } from '../../../src/testing.ts';
import {
  BLUE,
  dec,
  endCounter,
  game,
  passBlock,
  PLAIN_BLUE,
  PLAIN_PURPLE,
  takeDamage,
  V,
} from '../helpers.ts';
import { errorsOf, expectValid } from '../m6b-w1/probe.ts';

const buff = (duration: string) =>
  ({
    do: {
      power: { target: { from: 'self', owner: 'you' }, amount: 2000, duration },
    },
  }) as const;
/** "[Activate: Main] This Character gains +2000 power until the end of your next turn." */
const onMain = {
  id: 'a',
  kind: 'activate',
  when: 'activateMain',
  effect: [buff('untilEndOfYourNextTurn')],
} as unknown as Ability;
/** "[On Your Opponent's Attack] This Character gains +2000 power until the end of your next turn." */
const onAttack = {
  id: 'o',
  kind: 'auto',
  when: ['onOpponentAttack'],
  effect: [buff('untilEndOfYourNextTurn')],
} as unknown as Ability;

/** p1 (turn 3) has the probe BLUE (3000); p2 has a 9000 attacker. */
const mk = (ab: Ability, extra: Parameters<typeof game>[2] = {}) => {
  const g = game(
    { leader: PLAIN_BLUE, characters: [BLUE], costArea: { active: 2, rested: 0 } },
    { leader: PLAIN_PURPLE, characters: [V.c7], costArea: { active: 2, rested: 0 } },
    extra,
  );
  g.state = withAbilities(g.state, BLUE, [ab]);
  return g;
};
type G = ReturnType<typeof mk>;
const probe = (g: G) => g.find('p1', 'characters', BLUE);
const endTurn = (g: G, next: 'p1' | 'p2') => {
  g.act({ type: 'endTurn' });
  expect(dec(g)).toMatchObject({ kind: 'main', player: next });
};

describe('G1 "until the end of your next turn"', () => {
  it('validates; an unknown duration is refused', () => {
    expectValid([onMain, onAttack]);
    expect(errorsOf({ ...onMain, effect: [buff('untilEndOfYourNextTurns')] })).not.toEqual([]);
  });

  it('given on the opponent’s turn: holds through your next turn and ends at its End Phase (QA-OP07 Q5)', () => {
    const g = mk(onAttack, { turn: 4, activePlayer: 'p2' });
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c7), target: g.leader('p1') });
    expect(g.power(probe(g))).toBe(5000);
    passBlock(g);
    endCounter(g);
    takeDamage(g);
    expect(g.power(probe(g))).toBe(5000);
    endTurn(g, 'p1'); // turn 5: your next turn
    expect(g.power(probe(g))).toBe(5000);
    endTurn(g, 'p2'); // turn 6: it ended at the End Phase of turn 5
    expect(g.power(probe(g))).toBe(3000);
  });

  it('given on your own turn: holds through the opponent’s turn and your following turn', () => {
    const g = mk(onMain);
    g.act({ type: 'activate', card: probe(g), ability: 'a' });
    expect(g.power(probe(g))).toBe(5000);
    endTurn(g, 'p2'); // turn 4
    expect(g.power(probe(g))).toBe(5000);
    endTurn(g, 'p1'); // turn 5: your next turn
    expect(g.power(probe(g))).toBe(5000);
    endTurn(g, 'p2'); // turn 6
    expect(g.power(probe(g))).toBe(3000);
  });

  it('control: "during this turn" given on the opponent’s turn ends at that turn’s End Phase', () => {
    const g = mk({ ...onAttack, effect: [buff('thisTurn')] } as unknown as Ability, {
      turn: 4,
      activePlayer: 'p2',
    });
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c7), target: g.leader('p1') });
    passBlock(g);
    endCounter(g);
    takeDamage(g);
    endTurn(g, 'p1');
    expect(g.power(probe(g))).toBe(3000);
  });
});
