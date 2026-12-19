/**
 * OP07-031 Bartolomeo (Character, Green, cost 3, 4000, Counter +1000, Supernovas / Barto Club).
 *
 * Card text (cards/data):
 *   "[Blocker] ... [Your Turn] [Once Per Turn] If a Character is rested by your effect, draw 1
 *    card and trash 1 card from your hand."
 *
 * Rulings: QA OP07-031 Q13: resting your own Character to pay "[Activate: Main] Rest this
 * Character:" (OP08-032 Milky) activates Bartolomeo. Own effects only; an attack's rest is not an effect.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, blockers, decision, endTurn, noDefence } from '../helpers.ts';
import { activate, decider, kind, myTurn, settleYes, theirTurn } from './kit.ts';
import { CARD, LEAD, RED, side, VAN } from './helpers-op07-ind-g5.ts';

const GRN = VAN.sunny; // filler only

/** p1 (Carrot, Minks) with Bartolomeo, Milky x2 and `hand`; p2 has an active Marco (cost 3). */
function game(opts: { hand?: string[]; extra?: string[]; oppChars?: string[] } = {}) {
  return myTurn(
    side(CARD.carrot, GRN, {
      hand: opts.hand ?? [VAN.komachiyo],
      characters: [CARD.barto, ...(opts.extra ?? [])],
      costArea: { active: 5, rested: 0 },
    }),
    side(LEAD.luffy, RED, { characters: opts.oppChars ?? [VAN.marco] }),
  );
}

function playUsopp(g: ReturnType<typeof game>) {
  act(g, { type: 'playCard', card: g.find('p1', 'hand', CARD.usoppRest) });
  settleYes(g, 'p1');
}

