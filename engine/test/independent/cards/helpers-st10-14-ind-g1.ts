/**
 * Helpers for the independent tests of ST10-001..017 and ST11-001..005 (group 1).
 * Public API, frozen fixtures and the shared kit only. Scenery stats are noted next to each constant.
 */
import { queries, type PlayerId } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';
import { act, decision } from '../helpers.ts';
import { canFinish, choices, kind } from './helpers-st37-38.ts';

export * from './helpers-st37-38.ts';

/** Leaders of the cards under test. */
export const ST10 = {
  /** ST10-001 Trafalgar Law: Purple/Red Leader, 5000, 4 Life, {Heart Pirates}. */
  law: 'ST10-001',
  /** ST10-002 Monkey.D.Luffy: Purple/Red Leader, 6000, 3 Life, {Straw Hat Crew}. */
  luffy: 'ST10-002',
  /** ST10-003 Eustass"Captain"Kid: Purple/Red Leader, 5000, 5 Life, {Kid Pirates}. */
  kid: 'ST10-003',
  /** ST11-001 Uta: Green Leader, 5000, 5 Life, {FILM}. */
  uta: 'ST11-001',
} as const;

/** Extra scenery. */
export const X = {
  /** OP14-065 Senor Pink: Purple, cost 4, 5000, [On K.O.] its owner's opponent returns 1 DON!! to the DON!! deck. */
  pink: 'OP14-065',
  /** OP01-077 Perona: Blue, cost 1, 2000. */
  p2000: 'OP01-077',
  /** ST05-007 Gordon: Purple, cost 1, 3000, Counter +1000, {FILM}. */
  gordon: 'ST05-007',
  /** P-015 Sunny-Kun: Red, cost 1, 3000, Counter +1000, {FILM}/{Straw Hat Crew}. */
  sunny: 'P-015',
} as const;

/** DON!! counts of a player: deck, active, rested, given. */
export const don = (g: TestGame, p: PlayerId) => queries.don(g.state, p);

/** Total DON!! on the field (cost area plus given). */
export const onFieldDon = (g: TestGame, p: PlayerId) => {
  const d = queries.don(g.state, p);
  return d.active + d.rested + d.given;
};

export const pending = (g: TestGame) => {
  const d = decision(g);
  return d ? `${d.kind}/${d.player}/${d.purpose ?? ''}/${d.prompt ?? ''}` : 'none';
};

/**
 * The engine asks an "up to" pick even when nothing can be picked (only `done` is legal). Answer it
 * with `done`, and only that: a `choose` with no candidate and `done` legal.
 */
export function skipEmpty(g: TestGame): void {
  if (kind(g) === 'choose' && choices(g).length === 0 && canFinish(g)) act(g, { type: 'done' });
}

/**
 * Answer the "how many DON!! will you add (up to N)" count question (E-Q11) with `n`, if that is the
 * pending decision. Returns true if it was asked. Answers nothing else.
 */
export function addDon(g: TestGame, n: number): boolean {
  const d = decision(g);
  const opt =
    d?.kind === 'choose' && d.purpose === 'mode'
      ? d.options?.find((o) => o.id === String(n))
      : undefined;
  if (!d || !opt || !/how many .*DON/i.test(d.prompt ?? '')) return false;
  act(g, { type: 'pick', choice: { option: opt.id } });
  return true;
}

/**
 * Use ST10-001 Trafalgar Law's [Activate: Main] (DON!! -3) only as a way to return 3 of my DON!! to
 * the DON!! deck: pay, then answer Law's own "up to 1" prompts (place, play) with nothing. The
 * prompts are answered only while they are Law's (their source is the Leader ST10-001).
 */
export function lawReturnsDon(g: TestGame): void {
  const leader = g.leader('p1');
  act(g, { type: 'activate', card: leader, ability: 'activate' });
  for (let i = 0; i < 6; i++) {
    const d = decision(g);
    if (d?.kind === 'optional' && d.source?.card === 'ST10-001') {
      act(g, { type: 'optional', accept: true });
      continue;
    }
    if (d?.kind !== 'choose' || d.source?.card !== 'ST10-001') return;
    if (d.purpose === 'cost') {
      const pay = g.legal().find((a) => a.type === 'pick');
      if (pay) g.act(pay);
      else return;
    } else if (g.legal().some((a) => a.type === 'done')) act(g, { type: 'done' });
    else return;
  }
}

/**
 * Law's [Activate: Main] used to play `card` (cost 4 or less) from hand for free: pay DON!! -3 from
 * the active cost area, decline the "place" half, pick `card` in the "play" half. Stops at the next
 * decision (the played card's own [On Play]). Fails loudly if a prompt is not the expected one.
 */
export function lawPlays(g: TestGame, card: string): void {
  const leader = g.leader('p1');
  act(g, { type: 'activate', card: leader, ability: 'activate' });
  for (let i = 0; i < 12; i++) {
    const d = decision(g);
    if (d?.kind === 'optional' && d.source?.card === 'ST10-001') {
      act(g, { type: 'optional', accept: true });
    } else if (d?.kind === 'choose' && d.source?.card === 'ST10-001' && d.purpose === 'cost') {
      const pay = g.legal().find((a) => a.type === 'pick');
      if (!pay) throw new Error('no DON!! to pay');
      g.act(pay);
    } else if (d?.kind === 'choose' && d.source?.card === 'ST10-001') {
      const mine = g.find('p1', 'hand', card);
      if (choices(g).includes(mine)) {
        // the "play up to 1 Character card ... from your hand" half
        act(g, { type: 'pick', choice: mine });
        const after = decision(g);
        if (
          after?.kind === 'choose' &&
          after.source?.card === 'ST10-001' &&
          g.legal().some((a) => a.type === 'done')
        )
          act(g, { type: 'done' });
        return;
      }
      // the "place up to 1 of your opponent's Characters" half: nothing to place in these tests
      if (choices(g).length) throw new Error('lawPlays expects no placeable opponent Character');
      act(g, { type: 'done' });
    } else return;
  }
}

/** The labels of the "choose one" options pending now (empty if the pending decision is not a mode choice). */
export function modeLabels(g: TestGame): string[] {
  const d = decision(g);
  return d?.kind === 'choose' && d.purpose === 'mode' ? (d.options ?? []).map((o) => o.label) : [];
}

/** Pick the "choose one" option whose label matches `re`; fails if none or several match. */
export function pickMode(g: TestGame, re: RegExp): void {
  const d = decision(g);
  const hits =
    d?.kind === 'choose' && d.purpose === 'mode'
      ? (d.options ?? []).filter((o) => re.test(o.label))
      : [];
  if (hits.length !== 1)
    throw new Error(`pickMode ${re}: ${hits.length} matches in ${modeLabels(g)}`);
  act(g, { type: 'pick', choice: { option: hits[0]!.id } });
}
