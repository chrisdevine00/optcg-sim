/** OP02-002 Monkey.D.Garp (Leader). */
import { describe, expect, it } from 'vitest';
import { withAbilities } from '../../src/testing.ts';
import { dec, expectDecision, game, none, option, pick, play, PLAIN_BLUE, V } from './helpers.ts';
import { canPick } from './helpers-w3s.ts';

const ID = 'OP02-002';
/** A vanilla Character with cost 8 (Black). */
const C8 = 'OP12-082';
const BROOK = 'ST01-011';

const start = (extra: object = {}) =>
  game(
    {
      leader: ID,
      characters: [V.c1],
      hand: [BROOK],
      costArea: { active: 4, rested: 0 },
    },
    { leader: PLAIN_BLUE, characters: [V.c5, C8], costArea: { active: 2, rested: 2 } },
    extra,
  );
type G = ReturnType<typeof start>;
const opp = (g: G, card: string) => g.find('p2', 'characters', card);

describe('OP02-002 Monkey.D.Garp', () => {
  it('[Your Turn] a DON!! given to the Leader: up to 1 opposing Character with a cost of 7 or less gets -1 cost this turn', () => {
    const g = start();
    g.act({ type: 'giveDon', target: g.leader('p1') });
    expectDecision(g, 'choose', 'p1');
    expect(canPick(g, opp(g, V.c5))).toBe(true);
    expect(canPick(g, opp(g, C8))).toBe(false);
    pick(g, [opp(g, V.c5)]);
    expect(g.card(opp(g, V.c5)).cost).toBe(4);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
    // A second DON!! given to a Character fires it again.
    g.act({ type: 'giveDon', target: g.find('p1', 'characters', V.c1) });
    pick(g, [opp(g, V.c5)]);
    expect(g.card(opp(g, V.c5)).cost).toBe(3);
  });

  it('"up to 1": may choose nothing', () => {
    const g = start();
    g.act({ type: 'giveDon', target: g.leader('p1') });
    none(g);
    expect(g.card(opp(g, V.c5)).cost).toBe(5);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
  });

  it('QA-OP02 Q2: a cost-8 Character already reduced to 7 by another effect can be chosen', () => {
    const g = start();
    g.state = withAbilities(g.state, V.c1, [
      {
        id: 'minus',
        kind: 'activate',
        when: 'activateMain',
        effect: [
          {
            do: {
              cost: {
                target: { from: 'characters', owner: 'opponent', filter: { cost: { eq: 8 } } },
                amount: -1,
                duration: 'thisTurn',
              },
            },
          },
        ],
      } as never,
    ]);
    g.act({ type: 'activate', card: g.find('p1', 'characters', V.c1), ability: 'minus' });
    expect(g.card(opp(g, C8)).cost).toBe(7);
    g.act({ type: 'giveDon', target: g.leader('p1') });
    expect(canPick(g, opp(g, C8))).toBe(true);
    pick(g, [opp(g, C8)]);
    expect(g.card(opp(g, C8)).cost).toBe(6);
  });

  it('QA-OP02 Q3: ST01-011 Brook gives 2 rested DON!! at once: it fires twice, -2 in all', () => {
    const g = start();
    play(g, BROOK);
    option(g, '2');
    pick(g, [g.leader('p1')]);
    expect(g.card(g.leader('p1')).don).toBe(2);
    pick(g, [opp(g, V.c5)]);
    pick(g, [opp(g, V.c5)]);
    expect(g.card(opp(g, V.c5)).cost).toBe(3);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
  });

  it("[Your Turn]: a DON!! given to your Character on the opponent's turn does nothing", () => {
    const g = start({ turn: 4, activePlayer: 'p2' });
    g.state = withAbilities(g.state, PLAIN_BLUE, [
      {
        id: 'planted',
        kind: 'activate',
        when: 'activateMain',
        effect: [
          {
            do: {
              giveDon: {
                n: 1,
                state: 'any',
                from: 'opponent',
                to: { from: 'characters', owner: 'opponent', pick: { exactly: 1 } },
              },
            },
          },
        ],
      } as never,
    ]);
    g.act({ type: 'activate', card: g.leader('p2'), ability: 'planted' });
    while (dec(g)?.kind === 'choose') g.act(g.legal().find((a) => a.type === 'pick')!);
    expect(g.card(g.find('p1', 'characters', V.c1)).don).toBe(1);
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p2' });
    expect(g.card(opp(g, V.c5)).cost).toBe(5);
  });
});
