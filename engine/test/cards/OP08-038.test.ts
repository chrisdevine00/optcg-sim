/** OP08-038 We Would Never Sell a Comrade to an Enemy!!!. */
import { describe, expect, it } from 'vitest';
import { accept, decline, dec, pick, play, V } from './helpers.ts';
import { M1, mk, RED, trigStep, choose, canPick } from './helpers-op08g2.ts';
import { koBy } from './helpers-w3s.ts';

const ID = 'OP08-038';
const alive = (g: ReturnType<typeof mk>, c: string) =>
  g.zone('p1', 'characters').some((x) => x.card === c);
const board = () => mk(RED, { hand: [ID, V.c2], characters: [M1, V.c1, V.c3] });

describe('OP08-038 We Would Never Sell a Comrade to an Enemy!!!', () => {
  it("[Main] rest 2 of your Characters: your Characters cannot be K.O.'d by your opponent's effects until the end of the opponent's next turn", () => {
    const g = board();
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'characters', M1), g.find('p1', 'characters', V.c1)]);
    expect(g.card(g.find('p1', 'characters', M1)).rested).toBe(true);
    expect(g.card(g.find('p1', 'characters', V.c3)).rested).toBe(false);
    g.act({ type: 'endTurn' }); // p2's turn: the protection is up (the rested ones stay rested)
    koBy(g, 'p1', V.c3, 'p2');
    koBy(g, 'p1', M1, 'p2');
    expect(alive(g, V.c3)).toBe(true);
    expect(alive(g, M1)).toBe(true);
  });

  it("it is for your opponent's effects only: your own effect still K.O.s", () => {
    const g = board();
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'characters', M1), g.find('p1', 'characters', V.c1)]);
    koBy(g, 'p1', V.c3, 'p1');
    expect(alive(g, V.c3)).toBe(false);
  });

  it('QA-OP08 Q6: a Character played after the Event is not protected; the protection ends after the next opponent turn', () => {
    const g = board();
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'characters', M1), g.find('p1', 'characters', V.c1)]);
    g.act({ type: 'playCard', card: g.find('p1', 'hand', V.c2) });
    koBy(g, 'p1', V.c2, 'p2');
    expect(alive(g, V.c2)).toBe(false);
    g.act({ type: 'endTurn' });
    g.act({ type: 'endTurn' });
    koBy(g, 'p1', V.c3, 'p2');
    expect(alive(g, V.c3)).toBe(false);
  });

  it('the cost may be declined: no protection', () => {
    const g = board();
    play(g, ID);
    decline(g);
    koBy(g, 'p1', V.c3, 'p2');
    expect(alive(g, V.c3)).toBe(false);
  });

  it('needs 2 Characters to rest', () => {
    const g = mk(RED, { hand: [ID], characters: [V.c1] });
    play(g, ID);
    expect(dec(g)?.kind).toBe('optional');
    expect(g.isLegal({ type: 'optional', accept: true, player: 'p1' })).toBe(false); // the cost cannot be paid
    decline(g);
    expect(dec(g)?.kind).toBe('main');
    koBy(g, 'p1', V.c1, 'p2');
    expect(alive(g, V.c1)).toBe(false);
  });

  it('[Trigger]: rest up to 1 opposing Character with cost 3 or less', () => {
    const g = trigStep(ID, {}, [V.c3, V.c4]);
    g.act({ type: 'trigger', activate: true });
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false);
    choose(g, g.find('p2', 'characters', V.c3));
    expect(g.card(g.find('p2', 'characters', V.c3)).rested).toBe(true);
  });
});
