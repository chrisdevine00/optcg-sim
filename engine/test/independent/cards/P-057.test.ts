/**
 * P-057 Fleeting Lullaby (Green Event, cost 3, {FILM}/{Music}).
 * "[Main] If your Leader is [Uta], up to 2 of your opponent's rested Characters with a cost of 4 or
 *  less will not become active in your opponent's next Refresh Phase."
 * "[Trigger] Activate this card's [Main] effect."
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  atMain,
  choose,
  chooseNone,
  endTurn,
  kind,
  offered,
  playFromHand,
  pos,
  S,
  VN,
  LD,
  PW,
  passBlock,
} from './helpers-p2-ind-g2.ts';

const EV = 'P-057';
const rest = (card: string) => ({ card, rested: true });

/** p1 (Uta Leader) plays the Event; p2 has rested Characters of cost 1, 3, 4 and 5 and one active cost 2. */
function played(leader: string = S.utaLeader) {
  const g = pos(
    { leader, hand: [EV] },
    { characters: [rest(VN.c1), rest(VN.c3), rest(VN.c4), rest(VN.c5), VN.c2] },
  );
  playFromHand(g, EV);
  return g;
}
const r = (g: ReturnType<typeof played>, card: string) => g.card(at(g, 'p2', 'characters', card)).rested;

describe('P-057 Fleeting Lullaby', () => {
  it('offers only rested opposing Characters with cost 4 or less (not cost 5, not the active one)', () => {
    const g = played();
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([VN.c1, VN.c3, VN.c4].sort());
  });

  it('two chosen Characters stay rested through the next Refresh Phase; the others become active', () => {
    const g = played();
    choose(g, [at(g, 'p2', 'characters', VN.c3), at(g, 'p2', 'characters', VN.c4)]);
    expect(atMain(g, 'p1')).toBe(true);
    endTurn(g); // p2's Refresh Phase
    expect(g.decider).toBe('p2');
    expect(r(g, VN.c3)).toBe(true);
    expect(r(g, VN.c4)).toBe(true);
    expect(r(g, VN.c1)).toBe(false);
    expect(r(g, VN.c5)).toBe(false);
  });

  it('"up to 2": choosing only 1 leaves the other rested Character free to refresh', () => {
    const g = played();
    choose(g, [at(g, 'p2', 'characters', VN.c4)]);
    endTurn(g);
    expect(r(g, VN.c4)).toBe(true);
    expect(r(g, VN.c3)).toBe(false);
    expect(r(g, VN.c1)).toBe(false);
  });

  it('"up to 2": choosing none changes nothing', () => {
    const g = played();
    chooseNone(g);
    endTurn(g);
    expect(r(g, VN.c1)).toBe(false);
    expect(r(g, VN.c3)).toBe(false);
    expect(r(g, VN.c4)).toBe(false);
  });

  it('only the next Refresh Phase is affected: the Character refreshes one turn later', () => {
    const g = played();
    choose(g, [at(g, 'p2', 'characters', VN.c3)]);
    endTurn(g);
    expect(r(g, VN.c3)).toBe(true);
    endTurn(g); // p2 ends its turn
    endTurn(g); // p1 ends its turn
    expect(g.decider).toBe('p2');
    expect(r(g, VN.c3)).toBe(false);
  });

  it('the Leader is not [Uta]: nothing is asked and every Character refreshes', () => {
    const g = played(LD.luffy);
    expect(atMain(g, 'p1')).toBe(true);
    endTurn(g);
    expect(r(g, VN.c1)).toBe(false);
    expect(r(g, VN.c3)).toBe(false);
    expect(r(g, VN.c4)).toBe(false);
  });

  it('it does not stop the opponent’s DON!! from becoming active', () => {
    const g = pos(
      { leader: S.utaLeader, hand: [EV] },
      { characters: [rest(VN.c3)], costArea: { active: 2, rested: 5 } },
    );
    playFromHand(g, EV);
    choose(g, [at(g, 'p2', 'characters', VN.c3)]);
    endTurn(g);
    expect(g.card(at(g, 'p2', 'characters', VN.c3)).rested).toBe(true);
    expect(g.zone('p2', 'leader')[0]!.rested).toBe(false);
  });

  it('no rested Character with cost 4 or less: the effect asks nothing and the Event is spent', () => {
    const g = pos({ leader: S.utaLeader, hand: [EV] }, { characters: [rest(VN.c5), VN.c2] });
    playFromHand(g, EV);
    expect(atMain(g, 'p1')).toBe(true);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([EV]);
  });

  it('[Trigger] activates the [Main] effect: the attacker (rested by its attack) stays rested in its own next Refresh', () => {
    const g = pos(
      { leader: S.utaLeader, life: [EV, VN.mohji, VN.mohji] },
      { characters: [VN.c3, VN.c2] },
      'p2',
    );
    const atk = at(g, 'p2', 'characters', VN.c3);
    act(g, { type: 'attack', attacker: atk, target: g.leader('p1') });
    passBlock(g);
    if (kind(g) === 'counter') act(g, { type: 'endCounter' });
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    expect(g.decider).toBe('p1');
    expect(offered(g)).toEqual([VN.c3]);
    choose(g, [atk]);
    expect(atMain(g, 'p2')).toBe(true);
    endTurn(g); // p2 ends, p1's turn
    endTurn(g); // p1 ends, p2's Refresh Phase
    expect(g.decider).toBe('p2');
    expect(g.card(atk).rested).toBe(true);
  });

  it('[Trigger] with a Leader that is not [Uta] does nothing useful: no target is asked', () => {
    const g = pos(
      { leader: LD.luffy, life: [EV, VN.mohji, VN.mohji] },
      { characters: [VN.c3] },
      'p2',
    );
    act(g, { type: 'attack', attacker: at(g, 'p2', 'characters', VN.c3), target: g.leader('p1') });
    passBlock(g);
    if (kind(g) === 'counter') act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    expect(atMain(g, 'p2')).toBe(true);
  });
});
