/**
 * P-029 Bartolomeo (Green Character, cost 2, 3000, Counter +1000, Special, {FILM}/{Supernovas}/{Barto Club}).
 * "[End of Your Turn] You may rest this Character: Set up to 1 of your [FILM] type Characters
 * other than [Bartolomeo] as active."
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  AT,
  at,
  choose,
  chooseNone,
  decline,
  endTurn,
  kind,
  offered,
  pos,
  VN,
} from './helpers-st0109-ind-g7.ts';

const B = 'P-029';
const OTHER_B = 'P-018'; // another [Bartolomeo], {FILM}, Red cost 2, 3000, [Blocker]

describe('P-029 Bartolomeo', () => {
  it('at the end of your turn asks whether to rest it', () => {
    const g = pos({ characters: [B, { card: AT.film3000, rested: true }] }, {});
    endTurn(g);
    expect(kind(g)).toBe('optional');
    expect(g.decider).toBe('p1');
  });

  it('accepting rests Bartolomeo and sets the chosen rested {FILM} Character active', () => {
    const g = pos({ characters: [B, { card: AT.film3000, rested: true }] }, {});
    endTurn(g);
    accept(g);
    if (kind(g) === 'choose') choose(g, [at(g, 'p1', 'characters', AT.film3000)]);
    expect(g.card(at(g, 'p1', 'characters', B)).rested).toBe(true);
    expect(g.card(at(g, 'p1', 'characters', AT.film3000)).rested).toBe(false);
    expect(g.decider).toBe('p2');
  });

  it('declining changes nothing: Bartolomeo stays active, the FILM Character stays rested', () => {
    const g = pos({ characters: [B, { card: AT.film3000, rested: true }] }, {});
    endTurn(g);
    decline(g);
    expect(g.card(at(g, 'p1', 'characters', B)).rested).toBe(false);
    expect(g.card(at(g, 'p1', 'characters', AT.film3000)).rested).toBe(true);
  });

  it('only {FILM} Characters other than [Bartolomeo] can be chosen: not a non-FILM, not another [Bartolomeo]', () => {
    const g = pos(
      {
        characters: [
          B,
          { card: AT.film3000, rested: true },
          { card: VN.c3, rested: true },
          { card: OTHER_B, rested: true },
        ],
      },
      {},
    );
    endTurn(g);
    accept(g);
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([AT.film3000]);
  });

  it('"up to 1": after resting it the player may set nothing active', () => {
    const g = pos({ characters: [B, { card: AT.film3000, rested: true }] }, {});
    endTurn(g);
    accept(g);
    chooseNone(g);
    expect(g.card(at(g, 'p1', 'characters', B)).rested).toBe(true);
    expect(g.card(at(g, 'p1', 'characters', AT.film3000)).rested).toBe(true);
  });

  it('a rested Bartolomeo cannot pay the cost: nothing is asked at end of turn', () => {
    const g = pos(
      {
        characters: [
          { card: B, rested: true },
          { card: AT.film3000, rested: true },
        ],
      },
      {},
    );
    endTurn(g);
    expect(g.decider).toBe('p2');
    expect(g.card(at(g, 'p1', 'characters', AT.film3000)).rested).toBe(true);
  });

  it('does not set a Character of the opponent active', () => {
    const g = pos({ characters: [B] }, { characters: [{ card: AT.film3000, rested: true }] });
    endTurn(g);
    // Either nothing is asked (no legal target) or the opponent FILM Character is not offered.
    if (kind(g) === 'optional' && g.decider === 'p1') {
      accept(g);
      expect(offered(g)).toEqual([]);
    }
  });

  it('it does not fire at the end of the opponent turn', () => {
    const g = pos({ characters: [B, { card: AT.film3000, rested: true }] }, {}, 'p2');
    endTurn(g);
    expect(g.decider).toBe('p1');
    expect(g.card(at(g, 'p1', 'characters', B)).rested).toBe(false);
  });
});
