/**
 * Shared scenery and drivers for the OP-06 independent tests, group 1 (OP06-001 .. OP06-030).
 * Public API, frozen fixtures and ./kit.ts only. Stats of scenery cards are noted next to each.
 */
import { queries, type CardId, type InstanceId, type PlayerId } from '@optcg/engine';
import type { TestGame } from '../../fixtures/index.ts';
import { act, decision } from '../helpers.ts';
import { canFinish, choices, kind } from './kit.ts';

import { pos as basePos, type Side } from './helpers-st37-38.ts';

export * from './helpers-st37-38.ts';
export { lightning } from './op18/kit-c.ts';
export { blockers, attackTargets } from '../helpers.ts';

/** Leaders used as scenery or under test. */
export const LEADER = {
  /** OP06-001 Uta: Purple/Red, 5000, 4 Life, {FILM}. */
  uta: 'OP06-001',
  /** OP06-020 Hody Jones: Green, 5000, 5 Life, {Fish-Man}/{New Fish-Man Pirates}. */
  hody: 'OP06-020',
  /** OP06-021 Perona: Green/Black, 5000, 4 Life. */
  perona: 'OP06-021',
  /** OP06-022 Yamato: Green/Yellow, 5000, 4 Life, [Double Attack]. */
  yamato: 'OP06-022',
  /** ST05-001 Shanks: Purple, 5000, 5 Life, {FILM}/{The Four Emperors}/{Red-Haired Pirates}. */
  shanks: 'ST05-001',
  /** ST01-001 Luffy: Red, 5000, 5 Life, no FILM, no New Fish-Man Pirates. */
  luffy: 'ST01-001',
  /** ST02-001 Kid: Green, 5000, 5 Life, {Supernovas}/{Kid Pirates}. */
  kid: 'ST02-001',
  /** ST04-001 Kaido: Purple, 5000, 5 Life. */
  kaido: 'ST04-001',
  /** OP02-001 Edward.Newgate: Red, 6000, 6 Life. */
  newgate: 'OP02-001',
  /** ST11-001 Uta: Green, 5000, 5 Life, {FILM}. Named [Uta]. */
  utaGreen: 'ST11-001',
} as const;

/** Vanilla Red {FILM} Characters (no text, no [Trigger]). Key = power. */
export const FILM = {
  /** P-015 Sunny-Kun: cost 1, 3000, Counter +1000. */
  p3000: 'P-015',
  /** ST05-015 Purple, cost 2, 4000, {FILM}/{Scientist}/{Golden Lion Pirates}. */
  p4000: 'ST05-015',
  /** P-012 Red, cost 3, 5000, {FILM}/{Jellyfish Pirates}. */
  p5000: 'P-012',
  /** P-022 Red, cost 4, 6000, {FILM}/{Straw Hat Crew}/{Supernovas}. */
  p6000: 'P-022',
  /** P-023 Red, cost 6, 8000, {FILM}/{Red-Haired Pirates}. */
  p8000: 'P-023',
  /** P-021 Red, cost 7, 9000, {FILM}/{Red-Haired Pirates}. */
  p9000: 'P-021',
  /** P-016 Red, cost 8, 10000, {FILM}/{The Four Emperors}/{Red-Haired Pirates}. */
  p10000: 'P-016',
} as const;

/** Vanilla non-FILM Characters. Key = power. */
export const NF = {
  /** OP01-010 Komachiyo: Red, cost 1, 3000, {Animal}/{Land of Wano}. */
  p3000: 'OP01-010',
  /** OP01-012 Sai: Red, cost 2, 4000, {Happosui Army}. */
  p4000: 'OP01-012',
  /** OP01-023 Marco: Red, cost 3, 5000. */
  p5000: 'OP01-023',
  /** OP01-018 Hajrudin: Red, cost 4, 6000. */
  p6000: 'OP01-018',
  /** OP02-006 Kingdew: Red, cost 5, 7000. */
  p7000: 'OP02-006',
  /** OP02-007 Thatch: Red, cost 6, 8000. */
  p8000: 'OP02-007',
  /** OP02-020 LittleOars Jr.: Red, cost 7, 9000. */
  p9000: 'OP02-020',
  /** OP12-005 Shiki: Red, cost 8, 10000. */
  p10000: 'OP12-005',
  /** P-041 Monkey.D.Luffy: Purple, cost 10, 12000, {Straw Hat Crew}/{The Four Emperors}. */
  p12000: 'P-041',
  /** ST03-002 Blue, cost 3, 5000. */
  blue3: 'ST03-002',
  /** OP02-060 Mohji: Blue, cost 1, 3000, no FILM. */
  mohji: 'OP02-060',
  /** OP03-023 Alvida: Green, cost 1, 3000, no FILM. */
  alvida: 'OP03-023',
} as const;

