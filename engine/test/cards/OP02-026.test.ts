/** OP02-026 Sanji (Leader). */
import { describe, expect, it } from 'vitest';
import { don, expectDecision, game, PLAIN_BLUE, pick, play, setMost, V } from './helpers.ts';
import { withAbilities, type Ability } from '../../src/testing.ts';
import { activate } from './helpers-w3s.ts';

const ID = 'OP02-026';
const NOFX = V.c3; // vanilla, no base effect
const FX = 'OP02-011'; // Vista, has an [On Play]
const start = (characters: string[], h: string[] = [NOFX, FX], rested = 4, extra = {}) =>
  game(
    { leader: ID, hand: h, characters, costArea: { active: 10 - rested, rested } },
    { leader: PLAIN_BLUE },
    extra,
  );

describe('OP02-026 Sanji', () => {
  it('when you play a Character with no base effect from hand with 3 or less Characters: set up to 2 DON!! active', () => {
    const g = start([]);
    play(g, NOFX);
    setMost(g);
    expect(don(g, 'p1').active).toBe(6 - 3 + 2);
    expect(don(g, 'p1').rested).toBe(4 + 3 - 2);
  });

  it('QA-OP02 Q23: the played Character counts, so 3 Characters before the play is too many', () => {
    const g = start([V.c1, V.c1, V.c1]);
    play(g, NOFX);
    expect(don(g, 'p1').rested).toBe(4 + 3);
  });

  it('QA-OP02 Q24: with 0 Characters it is mandatory (no choice is offered)', () => {
    const g = start([]);
    play(g, NOFX);
    expect(g.legal().some((a) => a.type === 'optional')).toBe(false);
    setMost(g);
    expect(don(g, 'p1').rested).toBe(4 + 3 - 2);
  });

  it('2 Characters before the play (3 after) still qualifies', () => {
    const g = start([V.c1, V.c1]);
    play(g, NOFX);
    setMost(g);
    expect(don(g, 'p1').rested).toBe(4 + 3 - 2);
  });

  it('must not fire for a Character with a base effect', () => {
    const g = start([], [FX]);
    play(g, FX);
    // the [On Play] prompt (if any) is irrelevant: DON!! were not set active
    expect(don(g, 'p1').rested).toBe(4 + 3);
  });

  it('owner (OP-02.6, 2026-12-21): a Character whose only text is [Blocker] has a base effect, so it does not count', () => {
    const g = start([], ['EB01-017']);
    play(g, 'EB01-017');
    expectDecision(g, 'main', 'p1');
    expect(don(g, 'p1').rested).toBe(4 + 2);
  });

  it('[Once Per Turn]: the second qualifying play sets nothing', () => {
    const g = start([], [NOFX, NOFX]);
    play(g, NOFX);
    setMost(g);
    const rested = don(g, 'p1').rested;
    play(g, NOFX);
    expect(don(g, 'p1').rested).toBe(rested + 3);
  });

  it("QA-OP02 Q25: also on your opponent's turn (a play from hand by an effect)", () => {
    const g = start([V.c1, V.c1], [NOFX], 4, { turn: 4, activePlayer: 'p2' });
    g.state = withAbilities(g.state, PLAIN_BLUE, []);
    g.state = withAbilities(g.state, 'ST03-001', [
      {
        id: 'opp',
        kind: 'activate',
        when: 'activateMain',
        effect: [
          {
            do: {
              play: {
                what: {
                  from: 'hand',
                  owner: 'opponent',
                  chooser: 'opponent',
                  pick: { exactly: 1 },
                },
                player: 'opponent',
              },
            },
          },
        ],
      } as unknown as Ability,
    ]);
    activate(g, g.leader('p2'), 'opp');
    pick(g, [g.find('p1', 'hand', NOFX)]);
    setMost(g);
    expect(don(g, 'p1').rested).toBe(4 - 2);
  });
});
