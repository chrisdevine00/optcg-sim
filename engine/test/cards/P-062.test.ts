/** P-062 Hody & Hyouzou (the text of OP06-034). */
import { describe, expect, it } from 'vitest';
import { game, none, pick, PLAIN_BLUE, V } from './helpers.ts';
import { canPick, offered } from './helpers-st37.ts';

const ID = 'P-062';
const A = 'activate';
const start = (life: Parameters<typeof game>[0]['life'] = undefined) =>
  game(
    { leader: PLAIN_BLUE, characters: [ID], ...(life ? { life } : {}) },
    { leader: PLAIN_BLUE, characters: [V.c3, V.c4, V.c5] },
  );
const act = (g: ReturnType<typeof start>) =>
  g.act({ type: 'activate', card: g.find('p1', 'characters', ID), ability: A });
const can = (g: ReturnType<typeof start>) =>
  g.legal().some((a) => a.type === 'activate' && a.card === g.find('p1', 'characters', ID));

describe('P-062 Hody & Hyouzou', () => {
  it('rests up to 1 opposing Character with cost 4 or less, gains +1000 this turn, then adds the top Life card to your hand', () => {
    const g = start();
    act(g);
    expect(offered(g)).toEqual([V.c3, V.c4].sort());
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(g.card(g.find('p2', 'characters', V.c4)).rested).toBe(true);
    expect(g.power(g.find('p1', 'characters', ID))).toBe(7000);
    expect(g.life('p1')).toBe(2);
    expect(g.zone('p1', 'hand')).toHaveLength(1);
  });

  it('"up to 1": the +1000 and the Life add happen even when nobody is rested', () => {
    const g = start();
    act(g);
    none(g);
    expect(g.power(g.find('p1', 'characters', ID))).toBe(7000);
    expect(g.life('p1')).toBe(2);
    expect(g.card(g.find('p2', 'characters', V.c3)).rested).toBe(false);
  });

  it('a Character with cost 5 cannot be chosen', () => {
    const g = start();
    act(g);
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(false);
  });

  it('[Once Per Turn]: not offered a second time', () => {
    const g = start();
    expect(can(g)).toBe(true);
    act(g);
    none(g);
    expect(can(g)).toBe(false);
  });

  it('with no Life card there is nothing to add; the rest and the power still apply', () => {
    const g = start([]);
    act(g);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.power(g.find('p1', 'characters', ID))).toBe(7000);
    expect(g.zone('p1', 'hand')).toHaveLength(0);
    expect(g.card(g.find('p2', 'characters', V.c3)).rested).toBe(true);
  });
});
