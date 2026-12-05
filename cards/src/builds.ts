import type { Card } from './schema.ts';

/**
 * What a deck list is built for, in a word or two (owner, 2026-12-04: "instead of the tournament it
 * won it should be something it is built for. Standard, Removal tech, etc.").
 *
 * A list is named against the other lists of the same Leader. Its "own" cards are the copies it runs
 * above what every list of that Leader runs. The label says what most of those do, read from the
 * card text (the roles below). It is a description, never a rule: nothing in a game reads it.
 * The meta file changes every week, so the labels are computed (scripts/meta-builds.ts writes
 * `build` on each list) and never written by hand.
 */
export type BuildRole =
  'removal' | 'tempo' | 'hand' | 'defence' | 'ramp' | 'flow' | 'topEnd' | 'other';

/** The label a list gets when half or more of its own cards share a role. */
export const ROLE_LABEL: Record<Exclude<BuildRole, 'other'>, string> = {
  removal: 'Removal tech',
  tempo: 'Tempo tech',
  hand: 'Hand pressure',
  defence: 'Counter-heavy',
  ramp: 'Ramp',
  flow: 'Consistency',
  topEnd: 'Top end',
};

/** What the role does, for the sentence under a deck's name ("Most of its own cards ..."). */
export const ROLE_WORDS: Record<Exclude<BuildRole, 'other'>, string> = {
  removal: 'remove the opponent’s Characters',
  tempo: 'rest or hold back the opponent’s Characters',
  hand: 'make the opponent discard',
  defence: 'defend: Blockers and 2000 Counters',
  ramp: 'add or reuse DON!! cards',
  flow: 'draw or search for cards',
  topEnd: 'are big finishers',
};

export type CardLookup = (id: string) => Card | undefined;
export interface ListEntry {
  id: string;
  count: number;
}

