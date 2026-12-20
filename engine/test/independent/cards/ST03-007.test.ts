/**
 * ST03-007 Sentomaru (Character, Blue, cost 3, 4000, Counter +1000, {Navy}).
 * "[DON!! x1] [Activate: Main] [Once Per Turn] (2): Play up to 1 [Pacifista] with a cost of 4 or
 * less from your deck, then shuffle your deck."
 * Official Q&A (ledger Q45): usable with no [Pacifista] in the deck: look, then just shuffle.
 * Scenery: ST03-012 Pacifista (Blue, cost 4, 6000), ST03-002 Weevil (cost 3), OP01-075 Pacifista (cost 4).
 */
import { describe, expect, it } from 'vitest';
import {
  abilities,
  activate,
  activeDon,
  at,
  chars,
  choose,
  chooseNone,
  deck,
  kind,
  offered,
  pos,
  restedDon,
  SC,
  settleChooses,
  VN,
} from './helpers-st0109-ind-g2.ts';

const U = 'ST03-007';
const PACI = SC.pacifista;

function setup(deckCards: string[], don = 1, active = 8) {
  const g = pos({
    characters: [{ card: U, don }],
    deck: deckCards,
    costArea: { active, rested: 0 },
  });
  return g;
}

function use(g: ReturnType<typeof setup>) {
  activate(g, at(g, 'p1', 'characters', U));
  settleChooses(g);
}

describe('ST03-007 Sentomaru', () => {
  it('[DON!! x1]: offered with a DON!! card given, not without', () => {
    const g1 = setup([PACI, VN.c1], 1);
    expect(abilities(g1, at(g1, 'p1', 'characters', U))).toHaveLength(1);
    const g0 = setup([PACI, VN.c1], 0, 10);
    expect(abilities(g0, at(g0, 'p1', 'characters', U))).toHaveLength(0);
  });

  it('plays a [Pacifista] (cost 4) from the deck onto my field, active', () => {
    const g = setup([VN.c1, PACI, VN.c2]);
    use(g);
    expect(chars(g).sort()).toEqual([PACI, U].sort());
    expect(g.card(at(g, 'p1', 'characters', PACI)).rested).toBe(false);
    expect(deck(g)).toHaveLength(2);
    expect(deck(g)).not.toContain(PACI);
  });

  it('the cost (2) rests 2 active DON!!', () => {
    const g = setup([PACI, VN.c1]);
    use(g);
    expect(restedDon(g, 'p1')).toBe(2);
    expect(activeDon(g, 'p1')).toBe(6);
  });

  it('only cards named [Pacifista] are offered, not other cost 4 or less Characters', () => {
    const g = setup([SC.warlord3, VN.c4, PACI]);
    activate(g, at(g, 'p1', 'characters', U));
    if (kind(g) === 'choose') expect(offered(g)).toEqual([PACI]);
    settleChooses(g);
    expect(chars(g)).toContain(PACI);
  });

  it('(Q45) no [Pacifista] in the deck: it can still be used, nothing is played', () => {
    const g = setup([VN.c1, VN.c2, VN.c3]);
    expect(abilities(g, at(g, 'p1', 'characters', U))).toHaveLength(1);
    use(g);
    expect(chars(g)).toEqual([U]);
    expect(deck(g).sort()).toEqual([VN.c1, VN.c2, VN.c3].sort());
    expect(restedDon(g, 'p1')).toBe(2);
  });

  it('"up to 1": may play nothing, the cost stays paid', () => {
    const g = setup([PACI, VN.c1]);
    activate(g, at(g, 'p1', 'characters', U));
    if (kind(g) === 'choose') chooseNone(g);
    expect(chars(g)).toEqual([U]);
    expect(restedDon(g, 'p1')).toBe(2);
  });

  it('plays only 1 even with two [Pacifista] in the deck', () => {
    const g = setup([PACI, PACI, VN.c1]);
    activate(g, at(g, 'p1', 'characters', U));
    if (kind(g) === 'choose') choose(g, [g.find('p1', 'deck', PACI)]);
    settleChooses(g);
    expect(chars(g).filter((c) => c === PACI)).toHaveLength(1);
    expect(deck(g).filter((c) => c === PACI)).toHaveLength(1);
  });

  it('[Once Per Turn]: not offered again', () => {
    const g = setup([PACI, PACI, VN.c1]);
    use(g);
    expect(abilities(g, at(g, 'p1', 'characters', U))).toHaveLength(0);
  });

  it('needs 2 active DON!! to pay (2): not offered with 1 active DON!!', () => {
    const g = setup([PACI, VN.c1], 1, 1);
    expect(abilities(g, at(g, 'p1', 'characters', U))).toHaveLength(0);
  });
});