/** Vanilla Characters by cost, with the types tests rely on. */
export const TY = {
  /** OP05-012 Hack: Red, cost 3, 5000, {Fish-Man}/{Revolutionary Army}. */
  hack5000: 'OP05-012',
  /** EB05-041 Koala: Black, cost 2, 4000, {Revolutionary Army}/{Dressrosa}. */
  koala4000: 'EB05-041',
  /** OP12-083 Inazuma: Black, cost 5, 6000, {Revolutionary Army}. */
  rev6000: 'OP12-083',
  /** OP03-007 Namule: Red, cost 3, 5000, {Fish-Man}/{Whitebeard Pirates}. */
  fish3: 'OP03-007',
  /** OP06-031 Hatchan: Green, cost 4, 5000, {Fish-Man}/{Former Arlong Pirates}. */
  fish4: 'OP06-031',
  /** OP12-023 Kawamatsu: Green, cost 5, 6000, {Fish-Man}/{Land of Wano}/{The Akazaya Nine}. */
  fish5: 'OP12-023',
  /** OP06-037 Wadatsumi: Green, cost 6, 8000, {Fish-Man}/{Flying Pirates}. */
  fish6: 'OP06-037',
  /** OP03-111 Charlotte Praline: Yellow, cost 3, 5000, {The Sun Pirates}/{Merfolk}. */
  merfolk3: 'OP03-111',
  /** OP15-030 Hyouzou: Green, cost 5, 6000, {Merfolk}/{Fish-Man Island}. */
  merfolk5: 'OP15-030',
} as const;

/** Scenery with known power and a [Blocker] of its own text only. */
export const BLOCK = {
  /** OP02-041 Monkey.D.Luffy: Blue, cost 7, 7000, [Blocker] only. */
  luffy7: 'OP02-041',
} as const;

/** Scenery Events. */
export const EV = {
  /** OP08-019 Munch-Munch Mutation: Red Event, cost 3, [Main]/[Counter] opponent's Character -3000 this turn, then own Character +3000. */
  munch: 'OP08-019',
} as const;

/** Power of an instance (null for Events and the like). */
export const pw = (g: TestGame, i: InstanceId) => queries.card(g.state, i).power;
export const kw = (g: TestGame, i: InstanceId) => queries.card(g.state, i).keywords;
export const costOf = (g: TestGame, i: InstanceId) => queries.card(g.state, i).cost;
export const restedOf = (g: TestGame, i: InstanceId) => queries.card(g.state, i).rested;

export const handIds = (g: TestGame, p: PlayerId = 'p1') =>
  g
    .zone(p, 'hand')
    .map((c) => c.card)
    .sort();
export const lifeCount = (g: TestGame, p: PlayerId = 'p1') => g.zone(p, 'life').length;

/**
 * Drive the decisions `who` owes until something else is pending (a main/battle/other player's
 * decision). Yes to every `optional` (unless `say: 'no'`). In a `choose`, pick the first of `prefer`
 * the engine offers, one at a time; if none is offered finish with `done` when allowed, else pick
 * the first offered card, DON!! class or option. `order` decisions take the first order.
 * Returns the number of steps taken.
 */
export function run(
  g: TestGame,
  opts: { who?: PlayerId; prefer?: (InstanceId | CardId)[]; say?: 'yes' | 'no'; max?: number } = {},
): number {
  const who = opts.who ?? g.decider;
  const prefer = [...(opts.prefer ?? [])];
  let steps = 0;
  for (let i = 0; i < (opts.max ?? 30); i++) {
    const d = decision(g);
    if (!d || d.player !== who) break;
    if (d.kind === 'optional') {
      // The engine asks an unusable cost too, with "use" unavailable: the only legal answer is no.
      const canYes = g.legal().some((a) => a.type === 'optional' && a.accept);
      act(g, { type: 'optional', accept: (opts.say ?? 'yes') === 'yes' && canYes });
    } else if (d.kind === 'choose') {
      const offered = choices(g);
      const hit = prefer.findIndex(
        (p) => offered.includes(p) || offered.some((o) => queries.card(g.state, o).card === p),
      );
      if (hit >= 0) {
        const want = prefer[hit]!;
        const inst = offered.includes(want)
          ? want
          : offered.find((o) => queries.card(g.state, o).card === want)!;
        prefer.splice(hit, 1);
        act(g, { type: 'pick', choice: inst });
      } else if (canFinish(g)) {
        act(g, { type: 'done' });
      } else {
        const first = g.legal().find((a) => a.type === 'pick');
        if (!first) break;
        g.act(first);
      }
    } else if (d.kind === 'order') {
      g.act(g.legal().find((a) => a.type === 'order')!);
    } else break;
    steps++;
  }
  return steps;
}

/** The kind of the pending decision and its prompt, for failure messages. */
export function where(g: TestGame): string {
  const d = decision(g);
  return `${kind(g)} ${d?.player} "${d?.prompt}" purpose=${d?.purpose}`;
}

export { queries };

/** DON!! given in a placement list (a Leader or Characters). */
function givenDon(s: Side): number {
  const one = (c: unknown) =>
    typeof c === 'object' && c !== null && 'don' in c
      ? Number((c as { don?: number }).don ?? 0)
      : 0;
  return one(s.leader) + (s.characters ?? []).reduce((n, c) => n + one(c), 0);
}

/**
 * Like the shared `pos`, but when a side gives DON!! to its cards and does not set `costArea`, the
 * cost area holds the rest of 10 DON!! active (the scenario allows 10 DON!! in all).
 */
export function pos(p1: Side = {}, p2: Side = {}, who: PlayerId = 'p1') {
  const fix = (s: Side): Side =>
    s.costArea || !givenDon(s) ? s : { ...s, costArea: { active: 10 - givenDon(s), rested: 0 } };
  return basePos(fix(p1), fix(p2), who);
}

/** Pick a named option (a mode id, a count) in the pending choose decision. */
export function pickOpt(g: TestGame, id: string): void {
  act(g, { type: 'pick', choice: { option: id } });
}
