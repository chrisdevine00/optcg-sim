/**
 * EB01-042 Scarlet (Character, Black, cost 2, 0 power, Counter +1000, {Wisdom}, {Dressrosa}).
 * "[Activate: Main] You may trash this Character: Play up to 1 [Dressrosa] type Character card with
 *  a cost of 3 or less other than [Scarlet] from your hand rested. Then, give up to 1 of your
 *  opponent's Characters −2 cost during this turn."
 * Q&A (EB01-042): after playing an OP04-082 Kyros with this effect and giving a cost 3 Character −2
 * cost, the played Kyros's [On Play] can K.O. that Character (now cost 1).
 */
import { describe, expect, it } from 'vitest';
import {
  abilities,
  act,
  activate,
  chars,
  choose,
  chooseNone,
  D,
  game,
  hand,
  kind,
  LD,
  offeredCards,
  trash,
  VN,
  canActivate,
} from './helpers-eb01-ind-g2.ts';

const S = 'EB01-042';
/** OP10-044 Cub: Blue, cost 1, {Dressrosa}. [On Play] may rest a Dressrosa Leader/Stage: return a cost 1 or less opponent Character. */
const CUB = 'OP10-044';

function scarlet(p1: Record<string, unknown> = {}, p2: string[] = [VN.c3]) {
  const g = game(LD.cp9, { characters: [S], hand: [VN.dr3], ...p1 }, { characters: p2 });
  return g;
}

describe('EB01-042 Scarlet', () => {
  it('[Activate: Main]: trashes herself, plays a [Dressrosa] Character from hand rested, then gives −2 cost', () => {
    const g = scarlet();
    activate(g, g.find('p1', 'characters', S));
    choose(g, [g.find('p1', 'hand', VN.dr3)]);
    const played = g.find('p1', 'characters', VN.dr3);
    expect(g.card(played).rested).toBe(true);
    expect(trash(g)).toEqual([S]);
    expect(chars(g)).toEqual([VN.dr3]);
    choose(g, [g.find('p2', 'characters', VN.c3)]);
    expect(g.card(g.find('p2', 'characters', VN.c3)).cost).toBe(1);
  });

  it('plays the Character at no DON!! cost', () => {
    const g = scarlet();
    activate(g, g.find('p1', 'characters', S));
    choose(g, [g.find('p1', 'hand', VN.dr3)]);
    // all 10 DON!! are still active: the cost of the played card was not paid
    expect(D(g, 'p1')).toMatchObject({ active: 10, rested: 0 });
    expect(hand(g)).toEqual([]);
  });

  it('only [Dressrosa] Characters of cost 3 or less are offered (not cost 5, not another type)', () => {
    const g = scarlet({ hand: [VN.dr3, VN.dr2, VN.dr5, VN.c2, S] });
    activate(g, g.find('p1', 'characters', S));
    expect(offeredCards(g)).toEqual([VN.dr2, VN.dr3].sort());
  });

  it('"other than [Scarlet]": a second Scarlet in hand is not offered', () => {
    const g = scarlet({ hand: [S, VN.dr2] });
    activate(g, g.find('p1', 'characters', S));
    expect(offeredCards(g)).toEqual([VN.dr2]);
  });

  it('plays from the hand only, not from the trash', () => {
    const g = scarlet({ hand: [], trash: [VN.dr3] });
    activate(g, g.find('p1', 'characters', S));
    expect(offeredCards(g)).not.toContain(VN.dr3);
  });

  it('"up to 1": playing nothing still trashes Scarlet and then the −2 cost is still given', () => {
    const g = scarlet();
    activate(g, g.find('p1', 'characters', S));
    chooseNone(g);
    expect(trash(g)).toEqual([S]);
    expect(hand(g)).toEqual([VN.dr3]);
    expect(kind(g)).toBe('choose');
    choose(g, [g.find('p2', 'characters', VN.c3)]);
    expect(g.card(g.find('p2', 'characters', VN.c3)).cost).toBe(1);
  });

  it('the −2 cost is "up to 1": may be given to nobody', () => {
    const g = scarlet({}, [VN.c3, VN.c4]);
    activate(g, g.find('p1', 'characters', S));
    choose(g, [g.find('p1', 'hand', VN.dr3)]);
    chooseNone(g);
    expect(g.card(g.find('p2', 'characters', VN.c3)).cost).toBe(3);
    expect(g.card(g.find('p2', 'characters', VN.c4)).cost).toBe(4);
  });

  it('the cost reduction does not go below 0', () => {
    const g = scarlet({}, [VN.c1]);
    activate(g, g.find('p1', 'characters', S));
    choose(g, [g.find('p1', 'hand', VN.dr3)]);
    choose(g, [g.find('p2', 'characters', VN.c1)]);
    expect(g.card(g.find('p2', 'characters', VN.c1)).cost).toBe(0);
  });

  it('the −2 cost lasts only this turn', () => {
    const g = scarlet();
    activate(g, g.find('p1', 'characters', S));
    choose(g, [g.find('p1', 'hand', VN.dr3)]);
    choose(g, [g.find('p2', 'characters', VN.c3)]);
    act(g, { type: 'endTurn' });
    expect(g.card(g.find('p2', 'characters', VN.c3)).cost).toBe(3);
  });

  it("Q&A: the played Character's [On Play] sees the −2 cost just given (OP10-044 Cub returns cost 1 or less; Sai 3 → 1)", () => {
    // The Q&A names OP04-082 Kyros, which is not scripted in the engine; OP10-044 Cub has the same shape
    // ([On Play] acts on a Character with a cost of 1 or less) and is scripted.
    const g = game('EB01-040', { characters: [S], hand: [CUB] }, { characters: [VN.c3, VN.c4] });
    activate(g, g.find('p1', 'characters', S));
    choose(g, [g.find('p1', 'hand', CUB)]);
    choose(g, [g.find('p2', 'characters', VN.c3)]);
    // Cub's [On Play]: you may rest a Dressrosa Leader or Stage: return up to 1 Character with cost 1 or less
    for (let i = 0; i < 6 && kind(g) !== 'main'; i++) {
      if (kind(g) === 'optional') act(g, { type: 'optional', accept: true });
      else if (kind(g) === 'choose') {
        const offered = offeredCards(g);
        if (offered.includes(VN.c3)) choose(g, [g.find('p2', 'characters', VN.c3)]);
        else act(g, { type: 'pick', choice: g.leader('p1') });
      } else break;
    }
    expect(chars(g, 'p2')).toEqual([VN.c4]);
    expect(hand(g, 'p2')).toEqual([VN.c3]);
  });

  it('can be activated on the turn she is played, and is offered as an ability of the Character', () => {
    const g = scarlet();
    expect(abilities(g, g.find('p1', 'characters', S))).toHaveLength(1);
    expect(canActivate(g, g.find('p1', 'characters', S))).toBe(true);
  });
});
