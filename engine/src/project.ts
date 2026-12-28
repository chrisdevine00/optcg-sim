/**
 * Projection (ARCHITECTURE §2.7, ADR 0005): what one player may see.
 *
 * Hidden information is hidden at the level of linkage, not only card ids:
 * - **Handles.** A visible card's handle is a hash of (viewer, instance id, projection key). The key
 *   is re-rolled whenever the card enters a hidden zone (deck, hand, face-down Life) and whenever its
 *   deck is shuffled (`ops.moveCard`, `ops.shuffleDeck`), and the new-object rule gives a new id. So
 *   a handle is stable while a card stays visible, differs per viewer, and never links a card across
 *   a secret area. View actions use handles; `actionFromView` maps them back.
 * - **Hidden cards** appear only as positional placeholders (`p2.hand.3`), with no id and no card.
 *   The opponent's hand is placeholders in canonical (positional) order, so its order shows nothing.
 * - **Resolution stack.** Frame locals never appear in a view (redacted by omission).
 * - **Events** pass through `projectEvents`, which strips card ids and ids of hidden moves.
 */
import type {
  CardId,
  Decision,
  GameEvent,
  InstanceId,
  PlayerId,
  PlayerView,
  ViewCard,
  ZoneName,
} from './api.ts';
import { legalActions, wholePicks } from './actions.ts';
import { derive } from './derive.ts';
import { hashString } from './hash.ts';
import { PLAYERS, type State, type Zone } from './state.ts';
import type { Action } from './api.ts';
import { CARD_FIELDS, INSTANCE_ID } from './draft.ts';
import { battleStepOf, deckOutDueOf, extras, publicDecision, zoneIds } from './queries.ts';
import { attackLock } from './effects/eval.ts';

/** Extra runtime fields beyond the frozen `PlayerView`: the open battle and the no-area slot. */
export interface ProjectedView extends PlayerView {
  readonly battle: { attacker: string; target: string; blocker: string | null } | null;
  /** A [Trigger] card being resolved (CR 10-1-5-3). */
  readonly resolving: ViewCard[];
  /**
   * What this player legitimately knows about hidden cards, by positional handle
   * (`p1.deck.0` → card id, also Life and hand placeholders): a revealed deck top, cards put back
   * after a look, a Life card looked at. Cleared when the
   * card moves or its deck is shuffled.
   */
  readonly known: Record<string, CardId>;
  /** M4a: cards this player is looking at right now (`lookAtTop`, CR 11-3-1); theirs alone. */
  readonly looking: ViewCard[];
  /** M4a: when an effect limits what this player may attack (OP17-044), the handles allowed. */
  readonly attackLock: string[] | null;
  /** M4a: delayed effects waiting ("at the end of this turn, …"), public. */
  readonly delayed: { player: PlayerId; card: CardId; turn: number }[];
  /**
   * Held wave G3 (OP15-022, review m6b-held H2): the players whose deck-out loss is due at the end
   * of this turn, public (an empty deck and the Leader are). Absent when none is due.
   */
  readonly deckOutDue?: PlayerId[];
}

