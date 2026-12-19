/** OP06-039 You Ain't Even Worth Killing Time!! */
import { describe, expect, it } from 'vitest';
import { dec, expectDecision, none, option, pick, play, V } from './helpers.ts';
import { canPick, damageGame, mk, RED_LEADER } from './helpers-op06g2.ts';

const ID = 'OP06-039';
const R = (card: string) => ({ card, rested: true });
const opp = () => ({ characters: [V.c6, V.c7, R(V.c5), R(V.c6)] });

describe("OP06-039 You Ain't Even Worth Killing Time!!", () => {
  it('[Main] mode 1: rests up to 1 opponent Character with a cost of 6 or less', () => {
    const g = mk({ hand: [ID] }, opp());
    play(g, ID);
    const d = expectDecision(g, 'choose', 'p1');
    expect(d.options).toHaveLength(2);
    option(g, d.options![0]!.id);
    expect(canPick(g, g.find('p2', 'characters', V.c7))).toBe(false);
    pick(g, [g.find('p2', 'characters', V.c6)]);
    expect(g.card(g.find('p2', 'characters', V.c6)).rested).toBe(true);
    expect(g.zone('p2', 'characters')).toHaveLength(4);
  });

  it('[Main] mode 2: K.O.s up to 1 rested opponent Character with a cost of 6 or less', () => {
    const g = mk({ hand: [ID] }, opp());
    play(g, ID);
    const d = expectDecision(g, 'choose', 'p1');
    option(g, d.options![1]!.id);
    // Only the rested ones: the active cost 6 and 7 Characters are not candidates.
    expect(g.legal().filter((a) => a.type === 'pick')).toHaveLength(2);
    pick(g, [g.find('p2', 'characters', V.c6, 1)]);
    expect(g.zone('p2', 'characters')).toHaveLength(3);
  });

  it('"up to 1": either mode may pick nothing', () => {
    const g = mk({ hand: [ID] }, opp());
    play(g, ID);
    option(g, dec(g)!.options![1]!.id);
    none(g);
    expect(g.zone('p2', 'characters')).toHaveLength(4);
  });

  it("[Trigger] activates this card's [Main] effect", () => {
    const g = damageGame(ID, { leader: RED_LEADER }, { characters: [V.c6] });
    g.act({ type: 'trigger', activate: true });
    const d = expectDecision(g, 'choose', 'p1');
    expect(d.options).toHaveLength(2);
    option(g, d.options![0]!.id);
    pick(g, [g.find('p2', 'characters', V.c6)]);
    expect(g.card(g.find('p2', 'characters', V.c6)).rested).toBe(true);
  });
});
