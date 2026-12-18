/**
 * OP08-039 Zou (Stage, Green, cost 3, {Animal}).
 *
 * Card text: "[Activate: Main] You may rest this Stage: If your Leader has the [Minks] type, set up to 1 of
 * your DON!! cards as active.
 * [End of Your Turn] Set up to 1 of your [Minks] type Characters as active."
 *
 * Rules: resting the Stage is the cost, paid whether or not the "If" holds (CR 8-3-1, 8-3-3); the DON!!
 * part needs a {Minks} Leader, the [End of Your Turn] part has no Leader condition (QA-OP08 Q7); "up to 1"
 * may pick none (CR 8-4-4-1); [End of Your Turn] happens at the end of the owner's own turn.
 */
import { describe, expect, it } from 'vitest';
import {
  CH,
  LD,
  V,
  activate,
  canActivate,
  choiceCards,
  decision,
  donOf,
  drive,
  endTurn,
  kind,
  mine,
  restedChar,
  settleYes,
  act,
  theirs,
} from './helpers-op08-ind-g2.ts';

const ZOU = 'OP08-039';

function game(
  leader: string = LD.minks,
  chars: (string | { card: string; rested?: boolean })[] = [],
  spec: Parameters<typeof mine>[1] = {},
) {
  return mine(leader, {
    stage: ZOU,
    characters: chars,
    costArea: { active: 3, rested: 2 },
    ...spec,
  });
}
const stage = (g: ReturnType<typeof game>) => g.find('p1', 'stage', ZOU);

describe('OP08-039 Zou: [Activate: Main] rest this Stage: Minks Leader: set up to 1 DON!! as active; [End of Your Turn] set up to 1 Minks Character as active', () => {
  it('activate, happy path: one rested DON!! becomes active (3/2 -> 4/1) and the Stage is rested', () => {
    const g = game();
    activate(g, stage(g));
    settleYes(g, 'p1');
    expect(donOf(g, 'p1')).toMatchObject({ active: 4, rested: 1 });
    expect(g.card(stage(g)).rested).toBe(true);
    expect(kind(g)).toBe('main');
  });

  it('activate: a Leader that is not {Minks}: the Stage is rested (cost paid) but no DON!! is set active', () => {
    const g = game(LD.kid);
    activate(g, stage(g));
    settleYes(g, 'p1');
    expect(donOf(g, 'p1')).toMatchObject({ active: 3, rested: 2 });
    expect(g.card(stage(g)).rested).toBe(true);
  });

  it('activate: only one DON!! is set active even though two are rested', () => {
    const g = game();
    activate(g, stage(g));
    settleYes(g, 'p1');
    expect(donOf(g, 'p1').rested).toBe(1);
  });

  it('activate: a rested Stage cannot be activated again', () => {
    const g = game();
    activate(g, stage(g));
    settleYes(g, 'p1');
    expect(canActivate(g, stage(g))).toBe(false);
  });

  it('[End of Your Turn]: a rested {Minks} Character becomes active at the end of our turn', () => {
    const g = game(LD.minks, [{ card: V.bb, rested: true }]);
    endTurn(g);
    drive(g, 'p1', { picks: [[g.find('p1', 'characters', V.bb)]] });
    expect(restedChar(g, 'p1', V.bb)).toBe(false);
    expect(decision(g)?.player).toBe('p2');
  });

  it('QA-OP08 Q7: [End of Your Turn] has no Leader condition: it works with a Leader that is not {Minks}', () => {
    const g = game(LD.kid, [{ card: V.bb, rested: true }]);
    endTurn(g);
    drive(g, 'p1', { picks: [[g.find('p1', 'characters', V.bb)]] });
    expect(restedChar(g, 'p1', V.bb)).toBe(false);
  });

  it('[End of Your Turn] "up to 1": with two rested {Minks} Characters only one is set active', () => {
    const g = game(LD.minks, [
      { card: V.bb, rested: true },
      { card: V.tristan, rested: true },
    ]);
    endTurn(g);
    drive(g, 'p1', { picks: [[g.find('p1', 'characters', V.bb)]] });
    expect(restedChar(g, 'p1', V.bb)).toBe(false);
    expect(restedChar(g, 'p1', V.tristan)).toBe(true);
  });

  it('[End of Your Turn] candidates: {Minks} Characters only (a rested non-{Minks} Character is not offered)', () => {
    const g = game(LD.minks, [
      { card: V.bb, rested: true },
      { card: CH.sai, rested: true },
    ]);
    act(g, { type: 'endTurn' });
    if (kind(g) === 'choose') expect(choiceCards(g)).toEqual([V.bb]);
    drive(g, 'p1', { picks: [[g.find('p1', 'characters', V.bb)]] });
    expect(restedChar(g, 'p1', CH.sai)).toBe(true);
  });

  it("[End of Your Turn] only at the end of OUR turn: nothing happens at the end of the opponent's turn", () => {
    const g = theirs(LD.minks, { stage: ZOU, characters: [{ card: V.bb, rested: true }] }, {});
    endTurn(g); // p2 ends its turn; p1 untaps in the Refresh Phase anyway, so check the decision instead
    expect(decision(g)?.player).toBe('p1');
    expect(kind(g)).toBe('main');
  });
});