describe('OP07-031 Bartolomeo: [Blocker]; [Your Turn] [Once Per Turn] a Character rested by your effect: draw 1, trash 1', () => {
  it('[Blocker]: it can be chosen to block an attack on the Leader', () => {
    const g = theirTurn(
      side(CARD.carrot, GRN, { characters: [CARD.barto] }),
      side(LEAD.luffy, RED, { characters: [VAN.marco] }),
    );
    attack(g, g.find('p2', 'characters', VAN.marco), g.leader('p1'));
    expect(blockers(g)).toEqual([g.find('p1', 'characters', CARD.barto)]);
  });

  it('your effect rests an opponent’s Character (ST29-002 Usopp): draw 1 then trash 1 from hand', () => {
    const g = game({ hand: [CARD.usoppRest, VAN.komachiyo] });
    const marco = g.find('p2', 'characters', VAN.marco);
    const deckBefore = g.zone('p1', 'deck').length;
    playUsopp(g);
    expect(g.card(marco).rested).toBe(true);
    expect(g.zone('p1', 'deck')).toHaveLength(deckBefore - 1);
    // hand: Komachiyo + 1 drawn - 1 trashed = 1; the trash holds the discarded card.
    expect(g.zone('p1', 'hand')).toHaveLength(1);
    expect(g.zone('p1', 'trash')).toHaveLength(1);
  });

  it('Q13: resting your own Character to pay an [Activate: Main] cost (Milky) activates it', () => {
    const g = game({ extra: [CARD.milky] });
    const milky = g.find('p1', 'characters', CARD.milky);
    const deckBefore = g.zone('p1', 'deck').length;
    activate(g, milky);
    settleYes(g, 'p1');
    expect(g.card(milky).rested).toBe(true);
    expect(g.zone('p1', 'deck')).toHaveLength(deckBefore - 1);
    expect(g.zone('p1', 'trash')).toHaveLength(1);
    expect(g.zone('p1', 'hand')).toHaveLength(1);
  });

  it('[Once Per Turn]: a second rest by your effect in the same turn draws nothing more', () => {
    const g = game({ extra: [CARD.milky, CARD.milky] });
    const [m1, m2] = g
      .zone('p1', 'characters')
      .filter((c) => c.card === CARD.milky)
      .map((c) => c.instance);
    const deckBefore = g.zone('p1', 'deck').length;
    activate(g, m1!);
    settleYes(g, 'p1');
    expect(g.zone('p1', 'deck')).toHaveLength(deckBefore - 1);
    activate(g, m2!);
    settleYes(g, 'p1');
    expect(g.card(m2!).rested).toBe(true);
    expect(g.zone('p1', 'deck')).toHaveLength(deckBefore - 1);
    expect(g.zone('p1', 'trash')).toHaveLength(1);
  });

  it('[Once Per Turn] resets: it works again on the next of your turns', () => {
    const g = game({ extra: [CARD.milky] });
    activate(g, g.find('p1', 'characters', CARD.milky));
    settleYes(g, 'p1');
    expect(g.zone('p1', 'trash')).toHaveLength(1);
    endTurn(g);
    endTurn(g);
    expect(decision(g)).toMatchObject({ kind: 'main', player: 'p1' });
    const deckBefore = g.zone('p1', 'deck').length;
    const handBefore = g.zone('p1', 'hand').length;
    activate(g, g.find('p1', 'characters', CARD.milky));
    settleYes(g, 'p1');
    expect(g.zone('p1', 'deck')).toHaveLength(deckBefore - 1);
    expect(g.zone('p1', 'hand')).toHaveLength(handBefore);
    expect(g.zone('p1', 'trash')).toHaveLength(2);
  });

  it('a Character resting to attack is not "rested by an effect": no draw', () => {
    const g = game({ extra: [VAN.marco] });
    const deckBefore = g.zone('p1', 'deck').length;
    attack(g, g.find('p1', 'characters', VAN.marco), g.leader('p2'));
    noDefence(g);
    expect(g.zone('p1', 'deck')).toHaveLength(deckBefore);
    expect(g.zone('p1', 'trash')).toHaveLength(0);
  });

  it('[Your Turn] only: an opponent’s effect resting your Character on their turn draws nothing', () => {
    const g = theirTurn(
      side(CARD.carrot, GRN, { characters: [CARD.barto, VAN.marco], hand: [VAN.komachiyo] }),
      side(LEAD.luffy, RED, { hand: [CARD.usoppRest], costArea: { active: 3, rested: 0 } }),
    );
    const deckBefore = g.zone('p1', 'deck').length;
    act(g, { type: 'playCard', card: g.find('p2', 'hand', CARD.usoppRest) });
    // p2 may be asked for the target; pick p1's Marco if so.
    for (let i = 0; i < 6 && decider(g) === 'p2' && kind(g) === 'choose'; i++) {
      const pick = g
        .legal()
        .find((a) => a.type === 'pick' && a.choice === g.find('p1', 'characters', VAN.marco));
      if (pick) g.act(pick);
      else if (g.legal().some((a) => a.type === 'done')) act(g, { type: 'done' });
      else g.act(g.legal().find((a) => a.type === 'pick')!);
    }
    expect(g.zone('p1', 'deck')).toHaveLength(deckBefore);
    expect(g.zone('p1', 'trash')).toHaveLength(0);
  });

  it('with no card in hand the draw still happens first, then the 1 card trashed is the drawn one', () => {
    const g = game({ hand: [], extra: [CARD.milky] });
    activate(g, g.find('p1', 'characters', CARD.milky));
    settleYes(g, 'p1');
    expect(g.zone('p1', 'hand')).toHaveLength(0);
    expect(g.zone('p1', 'trash')).toHaveLength(1);
  });

  it('control: without a Bartolomeo on the field, Milky’s rest draws nothing', () => {
    const g = myTurn(
      side(CARD.carrot, GRN, { hand: [VAN.komachiyo], characters: [CARD.milky] }),
      side(LEAD.luffy, RED),
    );
    const deckBefore = g.zone('p1', 'deck').length;
    activate(g, g.find('p1', 'characters', CARD.milky));
    settleYes(g, 'p1');
    expect(g.zone('p1', 'deck')).toHaveLength(deckBefore);
  });
});
