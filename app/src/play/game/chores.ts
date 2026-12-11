/**
 * The hands-on table (owner, 2026-12-07; DECISIONS "The hands-on table"): the table's bookkeeping
 * the engine does at once, replayed by the player's own hand.
 *
 * The engine applies every action whole, as always. `choresFrom` reads the events that action
 * produced for the human's own seat and turns each piece of bookkeeping (a DON!! placed, a card
 * drawn, a K.O.'d card to the trash...) into a step. `stage` shows the board as it was before the
 * steps still to do, so the player sees the DON!! still in the DON!! deck and the K.O.'d card still
 * on the field, and moves them. Nothing here decides anything: every step is something the engine
 * already did, and records, reviews and replays are the same with the mode on or off.
 *
 * Steps are done in order (the table's order: DON!! back, stand up, draw, place DON!!); a run of
 * steps of one kind (standing up three cards) may be done in any order within the run.
 */
import type { CardId, GameEvent, PlayerId, ProjectedView, ViewCard, ZoneName } from '@optcg/engine';
import type { ChoreGroup } from '../handsOn.ts';

interface Base {
  id: number;
  group: ChoreGroup;
  /** Units to do (DON!! are done one at a time) and units done. */
  n: number;
  done: number;
}
export type Chore = Base &
  (
    | { kind: 'donBack'; from: string }
    | { kind: 'stand'; handle: string }
    | { kind: 'standDon' }
    | { kind: 'draw'; handle: string }
    | { kind: 'placeDon'; rested: boolean }
    | { kind: 'restDon' }
    | { kind: 'turn'; handle: string }
    | { kind: 'returnDon'; active: number; rested: number; given: Record<string, number> }
    | { kind: 'life' }
    | {
        kind: 'move';
        card: CardId | null;
        from: ZoneName;
        to: ZoneName;
        /** The card as it was before it moved (null: it came from a hidden zone). */
        was: ViewCard | null;
        /** Its handle where it is now. */
        now: string;
        /** Its Character slot before it moved, when it left the Character area. */
        slot?: number;
      }
  );
export type ChoreKind = Chore['kind'];
/** A step before it is numbered and filed (distributes over the kinds). */
type NewChore = Chore extends infer C
  ? C extends Chore
    ? Omit<C, 'id' | 'group' | 'done'>
    : never
  : never;

const FIELD: readonly ZoneName[] = ['leader', 'characters', 'stage'];
const ZONES: readonly ZoneName[] = [
  'deck',
  'hand',
  'life',
  'leader',
  'characters',
  'stage',
  'trash',
  'donDeck',
  'costArea',
];

export interface ChoreInput {
  events: readonly GameEvent[];
  before: ProjectedView;
  after: ProjectedView;
  me: PlayerId;
  groups: ReadonlySet<ChoreGroup>;
  /** The human's Character slots before the action, in the before view's zone order. */
  slotsBefore: readonly number[];
  /** True for the game's opening events (the deal and the Life cards). */
  setup?: boolean;
  nextId: () => number;
}

const str = (v: unknown): string | undefined => (typeof v === 'string' ? v : undefined);
const num = (v: unknown): number => (typeof v === 'number' ? v : 0);

function findIn(
  v: ProjectedView,
  me: PlayerId,
  handle: string,
): { zone: ZoneName; card: ViewCard; i: number } | null {
  for (const zone of ZONES) {
    const i = v.zones[me][zone].findIndex((c) => c.handle === handle);
    if (i >= 0) return { zone, card: v.zones[me][zone][i]!, i };
  }
  return null;
}