const ZONE_NAMES: readonly ZoneName[] = [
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

/** The handle `viewer` sees for a card with this id and projection key. */
export function handleFor(viewer: PlayerId, id: InstanceId, key: string): string {
  return 'h' + hashString(`${viewer}|${id}|${key}`).slice(0, 12);
}

function viewCard(s: State, id: InstanceId, viewer: PlayerId): ViewCard {
  const c = s.cards[id]!;
  const dv = derive(s, id);
  return {
    handle: handleFor(viewer, id, c.key),
    card: c.card,
    rested: c.rested,
    faceUp: c.faceUp,
    don: c.don,
    power: dv.power,
    cost: dv.cost,
    keywords: dv.keywords,
    ...extras(s, id),
  };
}

/** Cards `viewer` is looking at through an effect in progress (CR 11-3-1). */
export function lookingAt(s: State, viewer: PlayerId): InstanceId[] {
  const out: InstanceId[] = [];
  for (const f of s.stack)
    if (f.f === 'effect' && f.controller === viewer && f.look) out.push(...f.look);
  return out;
}

/**
 * Can `viewer` identify this card now: it is in an open area, they are looking at it, or they
 * legitimately know it (`known`). Handles of such cards map back in `actionFromView`.
 */
export function canSee(s: State, id: InstanceId, viewer: PlayerId): boolean {
  return (
    visibleTo(s, id, viewer) || lookingAt(s, viewer).includes(id) || s.known[viewer].includes(id)
  );
}

/** A face-down card: positional handle, no id, no card. */
function hiddenCard(p: PlayerId, zone: ZoneName, i: number): ViewCard {
  return {
    handle: `${p}.${zone}.${i}`,
    card: null,
    rested: false,
    faceUp: false,
    don: 0,
    power: null,
    cost: null,
    keywords: [],
  };
}

/**
 * Is this card being played right now, past the reveal? A card is revealed when it is paid for
 * (CR 2-7-2, the `CardRevealed` event of the `pay` step), so both players know it while it waits,
 * still in its origin zone, at a prompt such as "Character area is full" (M4a-06, OP15-R7). A
 * queued play that has not reached `pay` is not revealed yet.
 */
export function beingPlayed(s: State, id: InstanceId): boolean {
  return s.stack.some((f) => f.f === 'play' && f.card === id && f.step !== 'pay');
}

/** Can `viewer` see this card where it is now (or because it is being played)? */
export function visibleTo(s: State, id: InstanceId, viewer: PlayerId): boolean {
  const c = s.cards[id]!;
  return zoneVisible(c.zone, c.owner, viewer, c.faceUp) || beingPlayed(s, id);
}

export function zoneVisible(
  zone: Zone,
  owner: PlayerId,
  viewer: PlayerId,
  faceUp: boolean,
): boolean {
  switch (zone) {
    case 'deck':
      return false;
    case 'hand':
      return owner === viewer;
    case 'life':
      return faceUp;
    default:
      return true;
  }
}

const cmpStr = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

/**
 * The ids of a zone in the order `viewer` is shown, and how many lead as revealed. The other
 * player's hand lists a card being played first (it is revealed, so where it sat in the hand must
 * not show: ADR 0005 hides "the position of a card in the opponent's hand"); a placeholder's index
 * then counts from after them, so they leave no gap. The cards of that hand the viewer knows (a
 * revealed hand, OP-07 wave G2) come next, in card id order, so their places do not tell when each
 * arrived. Everything else keeps its order.
 */
export function viewOrder(
  s: State,
  viewer: PlayerId,
  p: PlayerId,
  zone: ZoneName,
): { ids: readonly InstanceId[]; lead: number } {
  const ids = zoneIds(s, p, zone);
  if (zone !== 'hand' || p === viewer) return { ids, lead: 0 };
  const up = ids.filter((id) => beingPlayed(s, id));
  const knows = s.known[viewer];
  const known =
    knows.length === 0
      ? []
      : ids
          .filter((id) => !up.includes(id) && knows.includes(id))
          .sort((a, b) => cmpStr(s.cards[a]!.card, s.cards[b]!.card) || cmpStr(a, b));
  if (up.length === 0 && known.length === 0) return { ids, lead: 0 };
  const rest = ids.filter((id) => !up.includes(id) && !known.includes(id));
  return { ids: [...up, ...known, ...rest], lead: up.length };
}

function zonesFor(s: State, viewer: PlayerId): PlayerView['zones'] {
  const out = {} as Record<PlayerId, Record<ZoneName, ViewCard[]>>;
  for (const p of PLAYERS) {
    const z = {} as Record<ZoneName, ViewCard[]>;
    for (const zone of ZONE_NAMES) {
      const { ids, lead } = viewOrder(s, viewer, p, zone);
      z[zone] = ids.map((id, i) =>
        visibleTo(s, id, viewer) ? viewCard(s, id, viewer) : hiddenCard(p, zone, i - lead),
      );
    }
    out[p] = z;
  }
  return out;
}

function donFor(s: State): PlayerView['don'] {
  const out = {} as Record<
    PlayerId,
    { deck: number; active: number; rested: number; given: number }
  >;
  for (const p of PLAYERS) {
    const ps = s.players[p];
    let given = 0;
    for (const id of [ps.leader, ...ps.characters]) given += s.cards[id]!.don;
    out[p] = { deck: ps.donDeck, active: ps.donActive, rested: ps.donRested, given };
  }
  return out;
}

export const GENERIC_PROMPT: Record<Decision['kind'], string> = {
  roll: 'Your opponent is rolling their die.',
  chooseFirst: 'Your opponent is choosing who goes first.',
  mulligan: 'Your opponent is deciding whether to redraw.',
  main: "It is your opponent's Main Phase.",
  block: 'Your opponent is choosing whether to block.',
  counter: 'Your opponent is choosing Counters.',
  trigger: 'Your opponent is taking damage.',
  optional: 'Your opponent is deciding whether to use an effect.',
  choose: 'Your opponent is choosing.',
  order: 'Your opponent is ordering effects.',
};

const ACTION_CARD_FIELDS = ['card', 'target', 'attacker', 'blocker', 'choice', 'first'] as const;

/** An id that names a card, alone or as `<id>#<ability>` (a pending effect, `order.first`). */
function mapRef(v: string, f: (id: string) => string | undefined): string | undefined {
  const h = v.indexOf('#');
  const head = h < 0 ? v : v.slice(0, h);
  const m = f(head);
  return m === undefined ? undefined : m + (h < 0 ? '' : v.slice(h));
}

/** Re-express an engine action in `viewer`'s handles. */
function actionToView(s: State, viewer: PlayerId, a: Action): Action {
  let out: Record<string, unknown> | null = null;
  for (const f of ACTION_CARD_FIELDS) {
    const v = (a as Record<string, unknown>)[f];
    if (f === 'choice' && v && typeof v === 'object' && 'card' in v) {
      const dc = v as { from: 'given'; card: InstanceId };
      (out ??= { ...a })[f] = { ...dc, card: handleFor(viewer, dc.card, s.cards[dc.card]!.key) };
    } else if (typeof v === 'string') {
      const m = mapRef(v, (id) =>
        s.cards[id] ? handleFor(viewer, id, s.cards[id]!.key) : undefined,
      );
      if (m !== undefined) (out ??= { ...a })[f] = m;
    }
  }
  return (out ?? a) as Action;
}

/**
 * Map an action expressed in `player`'s view handles back to engine instance ids, for the session
 * store to pass to `reduce`. Handles of cards the player cannot see do not resolve.
 */
export function actionFromView(s: State, player: PlayerId, a: Action): Action {
  const byHandle = new Map<string, InstanceId>();
  for (const id of Object.keys(s.cards)) {
    if (canSee(s, id, player)) byHandle.set(handleFor(player, id, s.cards[id]!.key), id);
  }
  let out: Record<string, unknown> | null = null;
  for (const f of ACTION_CARD_FIELDS) {
    const v = (a as Record<string, unknown>)[f];
    if (f === 'choice' && v && typeof v === 'object' && 'card' in v) {
      const dc = v as { from: 'given'; card: string };
      (out ??= { ...a })[f] = { ...dc, card: byHandle.get(dc.card) ?? dc.card };
    } else if (typeof v === 'string') {
      (out ??= { ...a })[f] = mapRef(v, (h) => byHandle.get(h)) ?? v;
    }
  }
  return (out ?? a) as Action;
}

export function project(s: State, player: PlayerId): ProjectedView {
  const h = (id: InstanceId): string => handleFor(player, id, s.cards[id]?.key ?? '');
  const dec = publicDecision(s);
  const mine = dec !== null && dec.player === player;
  const decision: Decision | null =
    dec === null
      ? null
      : mine
        ? viewDecision(s, dec, player)
        : { kind: dec.kind, player: dec.player, prompt: GENERIC_PROMPT[dec.kind] };
  const lock =
    s.decision?.kind === 'main' && s.decision.player === player ? attackLock(s, player) : null;
  const knownMap: Record<string, CardId> = {};
  // Every hidden position holding a card the player knows, under the placeholder's own handle
  // (OP15-R7 sibling: a known Life card was in the skeleton's seen set but not in the view).
  for (const p of PLAYERS) {
    for (const zone of ['deck', 'life', 'hand'] as const) {
      const { ids, lead } = viewOrder(s, player, p, zone);
      ids.forEach((id, i) => {
        if (s.known[player].includes(id) && !visibleTo(s, id, player))
          knownMap[`${p}.${zone}.${i - lead}`] = s.cards[id]!.card;
      });
    }
  }
  const due = deckOutDueOf(s);
  const picks = mine ? wholePicks(s) : undefined;
  return {
    player,
    decision,
    actions: mine ? legalActions(s).map((a) => actionToView(s, player, a)) : [],
    ...(picks ? { picks: picks.map((a) => actionToView(s, player, a)) } : {}),
    turn: {
      number: s.turn,
      activePlayer: s.active,
      phase: s.phase,
      battleStep: battleStepOf(s),
      ...(s.extra?.current ? { extra: true as const } : {}),
    },
    result: s.result,
    zones: zonesFor(s, player),
    don: donFor(s),
    battle: s.battle && {
      attacker: h(s.battle.attacker),
      target: h(s.battle.target),
      blocker: s.battle.blocker && h(s.battle.blocker),
    },
    resolving: s.resolving.map((id) => viewCard(s, id, player)),
    known: knownMap,
    looking: lookingAt(s, player).map((id) => viewCard(s, id, player)),
    attackLock: lock && lock.map(h),
    delayed: s.delayed.map((x) => ({ player: x.controller, card: x.cardId, turn: x.turn })),
    ...(due.length > 0 ? { deckOutDue: due } : {}),
    ...(s.setup.rolls && s.phase === 'setup' ? { rolls: s.setup.rolls } : {}),
    __brand: 'PlayerView',
  };
}

/** The decider's own decision, with ids re-expressed as their handles. */
function viewDecision(s: State, dec: Decision, viewer: PlayerId): Decision {
  const toHandle = (id: string): string | undefined =>
    s.cards[id] ? handleFor(viewer, id, s.cards[id]!.key) : undefined;
  const out: Decision = { ...dec };
  if (dec.source) {
    const { instance, ...rest } = dec.source;
    out.source = { ...rest };
    if (instance && toHandle(instance)) out.source.handle = toHandle(instance)!;
  }
  if (dec.options)
    out.options = dec.options.map((o) => ({ id: mapRef(o.id, toHandle) ?? o.id, label: o.label }));
  return out;
}

/**
 * Events as `viewer` may see them (ARCHITECTURE §2.7 "projected events"). Instance ids become the
 * viewer's handles. A move the viewer cannot see keeps only its zones and owner: no card, no handle.
 */
export function projectEvents(events: readonly GameEvent[], viewer: PlayerId): GameEvent[] {
  return events.map((e) => {
    const keys = (e.keys ?? {}) as Record<string, string>;
    const out: GameEvent = { ...e };
    delete out.keys;
    if (e.type === 'CardMoved') {
      const owner = e.owner as PlayerId;
      const hideFrom = !zoneVisible(e.from as Zone, owner, viewer, e.wasFaceUp === true);
      const hideTo = !zoneVisible(e.to as Zone, owner, viewer, e.faceUp === true);
      if (hideFrom) delete out.instance;
      if (hideTo) delete out.newInstance;
      if (hideFrom && hideTo && e.revealed !== true) delete out.card;
    }
    for (const f of CARD_FIELDS) {
      const v = out[f];
      if (typeof v === 'string' && keys[f] !== undefined) out[f] = handleFor(viewer, v, keys[f]);
    }
    // No raw instance id ever reaches a view (M2-17): a field with no key is dropped.
    for (const [k, v] of Object.entries(out)) {
      if (typeof v === 'string' && INSTANCE_ID.test(v)) Reflect.deleteProperty(out, k);
    }
    return out;
  });
}
