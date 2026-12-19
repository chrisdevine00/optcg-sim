/**
 * OP07-029 Basil Hawkins (Character, Green, cost 6, 7000, Slash, Hawkins Pirates / Supernovas).
 *
 * Card text (cards/data):
 *   "If your Leader has the [Supernovas] type, this Character gains [Blocker]. [Once Per Turn] If
 *    this Character would be removed from the field by your opponent's effect, you may rest 1 of
 *    your opponent's Characters instead."
 *
 * Rulings: QA OP07-029 Q12 (no active opposing Character: the replacement cannot be used), Q33
 * (OP07-091 reading, same shape: a Character that cannot be rested cannot be chosen); CR 8-1-3-4:
 * a replacement applies only if its action can be done in full.
 */
import { describe, expect, it } from 'vitest';
import { act, attack, blockers, decision, endTurn, noDefence } from '../helpers.ts';
import {
  accept,
  chooseIfAsked,
  choices,
  decider,
  decline,
  kind,
  myTurn,
  offered,
  settleYes,
  theirTurn,
} from './kit.ts';
import { CARD, LEAD, RED, rested, side, VAN } from './helpers-op07-ind-g5.ts';

const GRN = VAN.sunny;

/** p2's turn: p1 (`leader`) has Hawkins and `p1chars`; p2 has `oppChars` and `burn` Events. */
function koGame(opts: {
  leader?: string;
  p1chars?: string[];
  oppChars?: string[];
  burns?: number;
}) {
  return theirTurn(
    side(opts.leader ?? CARD.kid, GRN, { characters: opts.p1chars ?? [CARD.hawkins] }),
    side(CARD.yellowLuffy, RED, {
      characters: opts.oppChars ?? [VAN.marco, VAN.sai],
      hand: Array.from({ length: opts.burns ?? 1 }, () => CARD.gatling),
      costArea: { active: 10, rested: 0 },
    }),
  );
}

/** p2 plays one Burn Blade on Hawkins. Leaves any decision of p1 pending. */
function burnHawkins(g: ReturnType<typeof koGame>) {
  act(g, { type: 'playCard', card: g.find('p2', 'hand', CARD.gatling) });
  const hawkins = g.find('p1', 'characters', CARD.hawkins);
  for (let i = 0; i < 8 && decider(g) === 'p2'; i++) {
    if (kind(g) === 'optional') act(g, { type: 'optional', accept: true });
    else if (kind(g) === 'choose') {
      const pick = g.legal().find((a) => a.type === 'pick' && a.choice === hawkins);
      if (pick) g.act(pick);
      else if (g.legal().some((a) => a.type === 'done')) act(g, { type: 'done' });
      else break;
    } else break;
  }
  return hawkins;
}

const onField = (g: ReturnType<typeof koGame>, id: string) =>
  g.zone('p1', 'characters').some((c) => c.instance === id);

describe('OP07-029 Basil Hawkins: [Blocker] with a {Supernovas} Leader', () => {
  it('with a Supernovas Leader (Kid) it can block', () => {
    const g = koGame({});
    attack(g, g.find('p2', 'characters', VAN.marco), g.leader('p1'));
    expect(blockers(g)).toEqual([g.find('p1', 'characters', CARD.hawkins)]);
  });

  it('without a Supernovas Leader (Crocodile) it has no [Blocker]', () => {
    const g = koGame({ leader: CARD.croc });
    attack(g, g.find('p2', 'characters', VAN.marco), g.leader('p1'));
    expect(blockers(g)).toEqual([]);
  });
});

