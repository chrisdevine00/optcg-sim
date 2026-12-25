/**
 * Deck construction checks (CR 5-1-2; Standard format, rulings RL-37, ADR 0011). One source for the
 * deck builder, Setup and game start (flows F17 step 7): `createGame` uses the CR checks through
 * `validateDeck`, and the builder and Setup add the format checks.
 *
 * Each issue names its rule and the card numbers involved, so a UI can highlight them. A card the
 * data does not know is an error: the engine cannot play it.
 */
import {
  isReleased,
  SCRIPTS,
  type Card,
  type Cmp,
  type Filter,
  type Legality,
  type RulesClause,
} from '@optcg/cards';
import type { CardId, CardLookup, DeckSpec } from './api.ts';
import { DECK_RULES, DECK_SIZE, EVENT_LEADERS, MAX_COPIES, SEALED_DECK_SIZE } from './defs.ts';

/**
 * `standard`: CR plus Standard legality. `extra`: CR plus bans and pairs. `free`: CR only.
 * `sealed`: Bandai's sealed rules sheet ("One Piece Card Game Sealed Format Rules", linked from the
 * OP-18 release event): a 40-card deck from the packs you opened, deck colour requirements
 * ignored, no 4-copy limit, nothing banned; the Leader is an event Leader (`EVENT_LEADERS`).
 */
export type DeckFormat = 'standard' | 'extra' | 'free' | 'sealed';

/** How many cards a deck of this format holds. */
export const deckSizeFor = (format: DeckFormat): number =>
  format === 'sealed' ? SEALED_DECK_SIZE : DECK_SIZE;
/** The most copies of one card number, or null where the format sets no limit. */
export const copyLimitFor = (format: DeckFormat): number | null =>
  format === 'sealed' ? null : MAX_COPIES;

export type DeckIssueCode =
  | 'unknownLeader'
  | 'notLeader'
  | 'size'
  | 'unknownCard'
  | 'leaderInDeck'
  | 'color'
  | 'copies'
  | 'deckRestriction'
  | 'banned'
  | 'restricted'
  | 'bannedPair'
  | 'rotated'
  | 'legalityUnknown'
  | 'unreleased'
  /** An event Leader outside a sealed deck, or a sealed deck led by another Leader. */
  | 'eventLeader'
  /** Sealed: more copies of a card than the opened packs hold. */
  | 'notInPool';

export interface DeckIssue {
  code: DeckIssueCode;
  /** `error` blocks play; `warning` is shown but allows it (a card whose legality no source gives yet). */
  severity: 'error' | 'warning';
  /** Rule reference, e.g. "CR 5-1-2-3" or "Standard (banned 2026-10-12)". */
  rule: string;
  /** Card numbers involved. */
  cards: CardId[];
  message: string;
}

const label = (c: Card | undefined, id: CardId) => (c ? `${id} ${c.name}` : id);

/**
 * The deck-construction clauses of a card's rules text (G12): "you may have any number of this card
 * in your deck" and "you cannot include cards with ... in your deck". Read from the card's script
 * when it is loaded, else from `DECK_RULES` (a deck is checked in the builder before any script is
 * loaded; a test keeps the two equal).
 */
export function deckRulesOf(id: CardId): readonly RulesClause[] {
  const script = SCRIPTS[id];
  return script ? (script.rules ?? []) : (DECK_RULES[id] ?? []);
}

const cmpHolds = (v: number | null, k: Cmp): boolean => {
  if (v === null) return false;
  if ('lte' in k) return typeof k.lte === 'number' && v <= k.lte;
  if ('gte' in k) return typeof k.gte === 'number' && v >= k.gte;
  return typeof k.eq === 'number' && v === k.eq;
};

/**
 * Does a card of the deck match a `deckRestriction` filter? Printed values only; the validator
 * (`deckFilter`) accepts exactly the keys read here, with numeric comparisons.
 */
