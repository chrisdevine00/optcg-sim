/**
 * OP07-058 Island of Women (Stage, Blue, cost 1, type Amazon Lily).
 *
 * Card text: "[Activate:Main] You may trash 1 card from your hand and rest this Stage: If your Leader
 * has the [Kuja Pirates] type, return up to 1 of your [Amazon Lily] or [Kuja Pirates] type Characters
 * to the owner's hand."
 *
 * Rules: trashing 1 card and resting the Stage are the costs (CR 8-3-1); a rested Stage cannot pay a
 * rest cost; a cost that cannot be paid in full means no activation (CR 8-3-1-3). The Leader
 * condition is checked on resolution.
 */
import { describe, expect, it } from 'vitest';
import {
  activate,
  BLUE,
  canActivate,
  choiceCards,
  choose,
  chooseNone,
  count,
  myTurn,
  payWith,
  RED,
  side,
  sortedIds,
  VAN,
} from './kit.ts';
import { C, G3 } from './helpers-op07-ind-g3.ts';
import type { PlayerSpec } from '@optcg/engine';

function game(p1: Partial<PlayerSpec> = {}, leader: string = G3.kujaLeader) {
  return myTurn(
    side(leader, BLUE, {
      stage: C.islandOfWomen,
      hand: [VAN.komachiyo, VAN.marco],
      characters: [G3.sweetpea, G3.hancockKuja6, VAN.mohji],
      ...p1,
    }),
    side(G3.luffy, RED, { characters: [VAN.sai] }),
  );
}

function use(g: ReturnType<typeof game>, trash: string = VAN.komachiyo) {
  activate(g, g.find('p1', 'stage', C.islandOfWomen));
  payWith(g, [g.find('p1', 'hand', trash)]);
}

describe('OP07-058 Island of Women: [Activate: Main] trash 1, rest this Stage: return an Amazon Lily / Kuja Pirates Character', () => {
  it('happy path: the chosen hand card is trashed, the Stage rests, an Amazon Lily Character returns to hand', () => {
    const g = game();
    use(g);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([VAN.komachiyo]);
    expect(g.card(g.find('p1', 'stage', C.islandOfWomen)).rested).toBe(true);
    choose(g, [g.find('p1', 'characters', G3.sweetpea)]);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([G3.sweetpea, VAN.marco].sort());
    expect(sortedIds(g, 'p1', 'characters')).toEqual([G3.hancockKuja6, VAN.mohji].sort());
  });

  it('a [Kuja Pirates] Character is also a legal target; other Characters are not', () => {
    const g = game();
    use(g);
    expect(choiceCards(g)).toEqual([G3.hancockKuja6, G3.sweetpea].sort());
  });

  it('only your own Characters: the opponent’s Characters are never offered', () => {
    const g = game({}, G3.kujaLeader);
    use(g);
    expect(choiceCards(g)).not.toContain(VAN.sai);
  });

  it('the player chooses which hand card to trash', () => {
    const g = game();
    use(g, VAN.marco);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([VAN.marco]);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([VAN.komachiyo]);
  });

  it('Leader condition: without a [Kuja Pirates] Leader the costs are paid but nothing returns', () => {
    const g = game({}, G3.luffy);
    expect(canActivate(g, g.find('p1', 'stage', C.islandOfWomen))).toBe(true);
    use(g);
    expect(sortedIds(g, 'p1', 'trash')).toEqual([VAN.komachiyo]);
    expect(count(g, 'p1', 'characters')).toBe(3);
    expect(sortedIds(g, 'p1', 'hand')).toEqual([VAN.marco]);
  });

  it('CR 8-4-4-1: "up to 1" lets the player return none after paying', () => {
    const g = game();
    use(g);
    chooseNone(g);
    expect(count(g, 'p1', 'characters')).toBe(3);
  });

  it('a rested Stage cannot be activated (the rest cost cannot be paid)', () => {
    const g = game({ stage: { card: C.islandOfWomen, rested: true } as unknown as string });
    expect(canActivate(g, g.find('p1', 'stage', C.islandOfWomen))).toBe(false);
  });

  it('with an empty hand the trash cost cannot be paid, so it cannot be activated', () => {
    const g = game({ hand: [] });
    expect(canActivate(g, g.find('p1', 'stage', C.islandOfWomen))).toBe(false);
  });

  it('once activated the Stage is rested: it cannot be used twice in a turn', () => {
    const g = game();
    use(g);
    choose(g, [g.find('p1', 'characters', G3.sweetpea)]);
    expect(canActivate(g, g.find('p1', 'stage', C.islandOfWomen))).toBe(false);
  });
});
