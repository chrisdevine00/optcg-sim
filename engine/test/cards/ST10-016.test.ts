/** ST10-016 Gum-Gum Kong Gatling. */
import { describe, expect, it } from 'vitest';
import { dec, endCounter, none, passBlock, pick, play, V } from './helpers.ts';
import { canPick, mk } from './helpers-st1011g1.ts';

const ID = 'ST10-016';
const five = { costArea: { active: 5, rested: 0 } };

describe('ST10-016 Gum-Gum Kong Gatling', () => {
  it('[Main]: K.O. up to 1 opponent Character with 7000 power or less', () => {
    const g = mk({ hand: [ID], ...five }, { characters: [V.c5, V.c6] });
    play(g, ID);
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c6))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c5)]);
    expect(g.zone('p2', 'trash').map((c) => c.card)).toEqual([V.c5]);
  });

  it('"up to 1": may be left empty', () => {
    const g = mk({ hand: [ID], ...five }, { characters: [V.c5] });
    play(g, ID);
    none(g);
    expect(g.zone('p2', 'characters')).toHaveLength(1);
  });

  it('[Trigger]: +1000 power on your Leader until the end of your next turn (QA-ST10 Q13: through your next turn)', () => {
    const g = mk(
      { life: [ID, V.c1, V.c1] },
      { characters: [V.c7] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c7), target: g.leader('p1') });
    passBlock(g);
    endCounter(g);
    g.act({ type: 'trigger', activate: true });
    if (dec(g)?.kind === 'choose') pick(g, [g.leader('p1')]);
    expect(g.power(g.leader('p1'))).toBe(6000);
    g.act({ type: 'endTurn' });
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p1' });
    // Your next turn: still there.
    expect(g.power(g.leader('p1'))).toBe(6000);
    g.act({ type: 'endTurn' });
    expect(dec(g)).toMatchObject({ kind: 'main', player: 'p2' });
    // It ended at the End Phase of your turn.
    expect(g.power(g.leader('p1'))).toBe(5000);
  });

  it('[Trigger]: "up to 1", and only the Leader', () => {
    const g = mk(
      { life: [ID, V.c1, V.c1], characters: [V.c3] },
      { characters: [V.c7] },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c7), target: g.leader('p1') });
    passBlock(g);
    endCounter(g);
    g.act({ type: 'trigger', activate: true });
    if (dec(g)?.kind === 'choose') {
      expect(canPick(g, g.find('p1', 'characters', V.c3))).toBe(false);
      none(g);
    }
    expect(g.power(g.leader('p1'))).toBe(5000);
  });
});