export function cardMatchesDeckFilter(c: Card, f: Filter): boolean {
  if ('category' in f) return f.category.includes(c.category);
  if ('cost' in f) return cmpHolds(c.cost, f.cost);
  if ('baseCost' in f) return cmpHolds(c.cost, f.baseCost);
  if ('power' in f) return cmpHolds(c.power, f.power);
  if ('basePower' in f) return cmpHolds(c.power, f.basePower);
  if ('hasCounter' in f) return (c.counter ?? 0) > 0 === f.hasCounter;
  if ('type' in f) return c.types.includes(f.type);
  if ('typeIncludes' in f) return c.types.some((t) => t.includes(f.typeIncludes));
  if ('name' in f) return c.name === f.name;
  if ('nameIncludes' in f) return c.name.includes(f.nameIncludes);
  if ('color' in f) return c.colors.includes(f.color);
  if ('attribute' in f) return c.attributes.includes(f.attribute);
  if ('multicolor' in f) return c.colors.length > 1;
  if ('hasTrigger' in f) return (c.triggerText !== null && c.triggerText !== '') === f.hasTrigger;
  if ('all' in f) return f.all.every((g) => cardMatchesDeckFilter(c, g));
  if ('any' in f) return f.any.some((g) => cardMatchesDeckFilter(c, g));
  if ('not' in f) return !cardMatchesDeckFilter(c, f.not);
  return false;
}