/** The steps the human does by hand for one action's events (their own seat only). */
export function choresFrom(input: ChoreInput): Chore[] {
  const { events, before, after, me, groups } = input;
  const out: Chore[] = [];
  const push = (group: ChoreGroup, c: NewChore) => {
    if (!groups.has(group) || c.n <= 0) return;
    out.push({ ...(c as Chore), id: input.nextId(), group, done: 0 });
  };
  // Cards that leave the field in these events (their DON!! come back as part of the clean-up).
  const leaving = new Set<string>();
  const kos = new Set<string>();
  for (const e of events) {
    if (e.type === 'KO' && str(e.instance)) kos.add(str(e.instance)!);
    if (
      e.type === 'CardMoved' &&
      e.owner === me &&
      FIELD.includes(e.from as ZoneName) &&
      str(e.instance)
    )
      leaving.add(str(e.instance)!);
  }
  let phase: string = input.setup ? 'setup' : before.turn.phase;
  let refreshReturned = 0;
  // DON!! counts as the events go, for the split of a return to the DON!! deck (which the event
  // does not carry): whatever the known events do not explain is what that return took.
  const sim = { ...before.don[me] };
  const simCard = new Map<string, number>();
  for (const z of FIELD) for (const c of before.zones[me][z]) simCard.set(c.handle, c.don);
  const returns: Extract<Chore, { kind: 'returnDon' }>[] = [];
  const mine = (p: unknown) => p === me;

  for (const e of events) {
    switch (e.type) {
      case 'PhaseChanged':
        if (e.player === me) phase = String(e.phase);
        break;
      case 'DonReturned': {
        if (!mine(e.player)) break;
        const n = num(e.count);
        if (e.to === 'donDeck') {
          sim.deck += n;
          const c = {
            kind: 'returnDon' as const,
            n,
            active: 0,
            rested: 0,
            given: {} as Record<string, number>,
          };
          push('effects', c);
          const added = out.at(-1);
          if (added?.kind === 'returnDon') returns.push(added);
          break;
        }
        const from = str(e.from);
        sim.given -= n;
        sim.rested += n;
        if (from) simCard.set(from, (simCard.get(from) ?? 0) - n);
        if (phase === 'refresh') refreshReturned += n;
        if (!from) break;
        push(phase === 'refresh' ? 'turnStart' : leaving.has(from) ? 'cleanup' : 'effects', {
          kind: 'donBack',
          from,
          n,
        });
        break;
      }
      case 'Refreshed': {
        if (!mine(e.player)) break;
        for (const z of FIELD)
          for (const c of before.zones[me][z]) {
            if (!c.rested) continue;
            const now = findIn(after, me, c.handle);
            if (now && FIELD.includes(now.zone) && !now.card.rested)
              push('turnStart', { kind: 'stand', handle: c.handle, n: 1 });
          }
        const n = before.don[me].rested + refreshReturned;
        sim.active += sim.rested;
        sim.rested = 0;
        push('turnStart', { kind: 'standDon', n });
        break;
      }
      case 'DonPlaced': {
        if (!mine(e.player)) break;
        const n = num(e.count);
        const rested = e.rested === true;
        sim.deck -= n;
        if (rested) sim.rested += n;
        else sim.active += n;
        push(e.by === 'effect' || phase !== 'don' ? 'effects' : 'turnStart', {
          kind: 'placeDon',
          n,
          rested,
        });
        break;
      }
      case 'DonRested': {
        if (!mine(e.player)) break;
        const n = num(e.count);
        sim.active -= n;
        sim.rested += n;
        push(after.turn.activePlayer === me ? 'pay' : 'effects', { kind: 'restDon', n });
        break;
      }
      case 'DonGiven': {
        if (!mine(e.player)) break;
        const n = num(e.count) || 1;
        if (e.rested === true) sim.rested -= n;
        else sim.active -= n;
        sim.given += n;
        const t = str(e.target);
        if (t) simCard.set(t, (simCard.get(t) ?? 0) + n);
        break;
      }
      case 'SetActive': {
        if (e.player !== undefined) {
          if (!mine(e.player)) break;
          const k = num(e.don);
          sim.rested -= k;
          sim.active += k;
          push('effects', { kind: 'standDon', n: k });
          break;
        }
        const h = str(e.instance);
        const at = h ? findIn(after, me, h) : null;
        if (h && at && FIELD.includes(at.zone)) push('effects', { kind: 'stand', handle: h, n: 1 });
        break;
      }
      case 'Rested': {
        const h = str(e.instance);
        const at = h ? findIn(after, me, h) : null;
        const was = h ? findIn(before, me, h) : null;
        if (!h || !at || !FIELD.includes(at.zone) || !was) break;
        const group: ChoreGroup =
          e.reason === 'cost' ? 'pay' : e.reason === 'effect' ? 'effects' : 'battle';
        push(group, { kind: 'turn', handle: h, n: 1 });
        break;
      }
      case 'CardMoved': {
        if (e.owner !== me) break;
        const from = e.from as ZoneName;
        const to = e.to as ZoneName;
        const reason = str(e.reason);
        const now = str(e.newInstance);
        if (!ZONES.includes(from) || !ZONES.includes(to)) break;
        // Setup: the deal is drawn by hand; the Life cards are placed by hand.
        if (reason === 'setup' || phase === 'setup') {
          if (from === 'deck' && to === 'hand' && now)
            push('turnStart', { kind: 'draw', handle: now, n: 1 });
          else if (from === 'deck' && to === 'life') {
            const last = out.at(-1);
            if (last?.kind === 'life') last.n += 1;
            else push('turnStart', { kind: 'life', n: 1 });
          }
          break;
        }
        // Moves that are the player's own gesture or decision, or that go into play.
        if (reason === 'play' || reason === 'damage' || reason === 'mulligan') break;
        if (FIELD.includes(to)) break;
        if (from === 'deck' && to === 'hand' && reason === 'draw' && now) {
          push(phase === 'draw' ? 'turnStart' : 'effects', { kind: 'draw', handle: now, n: 1 });
          break;
        }
        // A move must end where the player can see it (a hidden destination has no card to move).
        if (!now || !findIn(after, me, now)) break;
        const inst = str(e.instance);
        const prev = inst ? findIn(before, me, inst) : null;
        if (inst && !prev) break; // it was not on the board (a Trigger being resolved)
        let slot: number | undefined;
        let was: ViewCard | null = prev ? { ...prev.card } : null;
        if (prev?.zone === 'characters') slot = input.slotsBefore[prev.i];
        // Its DON!! come back by their own step, before the card moves.
        if (was && out.some((c) => c.kind === 'donBack' && c.from === was!.handle))
          was = { ...was, don: 0 };
        const group: ChoreGroup =
          reason === 'event' || reason === 'counter' || reason === 'banish'
            ? 'cleanup'
            : inst && kos.has(inst)
              ? 'cleanup'
              : reason === 'cost'
                ? 'pay'
                : FIELD.includes(from) && e.cause && (e.cause as { kind?: string }).kind === 'rule'
                  ? 'cleanup'
                  : 'effects';
        push(group, {
          kind: 'move',
          card: (str(e.card) as CardId | undefined) ?? was?.card ?? null,
          from,
          to,
          was,
          now,
          ...(slot !== undefined ? { slot } : {}),
          n: 1,
        });
        break;
      }
    }
  }
  // What the returns to the DON!! deck took: the counts the known events do not explain.
  if (returns.length > 0) {
    const a = after.don[me];
    const r = returns[0]!;
    r.active = Math.max(0, sim.active - a.active);
    r.rested = Math.max(0, sim.rested - a.rested);
    for (const [h, d] of simCard) {
      const now = findIn(after, me, h);
      const left = now && FIELD.includes(now.zone) ? now.card.don : null;
      if (left !== null && d - left > 0) r.given[h] = d - left;
    }
  }
  return out;
}

