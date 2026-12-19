/**
 * Helpers for the OP-06 group-3 independent tests (OP06-061 .. OP06-086). Public API, frozen
 * fixtures and the shared kits only. Scenery stats are noted next to each constant.
 */
import {
  queries,
  type CardId,
  type InstanceId,
  type PlayerId,
  type PlayerSpec,
} from '@optcg/engine';
import { withAbilities } from '../../../src/testing.ts';
import type { TestGame } from '../../fixtures/index.ts';
import { act, decision } from '../helpers.ts';
import { myTurn, side, theirTurn, BLUE, RED } from './m4b/kit-a.ts';
import { cardOf, canFinish, choices, donChoices, optionChoices, payDon } from './kit.ts';

export * from './m4b/kit-a.ts';
export {
  attack,
  endTurn,
  noDefence,
  passBlock,
  passCounter,
  blockers,
  canAttack,
  act,
  play,
  decision,
} from '../helpers.ts';

/** Leaders. */
export const LD = {
  /** OP06-042 Vinsmoke Reiju: Blue/Purple, 5000, 4 Life, {The Vinsmoke Family}/{GERMA 66}. Its text is removed by `inert`. */
  germa: 'OP06-042',
  /** ST05-001 Shanks: Purple, 5000, 5 Life, {FILM}/{The Four Emperors}/{Red-Haired Pirates}. [Activate: Main] only. */
  film: 'ST05-001',
  /** OP06-021 Perona: Green/Black, 5000, 4 Life, {Thriller Bark Pirates}. [Activate: Main] only. */
  tbp: 'OP06-021',
  /** ST01-001 Monkey.D.Luffy: Red, 5000, 5 Life. Neutral. */
  luffy: 'ST01-001',
  /** ST04-001 Kaido: Purple, 5000, 5 Life. Neutral Purple (no type the cards look for). */
  kaido: 'ST04-001',
} as const;

/** Vanilla scenery. */
export const V = {
  /** OP01-010 Komachiyo: Red, cost 1, 3000, Counter +1000. */
  c1: 'OP01-010',
  /** OP01-012 Sai: Red, cost 2, 4000, Counter +1000. */
  c2: 'OP01-012',
  /** OP01-023 Marco: Red, cost 3, 5000, Counter +1000. */
  c3: 'OP01-023',
  /** OP01-018 Hajrudin: Red, cost 4, 6000, Counter +1000. */
  c4: 'OP01-018',
  /** OP02-006 Kingdew: Red, cost 5, 7000, Counter +1000. */
  c5: 'OP02-006',
  /** OP02-007 Thatch: Red, cost 6, 8000, Counter +1000. */
  c6: 'OP02-007',
  /** OP02-020 LittleOars Jr.: Red, cost 7, 9000, Counter +1000. */
  c7: 'OP02-020',
} as const;

/** Blank the text of the Leader OP06-042 (used only as a bare {GERMA 66} Leader). */
export function inert(g: TestGame): TestGame {
  try {
    g.state = withAbilities(g.state, LD.germa, []);
  } catch {
    // not in this game
  }
  return g;
}

export interface Opts {
  p1?: Partial<PlayerSpec>;
  p2?: Partial<PlayerSpec>;
  /** p1 DON!! in the cost area (default 10 active). */
  mineDon?: { active: number; rested: number };
  /** p2 DON!! in the cost area (default 10 active). */
  oppDon?: { active: number; rested: number };
  leader?: string;
  oppLeader?: string;
}

/** p1's Main Phase. Both sides have 10 DON!! on the field unless set. */
export function start(o: Opts = {}): TestGame {
  return inert(
    myTurn(
      side(o.leader ?? LD.germa, BLUE, {
        costArea: o.mineDon ?? { active: 10, rested: 0 },
        ...(o.p1 ?? {}),
      }),
      side(o.oppLeader ?? LD.luffy, RED, {
        costArea: o.oppDon ?? { active: 10, rested: 0 },
        ...(o.p2 ?? {}),
      }),
    ),
  );
}

/** p2's turn; p1 defends. */
export function startTheirs(o: Opts = {}): TestGame {
  return inert(
    theirTurn(
      side(o.leader ?? LD.germa, BLUE, {
        costArea: o.mineDon ?? { active: 10, rested: 0 },
        ...(o.p1 ?? {}),
      }),
      side(o.oppLeader ?? LD.luffy, RED, {
        costArea: o.oppDon ?? { active: 10, rested: 0 },
        ...(o.p2 ?? {}),
      }),
    ),
  );
}

