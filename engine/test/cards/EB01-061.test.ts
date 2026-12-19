/** EB01-061 Mr.2.Bon.Kurei(Bentham). */
import { describe, expect, it } from 'vitest';
import { addMost, don, expectDecision, none, option, pick, play, V } from './helpers.ts';
import { canPick, finishBattle, mk, RED_LEADER } from './helpers-eb01g2.ts';

const ID = 'EB01-061';
const base = { leader: RED_LEADER, costArea: { active: 4, rested: 0 }, donDeck: 6 };

describe('EB01-061 Mr.2.Bon.Kurei(Bentham)', () => {
  it('[On Play] adds 1 DON!! from the DON!! deck, active', () => {
    const g = mk({ ...base, hand: [ID] });
    play(g, ID);
    addMost(g);
    expect(don(g, 'p1')).toMatchObject({ active: 1, rested: 4, deck: 5 }); // cost 4 rested, 1 added active;
  });

  it('[On Play] "up to 1": may add none', () => {
    const g = mk({ ...base, hand: [ID] });
    play(g, ID);
    option(g, '0');
    expect(don(g, 'p1')).toMatchObject({ active: 0, rested: 4, deck: 6 });
    expectDecision(g, 'main', 'p1');
  });

  it("[When Attacking] this Character's base power becomes the selected Character's power this turn", () => {
    const g = mk({ ...base, characters: [ID] }, { characters: [V.c6] });
    g.act({ type: 'attack', attacker: g.find('p1', 'characters', ID), target: g.leader('p2') });
    expect(canPick(g, g.find('p2', 'characters', V.c6))).toBe(true);
    pick(g, [g.find('p2', 'characters', V.c6)]);
    expect(g.power(g.find('p1', 'characters', ID))).toBe(8000);
    finishBattle(g);
    expect(g.power(g.find('p1', 'characters', ID))).toBe(8000); // lasts the turn
  });

  it('QA-EB01 Q25: a selected 5000 Character with 1 DON!! given makes this Character 6000', () => {
    const g = mk(
      { ...base, donDeck: 5, characters: [{ card: ID, don: 1 }] },
      { characters: [V.c3] },
    );
    g.act({ type: 'attack', attacker: g.find('p1', 'characters', ID), target: g.leader('p2') });
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.power(g.find('p1', 'characters', ID))).toBe(6000);
  });

  it('"up to 1": with no selection the power stays 1000', () => {
    const g = mk({ ...base, characters: [ID] }, { characters: [V.c6] });
    g.act({ type: 'attack', attacker: g.find('p1', 'characters', ID), target: g.leader('p2') });
    none(g);
    expect(g.power(g.find('p1', 'characters', ID))).toBe(1000);
  });
});