/** A face-down placeholder for a card put back into a hidden pile. */
const hidden = (handle: string): ViewCard => ({
  handle,
  card: null,
  rested: false,
  faceUp: false,
  don: 0,
  power: null,
  cost: null,
  keywords: [],
});

/**
 * The board as it was before the steps still to do: `pending` are the chores not finished (in
 * order; a partly done one counts its units left). The result is for drawing only: it offers no
 * decision and no action. `slots` are the human's Character slots in the staged zone order.
 */
export function stage(
  after: ProjectedView,
  me: PlayerId,
  pending: readonly Chore[],
  slotsAfter: readonly number[],
): { view: ProjectedView; slots: number[] } {
  const zones = Object.fromEntries(
    ZONES.map((z) => [z, after.zones[me][z].map((c) => ({ ...c }))]),
  ) as Record<ZoneName, ViewCard[]>;
  const don = { ...after.don[me] };
  const slots = [...slotsAfter];
  const card = (h: string) => {
    for (const z of FIELD) {
      const c = zones[z].find((x) => x.handle === h);
      if (c) return c;
    }
    return null;
  };
  let hid = 0;
  for (let i = pending.length - 1; i >= 0; i--) {
    const c = pending[i]!;
    const k = c.n - c.done;
    if (k <= 0) continue;
    switch (c.kind) {
      case 'donBack': {
        const x = card(c.from);
        if (x) x.don += k;
        don.rested -= k;
        don.given += k;
        break;
      }
      case 'stand': {
        const x = card(c.handle);
        if (x) x.rested = true;
        break;
      }
      case 'standDon':
        don.active -= k;
        don.rested += k;
        break;
      case 'draw':
        zones.hand = zones.hand.filter((x) => x.handle !== c.handle);
        zones.deck.unshift(hidden(`staged.deck.${hid++}`));
        break;
      case 'life':
        zones.life.splice(Math.max(0, zones.life.length - k), k);
        for (let j = 0; j < k; j++) zones.deck.unshift(hidden(`staged.deck.${hid++}`));
        break;
      case 'placeDon':
        don.deck += k;
        if (c.rested) don.rested -= k;
        else don.active -= k;
        break;
      case 'restDon':
        don.active += k;
        don.rested -= k;
        break;
      case 'turn': {
        const x = card(c.handle);
        if (x) x.rested = false;
        break;
      }
      case 'returnDon': {
        // Units come back in the order they were taken: active, then rested, then given.
        let left = k;
        don.deck -= k;
        const a = Math.min(left, c.active);
        don.active += a;
        left -= a;
        const r = Math.min(left, c.rested);
        don.rested += r;
        left -= r;
        for (const [h, g] of Object.entries(c.given)) {
          if (left <= 0) break;
          const t = Math.min(left, g);
          const x = card(h);
          if (x) x.don += t;
          don.given += t;
          left -= t;
        }
        break;
      }
      case 'move': {
        const at = zones[c.to].findIndex((x) => x.handle === c.now);
        if (at >= 0) zones[c.to].splice(at, 1);
        const back = c.was ?? hidden(`staged.${c.from}.${hid++}`);
        if (c.from === 'deck')
          zones.deck.unshift(back.card === null ? back : hidden(`staged.deck.${hid++}`));
        else if (c.from === 'stage') zones.stage = [back];
        else zones[c.from].push(back);
        if (c.from === 'characters') slots.push(c.slot ?? slots.length);
        break;
      }
    }
  }
  for (const k of ['active', 'rested', 'given', 'deck'] as const) don[k] = Math.max(0, don[k]);
  // The phase strip follows the step in hand at the start of a turn (Refresh, Draw, DON!!).
  const first = pending[0];
  const phase =
    first?.kind === 'life'
      ? 'setup'
      : first?.group === 'turnStart' && after.turn.phase !== 'setup'
        ? first.kind === 'draw'
          ? 'draw'
          : first.kind === 'placeDon'
            ? 'don'
            : first.kind === 'donBack' || first.kind === 'stand' || first.kind === 'standDon'
              ? 'refresh'
              : after.turn.phase
        : after.turn.phase;
  const view = {
    ...after,
    turn: { ...after.turn, phase },
    decision: null,
    actions: [],
    zones: { ...after.zones, [me]: zones },
    don: { ...after.don, [me]: don },
  } as ProjectedView;
  return { view, slots };
}