/** DON!! on a player's field: cost area (active and rested) plus DON!! given to cards. */
export function fieldDon(g: TestGame, p: PlayerId = 'p1'): number {
  const d = queries.don(g.state, p);
  return d.active + d.rested + d.given;
}

export const inst = (
  g: TestGame,
  p: PlayerId,
  z: Parameters<TestGame['zone']>[1],
  c: CardId,
  n = 0,
): InstanceId => g.find(p, z, c, n);

export const dk = (g: TestGame) => decision(g);

export interface Drive {
  /** Answer to "you may" questions (default yes). */
  accept?: boolean;
  /** Card ids to pick for cost picks (trash/return/reveal). */
  cost?: CardId[];
  /** Card ids to pick for target / other picks. Nothing listed: choose none (`done`). */
  targets?: CardId[];
  /** Option ids to pick for a named-option decision, in order. */
  options?: string[];
  /** Return at the first target pick (a `choose` that is not a cost, DON!! or option pick), leaving it pending. */
  stop?: boolean;
  /** Return at the first cost pick (a `choose` with purpose `cost` that is not a DON!! pick), leaving it pending. */
  stopCost?: boolean;
  /** Pick the wanted cards in the order listed (when offered) instead of in the engine's offered order. */
  ordered?: boolean;
  /** Log each decision (debug). */
  trace?: boolean;
}

/**
 * Answer the pending effect decisions of the deciding player until a Main (or battle) decision,
 * or another player's decision, is reached. DON!! cost picks take active DON!! first.
 */
export function drive(g: TestGame, o: Drive = {}): void {
  const me = g.decider;
  const cost = [...(o.cost ?? [])];
  const targets = [...(o.targets ?? [])];
  const options = [...(o.options ?? [])];
  for (let i = 0; i < 40; i++) {
    const d = decision(g);
    if (!d || d.player !== me) return;
    if (o.trace)
      process.stderr.write(
        `\nTRACE ${d.kind} ${d.purpose} ${d.prompt} ${JSON.stringify(choices(g).map((x) => cardOf(g, x)))}\n`,
      );
    if (d.kind === 'optional') {
      const canAccept = g.legal().some((a) => a.type === 'optional' && a.accept);
      act(g, { type: 'optional', accept: (o.accept ?? true) && canAccept });
      continue;
    }
    if (d.kind === 'order') {
      g.act(g.legal().find((a) => a.type === 'order')!);
      continue;
    }
    if (d.kind !== 'choose') return;
    const opts = optionChoices(g);
    if (opts.length) {
      const want = options.shift();
      act(g, { type: 'pick', choice: { option: want && opts.includes(want) ? want : opts[0]! } });
      continue;
    }
    if (donChoices(g).length) {
      payDon(g, 1);
      continue;
    }
    if (o.stop && d.purpose !== 'cost') return;
    if (o.stopCost && d.purpose === 'cost') return;
    const pool = d.purpose === 'cost' ? cost : targets;
    const offeredIds = choices(g);
    // The engine offers the remaining candidates in list order only (no permutations), so take
    // the first offered card that is wanted.
    const id = o.ordered
      ? pool.map((c) => offeredIds.find((x) => cardOf(g, x) === c)).find((x) => x !== undefined)
      : offeredIds.find((x) => pool.includes(cardOf(g, x)!));
    if (id) {
      pool.splice(pool.indexOf(cardOf(g, id)!), 1);
      act(g, { type: 'pick', choice: id });
      continue;
    }
    if (canFinish(g)) {
      act(g, { type: 'done' });
      continue;
    }
    // A forced pick (minimum not reached, nothing wanted): take the first offered.
    if (offeredIds.length) {
      act(g, { type: 'pick', choice: offeredIds[0]! });
      continue;
    }
    return;
  }
}

/** The pending named-option decision: pick the option whose label matches `re`. */
export function pickMode(g: TestGame, re: RegExp): void {
  const d = decision(g);
  const opt = d?.options?.find((o: { id: string; label?: string; text?: string }) =>
    re.test(o.label ?? o.text ?? o.id),
  );
  if (!opt) throw new Error(`No option matching ${re}: ${JSON.stringify(d?.options)}`);
  act(g, { type: 'pick', choice: { option: opt.id } });
}

/**
 * Start the (only) [Activate: Main] on `card` WITHOUT answering a "you may" question (the shared
 * `activate` says yes at once). The pending decision is left to the caller.
 */
export function startActivate(g: TestGame, card: InstanceId): void {
  const ab = g
    .legal()
    .flatMap((a) => (a.type === 'activate' && a.card === card ? [a.ability] : []));
  if (!ab.length) throw new Error('no activation offered');
  act(g, { type: 'activate', card, ability: ab[0]! });
}
