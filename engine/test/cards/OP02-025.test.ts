/** OP02-025 Kin'emon (Leader). */
import { describe, expect, it } from 'vitest';
import { don, game, PLAIN_BLUE, pick, play, V } from './helpers.ts';
import { withAbilities, type Ability } from '../../src/testing.ts';
import { activate, offeredAb } from './helpers-w3s.ts';
import { canPick } from './helpers-a09g1.ts';

const ID = 'OP02-025';
const WANO3 = 'OP01-043'; // {Land of Wano}, cost 3
const WANO1 = 'OP01-036'; // {Land of Wano}, cost 1
const WANO4 = 'ST09-002'; // {Land of Wano}, cost 4
const start = (characters: string[] = [], h: string[] = [WANO3, WANO3]) =>
  game(
    { leader: ID, hand: h, characters, costArea: { active: 10, rested: 0 } },
    { leader: PLAIN_BLUE },
  );
const use = (g: ReturnType<typeof start>) => {
  activate(g, g.leader('p1'), 'main');
};

describe("OP02-025 Kin'emon", () => {
  it('the next {Land of Wano} Character with a cost of 3 or more played from hand costs 1 less', () => {
    const g = start();
    use(g);
    play(g, WANO3);
    expect(don(g, 'p1').active).toBe(8);
  });

  it('only the next one: the second pays full cost', () => {
    const g = start();
    use(g);
    play(g, WANO3);
    play(g, WANO3);
    expect(don(g, 'p1').active).toBe(5);
  });

  it('QA-OP02 Q18, Q19, Q22: a Character that does not qualify (other type, or a cost of 1) does not use it up', () => {
    const g = start([], [V.c3, WANO1, WANO4]);
    use(g);
    play(g, V.c3);
    play(g, WANO1);
    const before = don(g, 'p1').active;
    play(g, WANO4);
    expect(before - don(g, 'p1').active).toBe(3);
  });

  it('QA-OP02 Q22: the Characters check is read at activation only: 1 Character then, 2 later, still reduced', () => {
    const g = start([V.c1], [V.c3, WANO3]);
    use(g);
    play(g, V.c3);
    expect(g.zone('p1', 'characters')).toHaveLength(2);
    const before = don(g, 'p1').active;
    play(g, WANO3);
    expect(before - don(g, 'p1').active).toBe(2);
  });

  it('QA-OP02 Q20: an effect that plays only a cost of 3 or less offers no cost-4 {Land of Wano} Character, and the effect play spends nothing', () => {
    // [OP01-047 Trafalgar Law] is not scripted; this plants its "cost of 3 or less from hand" play.
    const g = start([V.c1], [WANO4, WANO3, WANO3]);
    g.state = withAbilities(g.state, V.c1, [
      {
        id: 'law',
        kind: 'activate',
        when: 'activateMain',
        effect: [
          {
            do: {
              play: {
                what: {
                  from: 'hand',
                  owner: 'you',
                  filter: { cost: { lte: 3 } },
                  pick: { exactly: 1 },
                },
              },
            },
          },
        ],
      } as unknown as Ability,
    ]);
    use(g);
    activate(g, g.find('p1', 'characters', V.c1), 'law');
    expect(canPick(g, g.find('p1', 'hand', WANO4))).toBe(false);
    expect(canPick(g, g.find('p1', 'hand', WANO3))).toBe(true);
    pick(g, [g.find('p1', 'hand', WANO3)]);
    expect(don(g, 'p1').active).toBe(10);
    play(g, WANO3);
    expect(don(g, 'p1').active).toBe(8);
  });

  it('QA-OP02 Q21: an effect play neither uses nor spends it', () => {
    const g = start([V.c1], [WANO3, WANO3]);
    g.state = withAbilities(g.state, V.c1, [
      {
        id: 'pl',
        kind: 'activate',
        when: 'activateMain',
        effect: [{ do: { play: { what: { from: 'hand', owner: 'you', pick: { exactly: 1 } } } } }],
      } as unknown as Ability,
    ]);
    use(g);
    activate(g, g.find('p1', 'characters', V.c1), 'pl');
    pick(g, [g.find('p1', 'hand', WANO3)]);
    expect(don(g, 'p1').active).toBe(10);
    play(g, WANO3);
    expect(don(g, 'p1').active).toBe(8);
  });

  it('[Once Per Turn]: not offered a second time', () => {
    const g = start();
    use(g);
    expect(offeredAb(g, g.leader('p1'), 'main')).toBe(false);
  });

  it('with 2 or more Characters the effect does nothing (and the Once Per Turn is spent)', () => {
    const g = start([V.c1, V.c2]);
    use(g);
    play(g, WANO3);
    expect(don(g, 'p1').active).toBe(7);
    expect(offeredAb(g, g.leader('p1'), 'main')).toBe(false);
  });

  it('1 Character still qualifies (1 or less)', () => {
    const g = start([V.c1]);
    use(g);
    play(g, WANO3);
    expect(don(g, 'p1').active).toBe(8);
  });
});
