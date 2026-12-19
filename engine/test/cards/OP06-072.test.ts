/** OP06-072 Cosette. */
import { describe, expect, it } from 'vitest';
import { passBlock } from './helpers.ts';
import { dn, mk, mkGerma, V } from './helpers-op06g3.ts';
import { canBlockWith } from './helpers-op15g2.ts';
import { game } from './helpers.ts';
import { withAbilities } from '../../src/testing.ts';
import type { Ability } from '@optcg/cards';

const ID = 'OP06-072';
const start = (mine: number, theirs: number) =>
  mkGerma({ characters: [ID], costArea: dn(mine) }, { costArea: dn(theirs) });
const cosette = (g: ReturnType<typeof start>) => g.find('p1', 'characters', ID);

describe('OP06-072 Cosette', () => {
  it('with a {GERMA 66} Leader and 2 fewer DON!! than the opponent she has [Blocker]', () => {
    const g = start(3, 5);
    expect(g.card(cosette(g)).keywords).toContain('Blocker');
  });

  it('with 3 fewer she also has it; with only 1 fewer, equal or more she does not (R14: yours + 2 <= theirs)', () => {
    expect(start(2, 5).card(cosette(start(2, 5))).keywords).toContain('Blocker');
    for (const [mine, theirs] of [
      [4, 5],
      [5, 5],
      [6, 5],
    ] as const) {
      const g = start(mine, theirs);
      expect(g.card(cosette(g)).keywords).not.toContain('Blocker');
    }
  });

  it('with a Leader that is not {GERMA 66} she has no [Blocker]', () => {
    const g = mk({ characters: [ID], costArea: dn(3) }, { costArea: dn(5) });
    expect(g.card(g.find('p1', 'characters', ID)).keywords).not.toContain('Blocker');
  });

  it("given DON!! on the opponent's field count towards their number", () => {
    const g = mkGerma(
      { characters: [ID], costArea: dn(3) },
      { costArea: dn(3), leader: { card: 'ST03-001', don: 2 } },
    );
    expect(g.card(cosette(g)).keywords).toContain('Blocker');
  });

  it("QA-OP06 Q31: if the opponent's [When Attacking] returns their DON!! so the gap is under 2, [Blocker] cannot be activated", () => {
    const g = game(
      { leader: 'OP06-042', characters: [ID], costArea: dn(3) },
      { leader: 'ST04-001', characters: [V.c4], costArea: dn(5) },
      { turn: 4, activePlayer: 'p2' },
    );
    g.state = withAbilities(g.state, 'OP06-042', []);
    g.state = withAbilities(g.state, V.c4, [
      { id: 'w', kind: 'auto', when: ['whenAttacking'], effect: [{ do: { returnDon: { n: 1 } } }] },
    ] as unknown as Ability[]);
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c4), target: g.leader('p1') });
    expect(canBlockWith(g, cosette(g))).toBe(false);
    passBlock(g);
  });

  it('with the gap of 2 intact when the attack is declared she may block', () => {
    const g = game(
      { leader: 'OP06-042', characters: [ID], costArea: dn(3) },
      { leader: 'ST04-001', characters: [V.c4], costArea: dn(5) },
      { turn: 4, activePlayer: 'p2' },
    );
    g.state = withAbilities(g.state, 'OP06-042', []);
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c4), target: g.leader('p1') });
    expect(canBlockWith(g, cosette(g))).toBe(true);
  });
});
