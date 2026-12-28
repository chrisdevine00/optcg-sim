/**
 * Semantic hash (ARCHITECTURE §2.9, ADR 0004). It hashes a canonical *game summary*: card ids per
 * zone in order, card states, given DON!!, DON!! counts, modifiers by kind and amount, turn, phase,
 * battle, decision, pending effects and interpreter frames, result and the RNG state. Instance ids are replaced by board positions, so a
 * refactor that changes id allocation or field names, but not the game, keeps every golden hash.
 */
import type { InstanceId } from './api.ts';
import { PLAYERS, type State } from './state.ts';

const ZONES = ['leader', 'characters', 'stage', 'hand', 'deck', 'life', 'trash'] as const;

export function summary(s: State, dedupeMods = false): unknown {
  const pos = new Map<InstanceId, string>();
  const players: Record<string, unknown> = {};
  for (const p of PLAYERS) {
    const ps = s.players[p];
    const z: Record<string, unknown> = {};
    for (const zone of ZONES) {
      const ids = zone === 'leader' ? [ps.leader] : ps[zone];
      z[zone] = ids.map((id, i) => {
        pos.set(id, `${p}.${zone}.${i}`);
        const c = s.cards[id]!;
        const parts: (string | number)[] = [c.card];
        if (c.rested) parts.push('R');
        if (c.faceUp && (zone === 'life' || zone === 'deck' || zone === 'hand')) parts.push('U');
        if (c.don) parts.push(`D${c.don}`);
        if (c.played === s.turn && (zone === 'characters' || zone === 'stage')) parts.push('P');
        return parts.join(':');
      });
    }
    z.don = [ps.donDeck, ps.donActive, ps.donRested];
    players[p] = z;
  }
  s.resolving.forEach((id, i) => pos.set(id, `resolving.${i}`));
  // Replace every instance id anywhere in a value with its board position (M2-08).
  const canon = (v: unknown): unknown => {
    if (typeof v === 'string') {
      // An id alone, or a compound key that starts with one (`$abc1234/ability`).
      const m = ID.exec(v);
      return m ? (pos.get(m[1]!) ?? 'gone') + (m[2] ?? '') : v;
    }
    if (Array.isArray(v)) return v.length === 0 ? v : v.map(canon);
    if (v && typeof v === 'object')
      return Object.fromEntries(
        Object.keys(v)
          .sort()
          .map((k) => [k, canon((v as Record<string, unknown>)[k])]),
      );
    return v;
  };
  const mods = s.mods
    .map((m) => {
      const { id: _id, ...rest } = m;
      return JSON.stringify(canon(rest));
    })
    .sort();
  // `dedupeMods` reads the modifiers as a set: a second identical restriction changes nothing.
  const modSet = dedupeMods ? [...new Set(mods)] : mods;
  const dec = s.decision;
  return {
    turn: s.turn,
    active: s.active,
    first: s.first,
    phase: s.phase,
    players,
    resolving: s.resolving.map((id) => s.cards[id]!.card),
    // Projection keys and batch counters are bookkeeping, not game (M4a-12): drop the keys and keep
    // only which pending effects share a batch, by queue position.
    battle: s.battle && canon({ ...s.battle, keys: undefined }),
    decision: dec && canon({ ...dec, prompt: undefined }),
    // Pending obligations: remaining damage, play steps, queued auto effects (M2-08).
    stack: canon(
      s.stack.map((f) => {
        if (f.f === 'play' && f.batch !== undefined) return { ...f, batch: 0 };
        // Removal groups are counters: keep only which frames share one, by stack position.
        if ((f.f === 'ko' || f.f === 'remove') && f.group !== undefined)
          return { ...f, group: s.stack.findIndex((x) => 'group' in x && x.group === f.group) };
        return f;
      }),
    ),
    pending: canon(
      s.pending.map((e) => ({
        ...e,
        key: undefined,
        batch: s.pending.findIndex((x) => x.batch === e.batch),
      })),
    ),
    delayed: canon((s.delayed ?? []).map((x) => ({ ...x, key: undefined }))),
    // What each player knows of hidden cards changes what they can do (M4a-12).
    known: Object.fromEntries(
      PLAYERS.map((p) => [p, (s.known?.[p] ?? []).map((id) => pos.get(id) ?? 'gone').sort()]),
    ),
    mods: modSet,
    oncePerTurn: s.oncePerTurn.map(canon),
    // This turn's K.O.s and Event activations, only in a game where a card reads them (G26).
    // The cards that battled this turn (held wave G1) by board position, as every instance id.
    hist:
      s.hist && s.hist.turn === s.turn
        ? s.hist.battled
          ? { ...s.hist, battled: canon(s.hist.battled) }
          : s.hist
        : undefined,
    // Extra turns owed and each player's turn count, only once one was granted (OP-05 wave G6).
    extra: s.extra,
    // A deck-out delayed to the end of a turn (held wave G3), only once one was.
    ...(s.deckOutDue ? { deckOutDue: s.deckOutDue } : {}),
    // The opening die roll while it is under way, only in a game that has one.
    ...(s.setup.rolls && s.phase === 'setup' ? { rolls: s.setup.rolls } : {}),
    result: s.result,
    rng: s.rng,
  };
}

/** Engine instance ids (`Draft.newId`, M2-22): `$` plus 7 characters, optionally a `/…` or `#…` tail. */
const ID = /^(\$[a-z0-9]{7})([/#].*)?$/;

/** One cyrb53 finalisation: the 53-bit digest as 14 hex digits. */
function fin(h1: number, h2: number): string {
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507);
  h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507);
  h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16).padStart(14, '0');
}

/**
 * Two 53-bit cyrb53 digests (seeds 0 and 0x9e3779b9) of `str` for a 106-bit result, computed in one
 * pass over the string (the same values as running cyrb53 twice).
 */
export function hashString(str: string): string {
  const S = 0x9e3779b9;
  let a1 = 0xdeadbeef;
  let a2 = 0x41c6ce57;
  let b1 = 0xdeadbeef ^ S;
  let b2 = 0x41c6ce57 ^ S;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    a1 = Math.imul(a1 ^ ch, 2654435761);
    a2 = Math.imul(a2 ^ ch, 1597334677);
    b1 = Math.imul(b1 ^ ch, 2654435761);
    b2 = Math.imul(b2 ^ ch, 1597334677);
  }
  return fin(a1, a2) + fin(b1, b2);
}

/**
 * The semantic hash. `dedupeMods` (default false: goldens and records are unchanged) reads the
 * modifiers as a set, so a state that differs only by a repeated identical modifier hashes equal;
 * the AI uses it to tell a repeatable no-op activation from a real one.
 */
export function summaryHash(s: State, dedupeMods = false): string {
  return hashString(JSON.stringify(summary(s, dedupeMods)));
}