const OPP_CHAR = /opponent['’]s (?:rested |active )?(?:Leader or )?Characters?/i;

/**
 * What a card mainly does, from its printed text. The first match wins, most specific first: a card
 * that removes and also draws is removal. Text about your own cards ("K.O. 1 of your Stages") is not
 * removal.
 */
export function roleOf(card: Card): BuildRole {
  const text = `${card.effectText ?? ''}\n${card.triggerText ?? ''}`;
  // "K.O." is not the end of a sentence.
  const sentences = text.replace(/K\.O\./g, 'KO').split(/(?<=[.:])\s+|\n/);
  const any = (re: RegExp, also?: RegExp) =>
    sentences.some((s) => re.test(s) && (!also || also.test(s)));
  if (
    any(/\bKO (?:up to|all|\d)/i, OPP_CHAR) ||
    any(/(?:bottom|top) of the owner['’]s deck|to the owner['’]s hand/i, /Characters?/i) ||
    any(/trash up to \d+ of your opponent['’]s Characters?/i)
  )
    return 'removal';
  if (any(/\brest (?:up to|all)|cannot attack|cannot be rested|cannot activate/i, /opponent/i))
    return 'tempo';
  if (any(/(?:they|your opponent) trash(?:es)? \d+ cards? from their hand/i)) return 'hand';
  if (
    any(/DON!! cards? from your DON!! deck/i) ||
    any(/set up to \d+ of your DON!! cards as active/i)
  )
    return 'ramp';
  if (any(/look at \d+ cards? from the top of your deck|draw \d+ cards?/i)) return 'flow';
  if (card.keywords.includes('Blocker') || (card.counter ?? 0) >= 2000 || /\[Counter\]/.test(text))
    return 'defence';
  if (card.category === 'Character' && (card.cost ?? 0) >= 8) return 'topEnd';
  return 'other';
}

export interface OwnCard {
  id: string;
  /** Copies above what every list of this Leader runs. */
  count: number;
  name: string;
  role: BuildRole;
  /** Copies above what any other list of this Leader runs: the cards that are this list's alone. */
  alone: number;
  cost: number;
  character: boolean;
}

/** The copies each list runs above the count all lists share, biggest first. */
export function ownCards(
  lists: readonly (readonly ListEntry[])[],
  lookup: CardLookup,
): OwnCard[][] {
  const maps = lists.map((l) => new Map(l.map((c) => [c.id, c.count])));
  return maps.map((m) => {
    const out: OwnCard[] = [];
    for (const [id, n] of m) {
      const shared = Math.min(...maps.map((x) => x.get(id) ?? 0));
      if (n <= shared) continue;
      const card = lookup(id);
      const others = Math.max(0, ...maps.filter((x) => x !== m).map((x) => x.get(id) ?? 0));
      out.push({
        id,
        count: n - shared,
        name: card?.name ?? id,
        role: card ? roleOf(card) : 'other',
        alone: Math.max(0, n - others),
        cost: card?.cost ?? 0,
        character: card?.category === 'Character',
      });
    }
    return out.sort((a, b) => b.count - a.count || b.cost - a.cost || (a.id < b.id ? -1 : 1));
  });
}

/** The role half or more of a list's own copies share, if any. */
export function mainRole(own: readonly OwnCard[]): Exclude<BuildRole, 'other'> | null {
  const copies = own.reduce((s, c) => s + c.count, 0);
  if (copies <= STANDARD_WITHIN) return null;
  const by = new Map<BuildRole, number>();
  for (const c of own) by.set(c.role, (by.get(c.role) ?? 0) + c.count);
  const [role, n] = [...by].sort((x, y) => y[1] - x[1])[0]!;
  return role !== 'other' && n * 2 >= copies ? role : null;
}

/** A list within this many cards of the others is the Leader's standard build. */
export const STANDARD_WITHIN = 4;

export interface Build {
  /** "Standard", "Removal tech", "Queen package". Unique among one Leader's lists. */
  label: string;
  /** The role half or more of the list's own cards share, if any. */
  role: BuildRole | null;
  own: OwnCard[];
}

/**
 * One label per list, unique among them. A list within STANDARD_WITHIN cards of the others is
 * "Standard"; one whose own cards mostly share a role is named for the role; any other is named for
 * its biggest own card ("Queen package"). Two lists that would share a label are told apart by a card.
 */
export function buildsOf(lists: readonly (readonly ListEntry[])[], lookup: CardLookup): Build[] {
  const own = ownCards(lists, lookup);
  const out: Build[] = own.map((cards) => {
    const copies = cards.reduce((s, c) => s + c.count, 0);
    if (lists.length < 2 || copies <= STANDARD_WITHIN)
      return { label: 'Standard', role: null, own: cards };
    const role = mainRole(cards);
    if (role) return { label: ROLE_LABEL[role], role, own: cards };
    return { label: `${signature(cards)[0]!.name} package`, role: null, own: cards };
  });
  const seen = new Set<string>();
  for (const b of out) {
    if (seen.has(b.label)) {
      const base = b.label.replace(/ package$/, '');
      const tell = signature(b.own)
        .filter((c) => !base.includes(c.name))
        .map((c) => (b.label.endsWith(' package') ? `${c.name} package` : `${base} · ${c.name}`))
        .find((l) => !seen.has(l));
      let label = tell ?? b.label;
      for (let i = 2; seen.has(label); i++) label = `${b.label} ${i}`;
      b.label = label;
    }
    seen.add(b.label);
  }
  return out;
}

/** A name longer than this is an Event's quote, not something to call a deck by. */
const NAME_MAX = 24;

/**
 * The cards to name a list by, best first: the ones that are this list's alone, Characters before
 * Events, short names before long quotes, then by copies and cost.
 */
function signature(own: readonly OwnCard[]): OwnCard[] {
  const short = (c: OwnCard) => (c.name.length <= NAME_MAX ? 1 : 0);
  return [...own].sort(
    (a, b) =>
      short(b) - short(a) ||
      b.alone - a.alone ||
      Number(b.character) - Number(a.character) ||
      b.count - a.count ||
      b.cost - a.cost ||
      (a.id < b.id ? -1 : 1),
  );
}

/** "4 Queen, 4 Black Maria, 2 Sugar and 3 more": a list's own cards in words. */
export function ownWords(own: readonly OwnCard[], max = 4): string {
  const twice = new Set(
    own.filter((c) => own.some((o) => o !== c && o.name === c.name)).map((c) => c.id),
  );
  const head = own
    .slice(0, max)
    .map((c) => `${c.count} ${c.name}${twice.has(c.id) ? ` (${c.id})` : ''}`);
  const rest = own.slice(max).reduce((s, c) => s + c.count, 0);
  return rest > 0 ? `${head.join(', ')} and ${rest} more` : head.join(', ');
}

/** The sentence under a deck's name: what sets the list apart from the Leader's other lists. */
export function builtFor(own: readonly OwnCard[], lists: number): string {
  if (lists < 2) return 'The only list on record for this Leader.';
  if (own.length === 0) return 'The cards every list of this Leader runs.';
  const copies = own.reduce((s, c) => s + c.count, 0);
  const words = ownWords(own);
  const role = mainRole(own);
  if (role)
    return `Most of its own cards ${ROLE_WORDS[role]}. Where it differs from this Leader’s other lists: ${words}.`;
  if (copies <= STANDARD_WITHIN)
    return `Within ${copies} card${copies === 1 ? '' : 's'} of this Leader’s other lists: ${words}.`;
  return `Where it differs from this Leader’s other lists: ${words}.`;
}
