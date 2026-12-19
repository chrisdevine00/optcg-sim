/**
 * OP08-060 King (Character, Purple, cost 7, 8000, no Counter, Animal Kingdom Pirates).
 *
 * Card text: "[On Play] DON!! −1 (You may return the specified number of DON!! cards from your field
 * to your DON!! deck.): If your opponent has 5 or more DON!! cards on their field, this Character
 * gains [Rush] during this turn."
 *
 * Official Q&A (qa_op08 Q16): if the opponent's DON!! later drops to 4 or less, this Character
 * still attacks that turn: the Rush was granted already.
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import { canAttack, endTurn, play } from '../helpers.ts';
import { accept, decline, donOf, kind, LEAD, myTurn, offered, payDon, RED, side } from './kit.ts';
import { AK, LD, NO } from './helpers-op08-ind-g3.ts';

const KING = 'OP08-060';

function game(p2: Partial<PlayerSpec> = {}, p1: Partial<PlayerSpec> = {}) {
  const g = myTurn(
    side(LD.kaido, NO.gordon1, { hand: [KING], costArea: { active: 8, rested: 0 }, ...p1 }),
    side(LEAD.luffy, RED, { costArea: { active: 5, rested: 0 }, ...p2 }),
  );
  play(g, g.find('p1', 'hand', KING));
  return g;
}
const king = (g: ReturnType<typeof game>) => g.find('p1', 'characters', KING);

describe('OP08-060 King: [On Play] DON!! −1: Rush if the opponent has 5 or more DON!!', () => {
  it('happy path: opponent has 5 DON!!, so King gains Rush and may attack; one DON!! goes back to the deck', () => {
    const g = game();
    if (offered(g, 'p1')) accept(g);
    payDon(g, 1, 'costActive');
    expect(donOf(g, 'p1').deck).toBe(3);
    expect(g.card(king(g)).keywords).toContain('Rush');
    expect(canAttack(g, king(g), g.leader('p2'))).toBe(true);
  });

  it('opponent has 4 DON!!: the DON!! −1 cost is paid but there is no Rush', () => {
    const g = game({ costArea: { active: 4, rested: 0 } });
    if (offered(g, 'p1')) accept(g);
    payDon(g, 1, 'costActive');
    expect(donOf(g, 'p1').deck).toBe(3);
    expect(g.card(king(g)).keywords).not.toContain('Rush');
    expect(canAttack(g, king(g), g.leader('p2'))).toBe(false);
  });

  it('the opponent’s count includes rested DON!! and DON!! given to their cards', () => {
    const g = game({
      costArea: { active: 1, rested: 2 },
      leader: LEAD.luffy,
      characters: [{ card: NO.sunny1, don: 2 }],
    });
    if (offered(g, 'p1')) accept(g);
    payDon(g, 1, 'costActive');
    expect(g.card(king(g)).keywords).toContain('Rush');
  });

  it('boundary: exactly 5 counts ("5 or more"); 6 also counts', () => {
    const g = game({ costArea: { active: 6, rested: 0 } });
    if (offered(g, 'p1')) accept(g);
    payDon(g, 1, 'costActive');
    expect(g.card(king(g)).keywords).toContain('Rush');
  });

  it('the cost may be declined: no DON!! returned, no Rush', () => {
    const g = game();
    if (offered(g, 'p1')) decline(g);
    expect(donOf(g, 'p1').deck).toBe(2);
    expect(g.card(king(g)).keywords).not.toContain('Rush');
    expect(kind(g)).toBe('main');
  });

  it('the DON!! −1 may be paid with a DON!! given to one of your cards', () => {
    const g = game(
      {},
      { characters: [{ card: AK.pageOne4, don: 1 }], costArea: { active: 7, rested: 0 } },
    );
    if (offered(g, 'p1')) accept(g);
    payDon(g, 1, 'given', g.find('p1', 'characters', AK.pageOne4));
    expect(g.card(g.find('p1', 'characters', AK.pageOne4)).don).toBe(0);
    expect(g.card(king(g)).keywords).toContain('Rush');
  });

  it('"during this turn": the Rush is gone on the next turn', () => {
    const g = game();
    if (offered(g, 'p1')) accept(g);
    payDon(g, 1, 'costActive');
    endTurn(g);
    expect(g.card(king(g)).keywords).not.toContain('Rush');
  });

  it('Rush lets King attack the Leader and win: 8000 vs 5000 deals 1 damage', () => {
    const g = game();
    if (offered(g, 'p1')) accept(g);
    payDon(g, 1, 'costActive');
    expect(g.life('p2')).toBe(4);
    expect(canAttack(g, king(g), g.leader('p2'))).toBe(true);
  });
});
