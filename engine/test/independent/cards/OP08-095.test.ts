/**
 * OP08-095 Iron Body Fang Flash (Black Event, cost 2).
 * "[Main] If you have 10 or more cards in your trash, up to 1 of your Characters gains +2000 power
 *  until the end of your opponent's next turn."
 * "[Trigger] Up to 1 of your Leader or Character cards gains +2000 power during this turn."
 */
import { describe, expect, it } from 'vitest';
import { act, play } from '../helpers.ts';
import {
  choices,
  choose,
  drive,
  fill,
  kind,
  mine,
  theirs,
  triggerHit,
  V,
} from './helpers-op08-ind-g4.ts';

const IBFF = 'OP08-095';

function game(trashN: number) {
  const g = mine({ hand: [IBFF], characters: [V.c3], trash: fill(V.sunny, trashN) });
  play(g, g.find('p1', 'hand', IBFF));
  return g;
}
const marco = (g: ReturnType<typeof game>) => g.find('p1', 'characters', V.c3);

describe('OP08-095 Iron Body Fang Flash: [Main] with 10+ trash cards, +2000 power to a Character; [Trigger] +2000 to Leader or Character', () => {
  it('10 cards in the trash: a Character gains +2000 power', () => {
    const g = game(10);
    choose(g, [marco(g)]);
    expect(g.power(marco(g))).toBe(7000);
  });

  it('more than 10 cards in the trash works too', () => {
    const g = game(14);
    choose(g, [marco(g)]);
    expect(g.power(marco(g))).toBe(7000);
  });

  it('CR 8-4-2: the Event is trashed before it resolves, so 9 other cards plus the Event make 10', () => {
    const g = game(9);
    choose(g, [marco(g)]);
    expect(g.power(marco(g))).toBe(7000);
  });

  it('well under 10 (8) cards in the trash: no choice is offered and nothing changes', () => {
    const g = game(8);
    expect(kind(g)).toBe('main');
    expect(g.power(marco(g))).toBe(5000);
  });

  it('only Characters can be chosen for the [Main] effect, not the Leader', () => {
    const g = game(10);
    expect(choices(g)).toEqual([marco(g)]);
  });

  it('"up to 1": may choose nothing', () => {
    const g = game(10);
    drive(g, 'p1');
    expect(g.power(marco(g))).toBe(5000);
  });

  it('lasts through the opponent’s next turn', () => {
    const g = game(10);
    choose(g, [marco(g)]);
    g.act({ type: 'endTurn' });
    expect(g.power(marco(g))).toBe(7000);
  });

  it('is gone after the end of the opponent’s next turn', () => {
    const g = game(10);
    choose(g, [marco(g)]);
    g.act({ type: 'endTurn' });
    g.act({ type: 'endTurn' });
    expect(g.decider).toBe('p1');
    expect(g.power(marco(g))).toBe(5000);
  });

  it('[Trigger]: works with an empty trash and may give the Leader +2000 power during this turn', () => {
    const g = triggerHit({ life: [IBFF, V.gordon, V.gordon, V.gordon], characters: [V.c3] });
    expect(kind(g)).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    expect(choices(g)).toContain(g.leader('p1'));
    expect(choices(g)).toContain(g.find('p1', 'characters', V.c3));
    choose(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(7000);
  });

  it('[Trigger]: a Character can be chosen too', () => {
    const g = triggerHit({ life: [IBFF, V.gordon, V.gordon, V.gordon], characters: [V.c3] });
    act(g, { type: 'trigger', activate: true });
    choose(g, [g.find('p1', 'characters', V.c3)]);
    expect(g.power(g.find('p1', 'characters', V.c3))).toBe(7000);
    void theirs;
  });
});
