/**
 * OP-05 wave, G6: "take an extra turn after this one" (OP05-119 Monkey.D.Luffy). The turn hand-off
 * reads the extra turns owed; the extra turn is a normal turn with every phase; turn counts and
 * durations go by whose turn it is, not by turn parity (DECISIONS 2026-12-18, audit R18).
 * Planted on vanilla cards; each test but the controls fails with the gap reverted.
 */
import { describe, expect, it } from 'vitest';
import { queries } from '@optcg/engine';
import { withAbilities, type Ability } from '../../../src/testing.ts';
import { don, game, PLAIN_BLUE, PLAIN_PURPLE, V } from '../helpers.ts';
import { errorsOf, expectValid } from '../m6b-w1/probe.ts';

const act = (id: string, effect: unknown[]) =>
  ({ id, kind: 'activate', when: 'activateMain', effect }) as unknown as Ability;
const extra = act('x', [{ do: { extraTurn: true } }]);
const pw = (target: object, amount: number, duration: string) => ({
  do: { power: { target, amount, duration } },
});
const theirs = { from: 'characters', owner: 'opponent' };
const mine = { from: 'characters', owner: 'you' };

const mk = (abs: Ability[] = [extra]) => {
  const g = game(
    {
      leader: { card: PLAIN_PURPLE, rested: true },
      characters: [{ card: V.c1, rested: true }],
      costArea: { active: 0, rested: 4 },
    },
    { leader: PLAIN_BLUE, characters: [V.c3] },
  );
  g.state = withAbilities(g.state, PLAIN_PURPLE, abs);
  return g;
};
type G = ReturnType<typeof mk>;
const use = (g: G, id = 'x') => g.act({ type: 'activate', card: g.leader('p1'), ability: id });
const turn = (g: G) => queries.turn(g.state);
const end = (g: G) => g.act({ type: 'endTurn' });

describe('G6 an extra turn', () => {
  it('validates; refuses extraTurn: false', () => {
    expectValid([extra]);
    expect(errorsOf({ ...extra, effect: [{ do: { extraTurn: false } }] } as never)).not.toEqual([]);
  });

  it('the controller takes the next turn with every phase, then the opponent', () => {
    const g = mk();
    use(g);
    const hand = g.zone('p1', 'hand').length;
    end(g);
    expect(turn(g)).toMatchObject({ number: 4, activePlayer: 'p1', phase: 'main', extra: true });
    expect(g.events.some((e) => e.type === 'TurnStarted' && e.extra === true)).toBe(true);
    expect(g.card(g.leader('p1')).rested).toBe(false);
    expect(g.card(g.find('p1', 'characters', V.c1)).rested).toBe(false);
    expect(g.zone('p1', 'hand')).toHaveLength(hand + 1);
    expect(don(g, 'p1')).toMatchObject({ active: 6, rested: 0 });
    end(g);
    expect(turn(g).activePlayer).toBe('p2');
    expect(turn(g).number).toBe(5);
    expect(turn(g).extra).toBeUndefined();
    end(g);
    expect(turn(g)).toMatchObject({ number: 6, activePlayer: 'p1' });
  });

  it('without one, the turn passes as usual (control)', () => {
    const g = mk();
    end(g);
    expect(turn(g)).toMatchObject({ number: 4, activePlayer: 'p2' });
    expect(turn(g).extra).toBeUndefined();
  });

  it('"until the end of your opponent\'s next turn" lasts through the extra turn and the opponent\'s turn after it', () => {
    const g = mk([
      act('m', [pw(theirs, -2000, 'untilEndOfOpponentsNextTurn'), { do: { extraTurn: true } }]),
    ]);
    use(g, 'm');
    const c3 = () => g.power(g.find('p2', 'characters', V.c3));
    expect(c3()).toBe(3000);
    end(g); // p1's extra turn 4
    expect(c3()).toBe(3000);
    end(g); // p2's turn 5
    expect(c3()).toBe(3000);
    end(g); // p1's turn 6
    expect(c3()).toBe(5000);
  });

  it('"until the start of your next turn" ends at the start of the extra turn', () => {
    const g = mk([
      act('m', [pw(mine, 1000, 'untilStartOfYourNextTurn'), { do: { extraTurn: true } }]),
    ]);
    use(g, 'm');
    const c1 = () => g.power(g.find('p1', 'characters', V.c1));
    expect(c1()).toBe(4000);
    end(g);
    expect(c1()).toBe(3000);
  });

  it('"until the end of your next turn" ends with the extra turn', () => {
    const g = mk([
      act('m', [pw(mine, 1000, 'untilEndOfYourNextTurn'), { do: { extraTurn: true } }]),
    ]);
    use(g, 'm');
    const c1 = () => g.power(g.find('p1', 'characters', V.c1));
    end(g); // p1's extra turn 4
    expect(c1()).toBe(4000);
    end(g); // p2's turn 5
    expect(c1()).toBe(3000);
  });

  it("a turn count reads the player's turns, not the turn number's parity", () => {
    const g = mk([
      extra,
      act('n', [
        {
          if: { cmp: [{ turnIndex: 'you' }, '>=', 3] },
          then: [pw(mine, 1000, 'thisTurn')],
        },
      ]),
    ]);
    use(g); // p1's 2nd turn (turn 3)
    end(g); // p1's 3rd turn (turn 4, extra)
    use(g, 'n');
    expect(g.power(g.find('p1', 'characters', V.c1))).toBe(4000);
  });

  it('two extra turns are taken one after the other', () => {
    const g = mk();
    use(g);
    use(g);
    end(g);
    expect(turn(g)).toMatchObject({ number: 4, activePlayer: 'p1', extra: true });
    end(g);
    expect(turn(g)).toMatchObject({ number: 5, activePlayer: 'p1', extra: true });
    end(g);
    expect(turn(g)).toMatchObject({ number: 6, activePlayer: 'p2' });
  });
});
