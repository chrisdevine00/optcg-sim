/**
 * OP08-028 Nekomamushi (Character, Green, cost 5, 6000, Counter +1000, {Minks}/{The Akazaya Nine}, Slash).
 *
 * Card text: "[On Play] If your opponent has 7 or more rested cards, this Character gains [Rush] during
 * this turn. (This card can attack on the turn in which it is played.)"
 *
 * Rules: "rested cards" are all of the opponent's rested cards in play: Leader, Characters, Stage and
 * DON!! cards (a DON!! card is a card, CR 2-7); the opponent's cards only; the condition is checked on
 * resolution (CR 8-3-3); Rush lets a Character attack the turn it is played (CR 10-1-1).
 */
import { describe, expect, it } from 'vitest';
import {
  CH,
  F,
  LD,
  canAttack,
  endTurn,
  kind,
  myTurn,
  playCard,
  side,
} from './helpers-op08-ind-g2.ts';

const NEKO = 'OP08-028';

function game(
  p2: Parameters<typeof side>[2] = {},
  p1: Parameters<typeof side>[2] = {},
  p2Leader: Parameters<typeof side>[0] = LD.luffy,
) {
  const g = myTurn(
    side(LD.minks, F.green, { hand: [NEKO], costArea: { active: 10, rested: 0 }, ...p1 }),
    side(p2Leader, F.red, p2),
  );
  playCard(g, NEKO);
  return { g, neko: g.find('p1', 'characters', NEKO) };
}

describe('OP08-028 Nekomamushi: [On Play] opponent has 7+ rested cards: gains [Rush] this turn', () => {
  it('7 rested DON!! cards: it gains Rush and can attack the Leader this turn', () => {
    const { g, neko } = game({ costArea: { active: 3, rested: 7 } });
    expect(kind(g)).toBe('main');
    expect(g.card(neko).keywords).toContain('Rush');
    expect(canAttack(g, neko, g.leader('p2'))).toBe(true);
  });

  it('6 rested cards is not enough: no Rush, it cannot attack on the turn it is played', () => {
    const { g, neko } = game({ costArea: { active: 4, rested: 6 } });
    expect(g.card(neko).keywords).not.toContain('Rush');
    expect(canAttack(g, neko, g.leader('p2'))).toBe(false);
  });

  it('rested Characters and a rested Leader count too: 1 Leader + 3 Characters + 3 DON!! = 7', () => {
    const { g, neko } = game(
      {
        characters: [
          { card: CH.sunny, rested: true },
          { card: CH.sai, rested: true },
          { card: CH.marco, rested: true },
        ],
        costArea: { active: 3, rested: 3 },
      },
      {},
      { card: LD.luffy, rested: true } as unknown as string,
    );
    expect(g.card(neko).keywords).toContain('Rush');
  });

  it('the count is of rested cards: 6 rested DON!! plus many ACTIVE Characters is still 6', () => {
    const { g, neko } = game({
      characters: [CH.sunny, CH.sai, CH.marco, CH.hajrudin],
      costArea: { active: 4, rested: 6 },
    });
    expect(g.card(neko).keywords).not.toContain('Rush');
  });

  it('boundary with mixed cards: 6 rested DON!! + 1 rested Character = 7 gives Rush', () => {
    const { g, neko } = game({
      characters: [{ card: CH.sunny, rested: true }],
      costArea: { active: 4, rested: 6 },
    });
    expect(g.card(neko).keywords).toContain('Rush');
  });

  it("only the opponent's rested cards count: our own rested DON!! and Characters do not", () => {
    const { g, neko } = game(
      {},
      {
        characters: [
          { card: CH.sunny, rested: true },
          { card: CH.sai, rested: true },
        ],
        costArea: { active: 5, rested: 5 },
      },
    );
    // p1 pays 5 for Nekomamushi, so p1 now has at least 7 rested DON!!, but p2 has none
    expect(g.card(neko).keywords).not.toContain('Rush');
    expect(canAttack(g, neko, g.leader('p2'))).toBe(false);
  });

  it('without Rush it can still be played normally and stays on the field', () => {
    const { g } = game();
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([NEKO]);
    expect(kind(g)).toBe('main');
  });

  it('Rush attack can really be made: attack the Leader with the new Character', () => {
    const { g, neko } = game({ costArea: { active: 3, rested: 7 } });
    g.act({ type: 'attack', attacker: neko, target: g.leader('p2') });
    expect(kind(g)).toBe('block');
  });

  it('"during this turn": the Rush is gone on our next turn', () => {
    const { g, neko } = game({ costArea: { active: 3, rested: 7 } });
    expect(g.card(neko).keywords).toContain('Rush');
    endTurn(g);
    endTurn(g);
    expect(g.card(neko).keywords).not.toContain('Rush');
  });
});
