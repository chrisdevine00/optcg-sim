/**
 * ST01-016 Diable Jambe (Red Event, cost 1, {Straw Hat Crew}).
 * "[Main] Select up to 1 of your {Straw Hat Crew} type Leader or Character cards. Your opponent cannot
 * activate [Blocker] if that Leader or Character attacks during this turn."
 * "[Trigger] K.O. up to 1 of your opponent's [Blocker] Characters with a cost of 3 or less."
 * Official Q&A: a later attack by another Character can be blocked; a Character with only the word
 * "[Blocker]" in its text (ST01-012) is not a [Blocker] Character for the [Trigger].
 */
import { describe, expect, it } from 'vitest';
import {
  act,
  at,
  atMain,
  BL,
  blockers,
  canBlockWith,
  chars,
  choices,
  choose,
  chooseNone,
  decision,
  don,
  endBattle,
  hitLeader,
  kind,
  passBlock,
  playFromHand,
  pos,
  SH,
  theyHitLeader,
  VN,
} from './helpers-st0109-ind-g1.ts';

const DJ = 'ST01-016';

describe('ST01-016 Diable Jambe', () => {
  it('[Main]: offers only my {Straw Hat Crew} Leader and Characters', () => {
    const g = pos({ hand: [DJ], characters: [SH.robin, VN.c3] }, { characters: [SH.franky] });
    playFromHand(g, DJ);
    expect(choices(g).sort()).toEqual([g.leader('p1'), at(g, 'p1', 'characters', SH.robin)].sort());
  });

  it('[Main] on my Leader: the opponent cannot activate [Blocker] when it attacks', () => {
    const g = pos({ hand: [DJ] }, { characters: [BL.b3000, BL.b5000] });
    playFromHand(g, DJ);
    choose(g, [g.leader('p1')]);
    hitLeader(g, g.leader('p1'));
    expect(blockers(g)).toEqual([]);
  });

  it('[Main] on a Character: its attack cannot be blocked', () => {
    const g = pos({ hand: [DJ], characters: [SH.robin] }, { characters: [BL.b4000] });
    playFromHand(g, DJ);
    choose(g, [at(g, 'p1', 'characters', SH.robin)]);
    hitLeader(g, at(g, 'p1', 'characters', SH.robin));
    expect(blockers(g)).toEqual([]);
    passBlock(g);
    endBattle(g);
    expect(g.zone('p2', 'life')).toHaveLength(2);
  });

  it('Q&A: another Character that was not selected can still be blocked', () => {
    const g = pos({ hand: [DJ], characters: [SH.robin, SH.franky] }, { characters: [BL.b4000] });
    playFromHand(g, DJ);
    choose(g, [at(g, 'p1', 'characters', SH.robin)]);
    hitLeader(g, at(g, 'p1', 'characters', SH.franky));
    expect(kind(g)).toBe('block');
    expect(canBlockWith(g, at(g, 'p2', 'characters', BL.b4000))).toBe(true);
  });

  it('Q&A: after the selected Character has attacked, a later attacker may be blocked', () => {
    const g = pos({ hand: [DJ], characters: [SH.robin, SH.franky] }, { characters: [BL.b4000] });
    playFromHand(g, DJ);
    choose(g, [at(g, 'p1', 'characters', SH.robin)]);
    hitLeader(g, at(g, 'p1', 'characters', SH.robin));
    passBlock(g);
    endBattle(g);
    hitLeader(g, at(g, 'p1', 'characters', SH.franky));
    expect(canBlockWith(g, at(g, 'p2', 'characters', BL.b4000))).toBe(true);
  });

  it('[Main] costs 1 DON!! and the Event goes to the trash', () => {
    const g = pos({ hand: [DJ] }, {});
    playFromHand(g, DJ);
    choose(g, [g.leader('p1')]);
    expect(don(g, 'p1')).toMatchObject({ active: 9, rested: 1 });
    expect(g.zone('p1', 'trash').map((c) => c.card)).toEqual([DJ]);
  });

  it('[Main] "up to 1": choosing nobody leaves [Blocker] working', () => {
    const g = pos({ hand: [DJ] }, { characters: [BL.b4000] });
    playFromHand(g, DJ);
    chooseNone(g);
    hitLeader(g, g.leader('p1'));
    expect(canBlockWith(g, at(g, 'p2', 'characters', BL.b4000))).toBe(true);
  });

  function triggerGame(opp: string[]) {
    const g = pos({ life: [DJ, VN.mohji] }, { characters: [VN.c4, ...opp] }, 'p2');
    theyHitLeader(g, at(g, 'p2', 'characters', VN.c4));
    act(g, { type: 'block', blocker: null });
    act(g, { type: 'endCounter' });
    expect(decision(g)?.kind).toBe('trigger');
    act(g, { type: 'trigger', activate: true });
    return g;
  }

  it('[Trigger]: K.O.s a [Blocker] Character with cost 3 (boundary), offering only [Blocker]s of cost 3 or less', () => {
    const g = triggerGame([BL.b4000c3, BL.b4000, VN.c2]);
    // Shachi (cost 3) qualifies; Nero (cost 4) and the non-Blocker do not.
    expect(choices(g)).toEqual([at(g, 'p2', 'characters', BL.b4000c3)]);
    choose(g, [at(g, 'p2', 'characters', BL.b4000c3)]);
    expect(chars(g, 'p2').sort()).toEqual([VN.c4, BL.b4000, VN.c2].sort());
  });

  it('[Trigger]: a Character with only the word [Blocker] in its text (Luffy ST01-012) is not a target', () => {
    const g = pos({ life: [DJ, VN.mohji] }, { characters: [VN.c4, 'ST01-012'] }, 'p2');
    theyHitLeader(g, at(g, 'p2', 'characters', VN.c4));
    act(g, { type: 'block', blocker: null });
    act(g, { type: 'endCounter' });
    act(g, { type: 'trigger', activate: true });
    // Nothing to K.O.: no choice is open for a target and the game is back at the opponent's Main.
    expect(chars(g, 'p2')).toContain('ST01-012');
    expect(kind(g) === 'choose' ? choices(g) : []).toEqual([]);
  });

  it('[Trigger]: "up to 1" may K.O. nobody', () => {
    const g = triggerGame([BL.b3000]);
    chooseNone(g);
    expect(chars(g, 'p2')).toContain(BL.b3000);
    expect(atMain(g, 'p2')).toBe(true);
  });
});
