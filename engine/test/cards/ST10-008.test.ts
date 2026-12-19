/** ST10-008 Shachi & Penguin. */
import { describe, expect, it } from 'vitest';
import { addMost, dec, don, pick, V } from './helpers.ts';
import { mk, plant } from './helpers-st1011g1.ts';

const ID = 'ST10-008';
/** Played by an effect (no cost paid), so the DON!! count is whatever the position has. */
const playByEffect = (g: ReturnType<typeof mk>) => {
  plant(g, 'p1', { play: { what: { from: 'hand', owner: 'you', pick: { exactly: 1 } } } });
  pick(g, [g.find('p1', 'hand', ID)]);
};
const withDon = (n: number) => mk({ hand: [ID], costArea: { active: n, rested: 0 } });

describe('ST10-008 Shachi & Penguin', () => {
  it('[On Play]: with 3 or fewer DON!! on your field, add up to 2 DON!! and rest them', () => {
    const g = withDon(3);
    playByEffect(g);
    addMost(g);
    expect(don(g, 'p1')).toMatchObject({ active: 3, rested: 2, deck: 5 });
  });

  it('with 0 DON!! it works too', () => {
    const g = withDon(0);
    playByEffect(g);
    addMost(g);
    expect(don(g, 'p1')).toMatchObject({ rested: 2 });
  });

  it('with 4 or more DON!! on your field nothing is added', () => {
    const g = withDon(4);
    playByEffect(g);
    expect(don(g, 'p1')).toMatchObject({ active: 4, rested: 0 });
  });

  it('"up to 2": 1 or none may be added', () => {
    const g = withDon(2);
    playByEffect(g);
    expect(dec(g)!.options!.map((o) => o.label)).toEqual(['2 DON!!', '1 DON!!', 'None']);
  });

  it('R4: DON!! given to a Character counts as on the field', () => {
    const g = mk({
      hand: [ID],
      costArea: { active: 2, rested: 0 },
      characters: [{ card: V.c1, don: 2 }],
    });
    playByEffect(g);
    expect(don(g, 'p1').rested).toBe(0);
  });
});
