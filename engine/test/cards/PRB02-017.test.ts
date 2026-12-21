/** PRB02-017 Boa Hancock. */
import { describe, expect, it } from 'vitest';
import { accept, decline, expectDecision, none, pick, play, V } from './helpers.ts';
import { canPick, game, PLAIN_BLUE } from './helpers-op07g1.ts';
import { BLACK_LEADER } from './helpers-op07g1.ts';

const ID = 'PRB02-017';

const start = (p2: Parameters<typeof game>[1]) =>
  game({ leader: BLACK_LEADER, hand: [ID, ID, V.c1], costArea: { active: 10, rested: 0 } }, p2);

describe('PRB02-017 Boa Hancock', () => {
  it('[On Play] trash 1 card with a [Trigger]: a rested opposing Leader cannot attack', () => {
    const g = start({ leader: { card: PLAIN_BLUE, rested: true }, characters: [V.c3] });
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', ID)]); // the other copy has a [Trigger]
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([ID]);
    expect(canPick(g, g.leader('p2'))).toBe(true);
    pick(g, [g.leader('p2')]);
    expect(g.card(g.leader('p2')).cannotAttack).toBe(true);
    expect(g.card(g.find('p2', 'characters', V.c3)).cannotAttack).toBeFalsy();
  });

  it('QA-PRB02 Q10: an active opposing Character may be chosen; the active Leader may not', () => {
    const g = start({ leader: PLAIN_BLUE, characters: [V.c3] });
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', ID)]);
    expect(canPick(g, g.leader('p2'))).toBe(false);
    expect(canPick(g, g.find('p2', 'characters', V.c3))).toBe(true);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.card(g.find('p2', 'characters', V.c3)).cannotAttack).toBe(true);
  });

  it('"up to 1": a Character named [Monkey.D.Luffy] cannot be chosen; nothing may be chosen', () => {
    const luffy = 'P-022'; // a vanilla Character named [Monkey.D.Luffy]
    const g = start({ leader: PLAIN_BLUE, characters: [luffy, V.c3] });
    play(g, ID);
    accept(g);
    pick(g, [g.find('p1', 'hand', ID)]);
    expect(canPick(g, g.find('p2', 'characters', luffy))).toBe(false);
    none(g);
    expect(g.card(g.find('p2', 'characters', V.c3)).cannotAttack).toBeFalsy();
  });

  it('the cost needs a card with a [Trigger]: a hand with none cannot pay it', () => {
    const g = game(
      { leader: BLACK_LEADER, hand: [ID, V.c1], costArea: { active: 10, rested: 0 } },
      { leader: PLAIN_BLUE, characters: [V.c3] },
    );
    play(g, ID);
    decline(g); // "You can't pay its cost": the only answer is no
    expectDecision(g, 'main', 'p1');
    expect(g.zone('p1', 'trash')).toHaveLength(0);
  });

  it('declining the cost does nothing', () => {
    const g = start({ leader: PLAIN_BLUE, characters: [V.c3] });
    play(g, ID);
    decline(g);
    expect(g.zone('p1', 'trash')).toHaveLength(0);
    expect(g.card(g.find('p2', 'characters', V.c3)).cannotAttack).toBeFalsy();
  });

  it('[Trigger]: K.O. up to 1 opposing Character with a cost of 4 or less', () => {
    const g = game(
      { leader: PLAIN_BLUE, life: [ID, V.c1] },
      { leader: BLACK_LEADER, characters: [V.c4, V.c5], costArea: { active: 10, rested: 0 } },
      { turn: 4, activePlayer: 'p2' },
    );
    g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c5), target: g.leader('p1') });
    g.act({ type: 'block', blocker: null });
    g.act({ type: 'endCounter' });
    g.act({ type: 'trigger', activate: true });
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(true);
    expect(canPick(g, g.find('p2', 'characters', V.c5))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c4)]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c5]);
  });
});
