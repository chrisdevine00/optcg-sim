/**
 * OP08-075 Candy Maiden (Event, Purple, cost 1, type Big Mom Pirates).
 *
 * Card text: "[Main] DON!! −1 (You may return the specified number of DON!! cards from your field to
 * your DON!! deck.): Rest up to 1 of your opponent's Characters with a cost of 2 or less. Then,
 * turn all of your Life cards face-down." [Trigger] "Add up to 1 DON!! card from your DON!! deck
 * and set it as active."
 */
import { describe, expect, it } from 'vitest';
import type { PlayerSpec } from '@optcg/engine';
import { act, attack, decision, play } from '../helpers.ts';
import {
  accept,
  choiceCards,
  choose,
  chooseNone,
  decline,
  donOf,
  kind,
  LEAD,
  myTurn,
  offered,
  payDon,
  RED,
  settleYes,
  side,
  theirTurn,
} from './kit.ts';
import { LD, NO, trashOf } from './helpers-op08-ind-g3.ts';

const CANDY = 'OP08-075';
const UP = (c: string) => ({ card: c, faceUp: true });

function game(p1: Partial<PlayerSpec> = {}) {
  const g = myTurn(
    side(LD.kaido, NO.gordon1, {
      hand: [CANDY],
      life: [UP(NO.gordon1), UP(NO.gordon1), NO.gordon1, UP(NO.gordon1)],
      costArea: { active: 2, rested: 0 },
      ...p1,
    }),
    side(LEAD.luffy, RED, { characters: [NO.sunny1, NO.sai2, NO.yamakaji3] }),
  );
  play(g, g.find('p1', 'hand', CANDY));
  return g;
}
function use(g: ReturnType<typeof game>) {
  if (offered(g, 'p1')) accept(g);
  payDon(g, 1);
}

describe('OP08-075 Candy Maiden: [Main] DON!! −1: rest an opposing cost <= 2 Character, then turn all your Life face-down', () => {
  it('happy path: a cost-2 Character is rested and every Life card of yours is face-down', () => {
    const g = game();
    use(g);
    const sai = g.find('p2', 'characters', NO.sai2);
    choose(g, [sai]);
    expect(g.card(sai).rested).toBe(true);
    expect(g.zone('p1', 'life').every((c) => !c.faceUp)).toBe(true);
    expect(donOf(g, 'p1').deck).toBe(9);
    expect(trashOf(g)).toEqual([CANDY]);
  });

  it('cost limit: cost 1 and 2 Characters are offered, the cost-3 Character is not', () => {
    const g = game();
    use(g);
    expect(choiceCards(g).sort()).toEqual([NO.sunny1, NO.sai2].sort());
  });

  it('"up to 1": only the chosen Character is rested', () => {
    const g = game();
    use(g);
    choose(g, [g.find('p2', 'characters', NO.sunny1)]);
    expect(g.card(g.find('p2', 'characters', NO.sai2)).rested).toBe(false);
  });

  it('"Then": choosing no Character still turns all your Life cards face-down', () => {
    const g = game();
    use(g);
    chooseNone(g);
    expect(g.zone('p1', 'life').every((c) => !c.faceUp)).toBe(true);
    expect(g.life('p1')).toBe(4);
  });

  it('all Life cards are turned, not only the top one; the Life count does not change', () => {
    const g = game();
    use(g);
    choose(g, [g.find('p2', 'characters', NO.sai2)]);
    expect(g.life('p1')).toBe(4);
    expect(g.zone('p1', 'life').filter((c) => c.faceUp)).toHaveLength(0);
  });

  it('"DON!! −1": declining the cost does nothing: no rest, Life stays face-up', () => {
    const g = game();
    if (offered(g, 'p1')) decline(g);
    expect(g.zone('p1', 'life').filter((c) => c.faceUp)).toHaveLength(3);
    expect(g.card(g.find('p2', 'characters', NO.sai2)).rested).toBe(false);
    expect(kind(g)).toBe('main');
  });

  it('only the opponent’s Characters can be rested, not your own', () => {
    const g = game({ characters: [NO.sterry2] });
    use(g);
    expect(choiceCards(g)).not.toContain(NO.sterry2);
  });

  it('[Trigger]: revealed from Life, it adds 1 DON!! from the DON!! deck, active', () => {
    const g = theirTurn(
      side(LD.kaido, NO.gordon1, {
        life: [CANDY, NO.gordon1, NO.gordon1],
        costArea: { active: 2, rested: 0 },
      }),
      side(LEAD.luffy, RED),
    );
    attack(g, g.leader('p2'), g.leader('p1'));
    act(g, { type: 'block', blocker: null });
    act(g, { type: 'endCounter' });
    expect(decision(g)).toMatchObject({ kind: 'trigger', player: 'p1' });
    act(g, { type: 'trigger', activate: true });
    settleYes(g, 'p1');
    expect(donOf(g, 'p1')).toMatchObject({ active: 3, rested: 0, deck: 7 });
  });
});
