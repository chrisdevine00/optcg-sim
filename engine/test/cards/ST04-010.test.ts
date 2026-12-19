/** ST04-010 Who's.Who. QA-ST01-04 Q60 (ledger number; see the scripting doc). */
import { describe, expect, it } from 'vitest';
import { accept, canPick, decline, don, mk, payDon, pick, play, V } from './helpers-st0109g3.ts';
import { dec, game, PLAIN_BLUE } from './helpers.ts';
import { finishBattle } from './helpers-st0109g3.ts';

const ID = 'ST04-010';
const start = () => mk({ hand: [ID] }, { characters: [V.c2, V.c3, V.c4] });
const opp = (g: ReturnType<typeof start>) => g.zone('p2', 'characters').map((c) => c.card);

function toTrigger(g: ReturnType<typeof lifeGame>): void {
  if (dec(g)?.kind === 'block') g.act({ type: 'block', blocker: null });
  if (dec(g)?.kind === 'counter') g.act({ type: 'endCounter' });
}

/** p2 attacks p1's Leader; p1's top Life card is Who's.Who. */
function lifeGame(active: number) {
  const g = game(
    { leader: 'OP01-060', life: [ID, V.c1, V.c1], costArea: { active, rested: 0 } },
    { leader: PLAIN_BLUE, characters: [V.c4, V.c3] },
    { turn: 4, activePlayer: 'p2' },
  );
  g.act({ type: 'attack', attacker: g.find('p2', 'characters', V.c4), target: g.leader('p1') });
  return g;
}

describe("ST04-010 Who's.Who", () => {
  it('[On Play] DON!! -1: K.O.s up to 1 opposing Character with a cost of 3 or less', () => {
    const g = start();
    play(g, ID);
    accept(g);
    payDon(g);
    expect(canPick(g, g.find('p2', 'characters', V.c4))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(opp(g)).toEqual([V.c2, V.c4]);
    expect(don(g, 'p1').deck).toBe(1);
  });

  it('declining the DON!! -1 K.O.s nothing', () => {
    const g = start();
    play(g, ID);
    decline(g);
    expect(opp(g)).toHaveLength(3);
  });

  it('[Trigger] play this card (with DON!! to return the [On Play] can be used)', () => {
    const g = lifeGame(2);
    toTrigger(g);
    g.act({ type: 'trigger', activate: true });
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
    accept(g);
    payDon(g);
    pick(g, [g.find('p2', 'characters', V.c3)]);
    expect(g.zone('p2', 'characters').map((c) => c.card)).toEqual([V.c4]);
    finishBattle(g);
  });

  it('Q60: played by [Trigger] with no DON!! to return, it is on the field and the [On Play] is not offered', () => {
    const g = lifeGame(0);
    toTrigger(g);
    g.act({ type: 'trigger', activate: true });
    expect(g.zone('p1', 'characters').map((c) => c.card)).toEqual([ID]);
    expect(dec(g)?.kind).not.toBe('optional');
    expect(g.zone('p2', 'characters')).toHaveLength(2);
  });
});