describe('OP07-029 Basil Hawkins: [Once Per Turn] replace removal by an opponent’s effect with resting an opposing Character', () => {
  it('happy path: Burn Blade would K.O. it; you accept, it stays, and 1 opposing Character is rested', () => {
    const g = koGame({});
    const hawkins = burnHawkins(g);
    expect(offered(g, 'p1')).toBe(true);
    accept(g);
    chooseIfAsked(g, [g.find('p2', 'characters', VAN.marco)]);
    expect(onField(g, hawkins)).toBe(true);
    const rest = g.zone('p2', 'characters').filter((c) => c.rested);
    expect(rest).toHaveLength(1);
    expect(g.zone('p1', 'trash')).toHaveLength(0);
  });

  it('you choose which opposing Character is rested (both active ones are offered)', () => {
    const g = koGame({});
    burnHawkins(g);
    accept(g);
    if (kind(g) === 'choose') {
      expect(choices(g).sort()).toEqual(
        g
          .zone('p2', 'characters')
          .map((c) => c.instance)
          .sort(),
      );
      const sai = g.find('p2', 'characters', VAN.sai);
      act(g, { type: 'pick', choice: sai });
      expect(g.card(sai).rested).toBe(true);
      expect(g.card(g.find('p2', 'characters', VAN.marco)).rested).toBe(false);
    }
  });

  it('"you may": declining lets the K.O. happen and rests nothing', () => {
    const g = koGame({});
    const hawkins = burnHawkins(g);
    expect(offered(g, 'p1')).toBe(true);
    decline(g);
    expect(onField(g, hawkins)).toBe(false);
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([CARD.hawkins]);
    expect(g.zone('p2', 'characters').every((c) => !c.rested)).toBe(true);
  });

  it('Q12: with no active opposing Character the replacement is not offered and Hawkins is K.O.’d', () => {
    const g = koGame({ oppChars: [rested(VAN.marco)] });
    const hawkins = burnHawkins(g);
    expect(decision(g)?.kind).not.toBe('optional');
    settleYes(g, 'p1');
    expect(onField(g, hawkins)).toBe(false);
  });

  it('Q33: an opposing Character that cannot be rested does not count (Kuma’s “cannot be rested”)', () => {
    // p1's turn: Kuma (OP15-029) makes p2's only Character unable to be rested until p2's End Phase.
    const g = myTurn(
      side(CARD.kid, GRN, {
        hand: ['OP15-029'],
        characters: [CARD.hawkins],
        costArea: { active: 5, rested: 0 },
      }),
      side(LEAD.luffy, RED, {
        characters: [VAN.marco],
        hand: [CARD.gatling],
        costArea: { active: 10, rested: 0 },
      }),
    );
    act(g, { type: 'playCard', card: g.find('p1', 'hand', 'OP15-029') });
    chooseIfAsked(g, [g.find('p2', 'characters', VAN.marco)]);
    settleYes(g, 'p1');
    endTurn(g);
    expect(decision(g)).toMatchObject({ kind: 'main', player: 'p2' });
    const hawkins = burnHawkins(g as unknown as ReturnType<typeof koGame>);
    expect(decision(g)?.kind).not.toBe('optional');
    settleYes(g, 'p1');
    expect(onField(g as unknown as ReturnType<typeof koGame>, hawkins)).toBe(false);
  });

  it('[Once Per Turn]: a second removal by an opponent’s effect in the same turn is not replaced', () => {
    const g = koGame({ oppChars: [VAN.marco, VAN.sai, VAN.hajrudin], burns: 2 });
    const hawkins = burnHawkins(g);
    accept(g);
    chooseIfAsked(g, [g.find('p2', 'characters', VAN.marco)]);
    expect(onField(g, hawkins)).toBe(true);
    expect(decider(g)).toBe('p2');
    burnHawkins(g);
    expect(decider(g)).not.toBe('p1');
    expect(onField(g, hawkins)).toBe(false);
  });

  it('only an opponent’s effect counts: a K.O. in battle is not replaced', () => {
    const g = theirTurn(
      side(CARD.kid, GRN, { characters: [rested(CARD.hawkins)] }),
      side(LEAD.luffy, RED, { characters: [VAN.littleOars, VAN.marco] }),
    );
    const hawkins = g.find('p1', 'characters', CARD.hawkins);
    attack(g, g.find('p2', 'characters', VAN.littleOars), hawkins);
    noDefence(g);
    expect(onField(g, hawkins)).toBe(false);
    expect(g.card(g.find('p2', 'characters', VAN.marco)).rested).toBe(false);
  });
});