/** The steps that may be done now: the first pending one and the rest of its run of one kind. */
export function currentRun(pending: readonly Chore[]): Chore[] {
  const first = pending[0];
  if (!first) return [];
  const run: Chore[] = [];
  for (const c of pending) {
    if (c.kind !== first.kind) break;
    run.push(c);
  }
  return run;
}

const PILE: Partial<Record<ZoneName, string>> = {
  trash: 'your trash',
  hand: 'your hand',
  deck: 'your deck',
  life: 'your Life',
  costArea: 'your cost area',
};

/**
 * What the current run asks, in words: `what` for the bar's heading line, `how` for the gesture
 * (and its click or key path). `name` names a card by its handle.
 */
export function describeRun(
  run: readonly Chore[],
  name: (handle: string) => string,
): { what: string; how: string } {
  const c = run[0];
  if (!c) return { what: '', how: '' };
  const left = c.n - c.done;
  const units = run.reduce((t, x) => t + x.n - x.done, 0);
  const dons = (n: number) => `${n} DON!!`;
  switch (c.kind) {
    case 'donBack':
      return {
        what: `Take ${dons(left)} off ${name(c.from)} and put ${left === 1 ? 'it' : 'them'} in your cost area, rested`,
        how: 'Drag the card’s DON!! to your cost area, or click the card.',
      };
    case 'stand':
      return run.length > 1
        ? {
            what: `Stand up your ${run.length} rested cards`,
            how: 'Click each one to turn it upright.',
          }
        : { what: `Stand up ${name(c.handle)}`, how: 'Click it to turn it upright.' };
    case 'standDon':
      return {
        what: `Stand up your ${dons(units)}`,
        how: 'Sweep across your rested DON!! with the button or finger down to stand them all up, or click your cost area once for each.',
      };
    case 'draw':
      return run.length > 1
        ? {
            what: `Draw ${run.length} cards`,
            how: 'Drag the top card of your deck to your hand, or click your deck, once for each.',
          }
        : {
            what: 'Draw a card',
            how: 'Drag the top card of your deck to your hand, or click your deck.',
          };
    case 'life':
      return {
        what: `Place ${left} Life card${left === 1 ? '' : 's'} face down from the top of your deck`,
        how: 'Drag from your deck to your Life area, or click your deck, once for each.',
      };
    case 'placeDon':
      return {
        what: `Place ${dons(units)} from your DON!! deck in your cost area${c.rested ? ', rested' : ''}`,
        how: 'Drag from your DON!! deck to your cost area to place them all, or click your DON!! deck once for each.',
      };
    case 'restDon':
      return {
        what: `Pay: rest ${dons(units)}`,
        how: 'Sweep across your active DON!! with the button or finger down to rest them all, or click your cost area once for each.',
      };
    case 'turn':
      return run.length > 1
        ? { what: `Turn your ${run.length} cards sideways`, how: 'Click each one to rest it.' }
        : { what: `Turn ${name(c.handle)} sideways`, how: 'Click it to rest it.' };
    case 'returnDon':
      return {
        what: `Return ${dons(units)} to your DON!! deck`,
        how: 'Sweep across your cost area to return them all, or click it once for each.',
      };
    case 'move': {
      const who = c.was ? name(c.was.handle) : 'the card';
      const where = PILE[c.to] ?? c.to;
      return {
        what:
          c.to === 'trash'
            ? `Put ${who} in your trash`
            : c.to === 'hand'
              ? `Put ${who} into your hand`
              : c.to === 'deck'
                ? `Put ${who} on your deck`
                : `Move ${who} to ${where}`,
        how: c.was
          ? `Drag it to ${where}, or click it.`
          : `Drag from your ${c.from === 'deck' ? 'deck' : c.from} to ${where}, or click your ${c.from}.`,
      };
    }
  }
}

