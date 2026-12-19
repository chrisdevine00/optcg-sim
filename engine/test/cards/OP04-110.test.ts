/** OP04-110 Pound: [Blocker]; [On K.O.] add up to 1 opposing Character with cost 3 or less to the top or bottom of their Life face-up. */
import { describe, expect, it } from 'vitest';
import { none, option, pick, V } from './helpers.ts';
import { canPick } from './helpers-a09g1.ts';
import { koedInBattle } from './helpers-op15g2.ts';
import { mk } from './helpers-a09g1.ts';

const ID = 'OP04-110';
const LEADER = 'ST01-001';
const start = () => koedInBattle(ID, { leader: LEADER }, { characters: [V.c3, V.c4] });

describe('OP04-110 Pound', () => {
  it('has [Blocker]', () => {
    const g = mk({ characters: [ID] });
    expect(g.card(g.find('p1', 'characters', ID)).keywords).toContain('Blocker');
  });

  it('[On K.O.]: adds an opposing cost 3 or less Character to the top of their Life face-up', () => {
    const g = start();
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    option(g, 'top');
    expect(g.zone('p2', 'life')[0]!.card).toBe(V.c3);
    expect(g.zone('p2', 'life')[0]!.faceUp).toBe(true);
  });

  it('the bottom of the Life may be chosen', () => {
    const g = start();
    pick(g, [g.find('p2', 'characters', V.c3)]);
    option(g, 'bottom');
    const life = g.zone('p2', 'life');
    expect(life[life.length - 1]!.card).toBe(V.c3);
    expect(life[life.length - 1]!.faceUp).toBe(true);
  });

  it('"up to 1": may take nothing', () => {
    const g = start();
    none(g);
    expect(g.zone('p2', 'life')).toHaveLength(3);
  });
});
