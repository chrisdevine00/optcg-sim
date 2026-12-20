/**
 * ST05-017 Union Armada (Purple Event, cost 2, {FILM}/{The Pirates Fest}).
 * "[Counter] Up to 1 of your {FILM} type Leader or Character cards gains +4000 power during this battle. If that
 *  card is a Character, that Character cannot be K.O.'d during this turn."
 * "[Trigger] Add up to 1 DON!! card from your DON!! deck and set it as active."
 * Official Q&A: the chosen Character is not K.O.'d by an effect or in battle.
 * Scenery: ST05-001 Shanks (FILM Leader, 5000), ST05-007 Gordon (FILM, cost 1, 3000), OP01-023 Marco (not FILM),
 * ST06-012 Garp ([Activate: Main] K.O. cost 4 or less).
 */
import { describe, expect, it } from 'vitest';
import {
  accept,
  act,
  activate,
  at,
  attack,
  chars,
  choose,
  chooseIfAsked,
  dons,
  eventCounterTargets,
  hand,
  kind,
  passBlock,
  pos,
  resolveHits,
  SHANKS,
  option,
  useCounter,
  VN,
  chooseNone,
} from './helpers-st0109-ind-g4.ts';

const U = 'ST05-017';
const GORDON = 'ST05-007';
const GARP = 'ST06-012';

/** p2 attacks `target` of p1 with `attackerCard`; p1 holds Union Armada. Stops in the Counter Step. */
function battle(
  p1chars: (string | { card: string; rested: boolean })[],
  attackerCard: string,
  targetCard: string | null,
) {
  const g = pos(
    { leader: SHANKS, hand: [U], characters: p1chars },
    { characters: [attackerCard, GARP], hand: [VN.c1] },
    'p2',
  );
  const target = targetCard ? at(g, 'p1', 'characters', targetCard) : g.leader('p1');
  attack(g, at(g, 'p2', 'characters', attackerCard), target);
  passBlock(g);
  return { g, target };
}

function armada(g: ReturnType<typeof pos>, on: string) {
  useCounter(g, at(g, 'p1', 'hand', U), on);
  if (kind(g) === 'optional') accept(g);
  chooseIfAsked(g, [on]);
}

describe('ST05-017 Union Armada', () => {
  it('+4000 on the FILM Leader: 5000 becomes 9000 and survives an 8000 attack', () => {
    const { g } = battle([], VN.c6, null);
    armada(g, g.leader('p1'));
    expect(g.card(g.leader('p1')).power).toBe(9000);
    act(g, { type: 'endCounter' });
    expect(g.zone('p1', 'life')).toHaveLength(3);
  });

  it('only {FILM} Leader or Characters are offered: Shanks and Gordon, not Marco', () => {
    const { g } = battle([GORDON, VN.c3], VN.c6, null);
    const targets = eventCounterTargets(g, at(g, 'p1', 'hand', U));
    expect(targets.sort()).toEqual([g.leader('p1'), at(g, 'p1', 'characters', GORDON)].sort());
  });

  it('on a Character: +4000 power during the battle (3000 -> 7000)', () => {
    const { g, target } = battle([{ card: GORDON, rested: true }], VN.c5, GORDON);
    armada(g, target);
    expect(g.card(target).power).toBe(7000);
  });

  it('Q&A: the Character cannot be K.O.d in battle even when the attacker has more power', () => {
    const { g, target } = battle([{ card: GORDON, rested: true }], VN.c8, GORDON);
    armada(g, target);
    act(g, { type: 'endCounter' });
    resolveHits(g);
    expect(chars(g)).toEqual([GORDON]);
  });

  it('the Character is a normal target without Union Armada (control: it is K.O.d by the same attack)', () => {
    const { g } = battle([{ card: GORDON, rested: true }], VN.c8, GORDON);
    act(g, { type: 'endCounter' });
    resolveHits(g);
    expect(chars(g)).toEqual([]);
  });

  it("Q&A: the Character cannot be K.O.'d by an effect for the rest of the turn", () => {
    const { g, target } = battle([GORDON], VN.c6, null);
    armada(g, target);
    act(g, { type: 'endCounter' });
    resolveHits(g);
    activate(g, at(g, 'p2', 'characters', GARP));
    choose(g, [at(g, 'p2', 'hand', VN.c1)]);
    if (kind(g) === 'choose') {
      if (g.legal().some((a) => a.type === 'pick' && a.choice === target)) choose(g, [target]);
      else chooseNone(g);
    }
    expect(chars(g)).toEqual([GORDON]);
  });

  it('the Leader gets no K.O. protection effect, only the power (+4000) that ends with the battle', () => {
    const { g } = battle([], VN.c6, null);
    armada(g, g.leader('p1'));
    act(g, { type: 'endCounter' });
    resolveHits(g);
    expect(g.card(g.leader('p1')).power).toBe(5000);
  });

  it('the +4000 on a Character ends with the battle (back to 3000)', () => {
    const { g, target } = battle([{ card: GORDON, rested: true }], VN.c5, GORDON);
    armada(g, target);
    act(g, { type: 'endCounter' });
    resolveHits(g);
    expect(g.card(target).power).toBe(3000);
  });

  it('[Trigger]: adds 1 DON!! from the DON!! deck, set as active', () => {
    const g = pos(
      { leader: SHANKS, life: [U, VN.c1, VN.c1], costArea: { active: 4, rested: 2 } },
      { characters: [VN.c3] },
      'p2',
    );
    const before = dons(g, 'p1');
    attack(g, at(g, 'p2', 'characters', VN.c3), g.leader('p1'));
    passBlock(g);
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    option(g, '1'); // "up to 1": the engine asks how many
    const after = dons(g, 'p1');
    expect(after.active).toBe(before.active + 1);
    expect(after.deck).toBe(before.deck - 1);
    expect(hand(g)).toEqual([]);
  });
});