/** Every problem with a deck, CR checks first, then the format's. Empty when legal. */
export function deckIssues(
  deck: DeckSpec,
  lookup: CardLookup,
  format: DeckFormat = 'standard',
  /** The rules clauses of a card (tests pass their own; the default reads the scripts). */
  rulesOf: (id: CardId) => readonly RulesClause[] = deckRulesOf,
  /** Sealed: the cards opened (one id per copy). Given, every card of the deck must come from it. */
  pool?: readonly CardId[],
  /** Today (`YYYY-MM-DD`, UTC), to hold back cards not out yet; the engine reads no clock. */
  today?: string,
): DeckIssue[] {
  const out: DeckIssue[] = [];
  const err = (code: DeckIssueCode, rule: string, cards: CardId[], message: string) =>
    out.push({ code, severity: 'error', rule, cards, message });

  const leader = lookup(deck.leader);
  if (!leader) {
    err('unknownLeader', 'CR 5-1-2', [deck.leader], `Unknown Leader card ${deck.leader}.`);
    return out;
  }
  if (leader.category !== 'Leader')
    err('notLeader', 'CR 5-1-2', [deck.leader], `${label(leader, deck.leader)} is not a Leader.`);
  const sealed = format === 'sealed';
  const size = deckSizeFor(format);
  if (deck.main.length !== size) {
    const n = deck.main.length;
    const fix = n > size ? `remove ${n - size}` : `add ${size - n}`;
    err(
      'size',
      sealed ? 'Sealed rules' : 'CR 5-1-2',
      [],
      `${n} cards: the deck needs exactly ${size} (${fix}).`,
    );
  }
  // "This Leader can only be used in designated events according to the rules."
  if (EVENT_LEADERS.has(deck.leader) !== sealed)
    err(
      'eventLeader',
      sealed ? 'Sealed rules' : `${deck.leader} (Leader rule)`,
      [deck.leader],
      sealed
        ? `${label(leader, deck.leader)} is not an event Leader: a sealed deck here is led by the six-color Monkey.D.Luffy.`
        : `${label(leader, deck.leader)} can only be used in designated events (a sealed event).`,
    );
  const have = new Map<CardId, number>();
  for (const id of pool ?? []) have.set(id, (have.get(id) ?? 0) + 1);

  const counts = new Map<CardId, number>();
  for (const id of deck.main) counts.set(id, (counts.get(id) ?? 0) + 1);
  for (const [id, n] of counts) {
    const c = lookup(id);
    if (!c) {
      err('unknownCard', 'CR 5-1-2', [id], `Unknown card ${id}.`);
      continue;
    }
    if (c.category === 'Leader')
      err(
        'leaderInDeck',
        'CR 5-1-2-1',
        [id],
        `${label(c, id)} is a Leader; the deck holds only Characters, Events and Stages.`,
      );
    // Sealed: "can ignore deck colour requirements based on their leader".
    const off = sealed ? [] : c.colors.filter((x) => !leader.colors.includes(x));
    if (off.length)
      err(
        'color',
        'CR 5-1-2-2',
        [id],
        `${label(c, id)} is ${off.join(' and ')}, a color the Leader does not have.`,
      );
    const anyNumber = rulesOf(id).some((r) => 'anyNumberInDeck' in r);
    if (pool && n > (have.get(id) ?? 0))
      err(
        'notInPool',
        'Sealed rules',
        [id],
        (have.get(id) ?? 0) === 0
          ? `${label(c, id)} is not among the cards you opened.`
          : `${n} copies of ${label(c, id)}: you opened ${have.get(id)}.`,
      );
    // Sealed: "There is no 4-card limit".
    if (!sealed && n > MAX_COPIES && !anyNumber)
      err(
        'copies',
        'CR 5-1-2-3',
        [id],
        `${n} copies of ${id}; the limit is ${MAX_COPIES} per card number.`,
      );
  }
  // "Under the rules of this game, you cannot include cards ... in your deck" (G12): the Leader's.
  for (const r of rulesOf(deck.leader)) {
    if (!('deckRestriction' in r)) continue;
    const banned = [...counts.keys()].filter((id) => {
      const c = lookup(id);
      return !!c && cardMatchesDeckFilter(c, r.deckRestriction);
    });
    if (banned.length)
      err(
        'deckRestriction',
        `${deck.leader} (Leader rule)`,
        banned,
        `${label(leader, deck.leader)} forbids ${banned.map((id) => label(lookup(id), id)).join(', ')} in the deck.`,
      );
  }
  if (format === 'free' || format === 'sealed') return out;

  // Format checks: the Leader and every card number in the deck.
  const ids = [deck.leader, ...counts.keys()];
  const legalityOf = (id: CardId): Legality | null => {
    const c = lookup(id);
    return c ? c.legality[format] : null;
  };
  const name = format === 'standard' ? 'Standard' : 'Extra Regulation';
  const seenPairs = new Set<string>();
  for (const id of ids) {
    const l = legalityOf(id);
    if (!l) continue;
    const c = lookup(id);
    if (today && !deck.allowPreview && c && !isReleased(c, today))
      err(
        'unreleased',
        `${name} (release date)`,
        [id],
        `${label(c, id)} is not out until ${c.availableFrom}. Turn on "Allow preview cards" to play it early.`,
      );
    if (l.status === 'banned')
      err(
        'banned',
        `${name} (banned ${l.reason ?? ''})`.trim(),
        [id],
        `${label(c, id)} is banned (${l.reason ?? 'undated notice'}).`,
      );
    else if (l.status === 'restricted' && (counts.get(id) ?? 1) > (l.limit ?? 1))
      err(
        'restricted',
        `${name} (restricted)`,
        [id],
        `${counts.get(id)} copies of ${label(c, id)}: it is restricted to ${l.limit ?? 1}.`,
      );
    else if (l.status === 'rotated')
      err(
        'rotated',
        `${name} (${l.reason ?? 'rotated'})`,
        [id],
        `${label(c, id)} is not in ${name} (${l.reason ?? 'rotated'}).`,
      );
    // A card not out yet has no cited block; a deck that allows it says so already.
    else if (l.status === 'unknown' && !(deck.allowPreview && today && c && !isReleased(c, today)))
      out.push({
        code: 'legalityUnknown',
        severity: 'warning',
        rule: name,
        cards: [id],
        message: `${label(c, id)}: no cited source gives its ${name} legality yet (${l.reason ?? 'unknown'}).`,
      });
    for (const other of l.bannedWith ?? []) {
      if (other !== deck.leader && !counts.has(other)) continue;
      const key = [id, other].sort().join('+');
      if (seenPairs.has(key)) continue;
      seenPairs.add(key);
      err(
        'bannedPair',
        `${name} (banned pair)`,
        [id, other],
        `${label(c, id)} and ${label(lookup(other), other)} may not be in the same deck.`,
      );
    }
  }
  return out;
}

/** Errors only (what blocks play). */
export const deckErrors = (
  deck: DeckSpec,
  lookup: CardLookup,
  format: DeckFormat = 'standard',
  pool?: readonly CardId[],
  today?: string,
) =>
  deckIssues(deck, lookup, format, deckRulesOf, pool, today).filter((i) => i.severity === 'error');
