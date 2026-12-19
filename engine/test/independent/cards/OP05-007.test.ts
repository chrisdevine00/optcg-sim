/**
 * OP05-007 Sabo (Character, Red, cost 6, 7000, no Counter, Revolutionary Army).
 *
 * Card text: "[On Play] K.O. up to 2 of your opponent's Characters with a total power of 4000 or less."
 * Q&A: current power is what counts (a Character reduced by an effect counts at its reduced power).
 */
import { describe, expect, it } from 'vitest';
import { play } from '../helpers.ts';
import { accept, choose, chooseNone, choices, kind, offered } from './kit.ts';
import { mg, SC, sorted, VAN } from './helpers-op05-ind-g1.ts';

const SABO = 'OP05-007';

function playSabo(o: Record<string, unknown> = {}, m: Record<string, unknown> = {}) {
  const g = mg(SC.dragon, { hand: [SABO], costArea: { active: 6, rested: 0 }, ...m }, o);
  play(g, g.find('p1', 'hand', SABO));
  if (offered(g, 'p1')) accept(g);
  return g;
}

describe('OP05-007 Sabo: [On Play] K.O. up to 2 opposing Characters with a total power of 4000 or less', () => {
  it('K.O.s a single 4000-power Character (Sai)', () => {
    const g = playSabo({ characters: [VAN.sai] });
    choose(g, [g.find('p2', 'characters', VAN.sai)]);
    expect(sorted(g, 'p2', 'characters')).toEqual([]);
    expect(sorted(g, 'p2', 'trash')).toEqual([VAN.sai]);
  });

  it('a 5000-power Character is over the limit and is not offered', () => {
    const g = playSabo({ characters: [VAN.marco, VAN.sai] });
    expect(choices(g)).toEqual([g.find('p2', 'characters', VAN.sai)]);
  });

  it('two Characters whose power totals 4000 can both be K.O.’d (0 + 4000)', () => {
    const g = playSabo({ characters: [SC.tohToh, VAN.sai] });
    choose(g, [g.find('p2', 'characters', SC.tohToh), g.find('p2', 'characters', VAN.sai)]);
    expect(sorted(g, 'p2', 'characters')).toEqual([]);
  });

  it('after picking a 3000 Character, another 3000 Character is over the total and is not offered', () => {
    const g = playSabo({ characters: [VAN.sunny, VAN.komachiyo] });
    const first = [...choices(g)].sort()[0]!;
    g.act({ type: 'pick', choice: first });
    expect(choices(g)).toEqual([]);
  });

  it('after picking a 3000 Character, a 1000-power Character fits (3000 + 1000)', () => {
    const g = playSabo({ characters: [VAN.sunny, SC.queen1] });
    g.act({ type: 'pick', choice: g.find('p2', 'characters', VAN.sunny) });
    expect(choices(g)).toEqual([g.find('p2', 'characters', SC.queen1)]);
  });

  it('"up to 2": never more than 2 Characters, even if the total allows (0 + 0 + 1000)', () => {
    const g = playSabo({ characters: [SC.tohToh, SC.tohToh, SC.queen1] });
    const all = [0, 1, 2].map((n) =>
      n < 2 ? g.find('p2', 'characters', SC.tohToh, n) : g.find('p2', 'characters', SC.queen1),
    );
    for (const c of [...all].sort().slice(0, 2)) g.act({ type: 'pick', choice: c });
    expect(choices(g)).toEqual([]);
  });

  it('"up to": choosing nobody K.O.s nothing', () => {
    const g = playSabo({ characters: [VAN.sai] });
    chooseNone(g);
    expect(sorted(g, 'p2', 'characters')).toEqual([VAN.sai]);
  });

  it('the Leader is never a target, nor are my own Characters', () => {
    const g = playSabo({ characters: [VAN.sai] }, { characters: [VAN.sunny] });
    expect(choices(g)).toEqual([g.find('p2', 'characters', VAN.sai)]);
  });

  it('Q&A: power counted is current power: Koala’s −3000 makes a 4000 and a 3000 Character total 4000', () => {
    const g = mg(
      SC.dragon,
      { hand: [SC.koala, SABO], costArea: { active: 8, rested: 0 } },
      { characters: [VAN.sai, VAN.sunny] },
    );
    play(g, g.find('p1', 'hand', SC.koala));
    if (offered(g, 'p1')) accept(g);
    choose(g, [g.find('p2', 'characters', VAN.sai)]); // 4000 -> 1000
    play(g, g.find('p1', 'hand', SABO));
    if (offered(g, 'p1')) accept(g);
    choose(g, [g.find('p2', 'characters', VAN.sai), g.find('p2', 'characters', VAN.sunny)]);
    expect(sorted(g, 'p2', 'characters')).toEqual([]);
  });

  it('no opposing Character: nothing to choose, Sabo still enters play', () => {
    const g = playSabo();
    expect(kind(g)).toBe('main');
    expect(sorted(g, 'p1', 'characters')).toEqual([SABO]);
  });
});