/** Where a step's card or piece starts and goes on the board, by zone of the human's side. */
export function choreZones(c: Chore): { from: ZoneName | null; to: ZoneName } {
  switch (c.kind) {
    case 'draw':
      return { from: 'deck', to: 'hand' };
    case 'life':
      return { from: 'deck', to: 'life' };
    case 'placeDon':
      return { from: 'donDeck', to: 'costArea' };
    case 'donBack':
      return { from: null, to: 'costArea' };
    case 'move':
      return { from: c.was ? null : c.from, to: c.to };
    case 'returnDon':
      return { from: 'costArea', to: 'donDeck' };
    default:
      return { from: null, to: 'costArea' };
  }
}

/** Whether a click on a card (`handle`) or one of the human's zones (`zid`) does step `c`. */
export function clickDoes(c: Chore, handle: string | null, zid: string | null): boolean {
  switch (c.kind) {
    case 'stand':
    case 'turn':
      return handle === c.handle;
    case 'donBack':
      return handle === c.from;
    case 'move':
      return c.was ? handle === c.was.handle : zid === c.from;
    case 'draw':
    case 'life':
      return zid === 'deck';
    case 'placeDon':
      return zid === 'donDeck';
    case 'restDon':
    case 'standDon':
    case 'returnDon':
      return zid === 'costArea';
  }
}
