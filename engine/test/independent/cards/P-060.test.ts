/**
 * P-060 Tot Musica (Green Event, cost 2, {FILM}/{Music}).
 * "[Main] You may rest 1 of your [Uta] cards: Rest up to 2 of your opponent's DON!! cards."
 * Q&A: "your [Uta] cards" means both your [Uta] Leader and your [Uta] Characters.
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  atMain,
  decision,
  kind,
  LD,
  offered,
  playFromHand,
  pos,
  queries,
  S,
} from './helpers-p2-ind-g2.ts';
import type { TestGame } from '../../fixtures/index.ts';

const EV = 'P-060';

/** Answer the pending decisions of p1 with: yes to optional, DON!! picks first offered, cards as given. */
function drive(g: TestGame, cards: string[] = [], yes = true) {
  for (let i = 0; i < 12; i++) {
    const d = decision(g);
    if (!d || d.player !== 'p1' || d.kind === 'main') return;
    if (d.kind === 'optional') {
      // An unpayable cost is asked with "yes" unavailable: the only legal answer is no.
      const canYes = g.legal().some((a) => a.type === 'optional' && a.accept);
      act(g, { type: 'optional', accept: yes && canYes });
    } else if (d.kind === 'choose') {
      const cardPick = cards.find((c) =>
        g.legal().some((a) => a.type === 'pick' && a.choice === c),
      );
      if (cardPick) act(g, { type: 'pick', choice: cardPick });
      else {
        const p = g.legal().find((a) => a.type === 'pick');
        if (p) g.act(p);
        else act(g, { type: 'done' });
      }
    } else return;
  }
}
const don = (g: TestGame, p: 'p1' | 'p2') => queries.don(g.state, p);

describe('P-060 Tot Musica', () => {
  it('rests the [Uta] Leader as the cost and rests 2 of the opponent’s DON!!', () => {
    const g = pos({ leader: S.utaLeader, hand: [EV] }, { costArea: { active: 10, rested: 0 } });
    playFromHand(g, EV);
    drive(g);
    expect(g.card(g.leader('p1')).rested).toBe(true);
    expect(don(g, 'p2')).toMatchObject({ active: 8, rested: 2 });
  });

  it('Q&A: an [Uta] Character may pay the cost instead; the Leader stays active', () => {
    const g = pos(
      { leader: LD.luffy, hand: [EV], characters: [S.utaChar] },
      { costArea: { active: 10, rested: 0 } },
    );
    playFromHand(g, EV);
    drive(g, [at(g, 'p1', 'characters', S.utaChar)]);
    expect(g.card(at(g, 'p1', 'characters', S.utaChar)).rested).toBe(true);
    expect(g.card(g.leader('p1')).rested).toBe(false);
    expect(don(g, 'p2')).toMatchObject({ active: 8, rested: 2 });
  });

  it('with an [Uta] Leader and an [Uta] Character both can be offered for the cost', () => {
    const g = pos({ leader: S.utaLeader, hand: [EV], characters: [S.utaChar] }, {});
    playFromHand(g, EV);
    // The cost is a "you may": accept it, then see which [Uta] cards are offered.
    const d = decision(g);
    if (d?.kind === 'optional') act(g, { type: 'optional', accept: true });
    expect(kind(g)).toBe('choose');
    expect(offered(g)).toEqual([S.utaLeader, S.utaChar].sort());
  });

  it('no [Uta] card of mine: the cost cannot be paid, the opponent’s DON!! stay active', () => {
    const g = pos(
      { leader: LD.luffy, hand: [EV], characters: [S.film3] },
      { costArea: { active: 10, rested: 0 } },
    );
    playFromHand(g, EV);
    drive(g);
    expect(atMain(g, 'p1')).toBe(true);
    expect(don(g, 'p2')).toMatchObject({ active: 10, rested: 0 });
  });

  it('an [Uta] card that is already rested cannot be rested again as the cost', () => {
    const g = pos(
      { leader: { card: S.utaLeader, rested: true }, hand: [EV] },
      { costArea: { active: 10, rested: 0 } },
    );
    playFromHand(g, EV);
    drive(g);
    expect(don(g, 'p2')).toMatchObject({ active: 10, rested: 0 });
  });

  it('"you may": declining the cost rests nothing and the Leader stays active', () => {
    const g = pos({ leader: S.utaLeader, hand: [EV] }, { costArea: { active: 10, rested: 0 } });
    playFromHand(g, EV);
    drive(g, [], false);
    expect(g.card(g.leader('p1')).rested).toBe(false);
    expect(don(g, 'p2')).toMatchObject({ active: 10, rested: 0 });
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([EV]);
  });

  it('only active DON!! can be rested: with 1 active and 3 rested only 1 more is rested', () => {
    const g = pos({ leader: S.utaLeader, hand: [EV] }, { costArea: { active: 1, rested: 3 } });
    playFromHand(g, EV);
    drive(g);
    expect(don(g, 'p2')).toMatchObject({ active: 0, rested: 4 });
  });

  it('rests the opponent’s DON!!, not mine: my own DON!! count is only reduced by the Event cost', () => {
    const g = pos({ leader: S.utaLeader, hand: [EV] }, { costArea: { active: 10, rested: 0 } });
    playFromHand(g, EV);
    drive(g);
    expect(don(g, 'p1')).toMatchObject({ active: 8, rested: 2 });
  });

  it('the opponent with no DON!! in the cost area: the cost is still a choice but nothing is rested', () => {
    const g = pos({ leader: S.utaLeader, hand: [EV] }, { costArea: { active: 0, rested: 0 } });
    playFromHand(g, EV);
    drive(g);
    expect(atMain(g, 'p1')).toBe(true);
    expect(don(g, 'p2')).toMatchObject({ active: 0, rested: 0 });
  });
});
