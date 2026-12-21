/**
 * Card definitions copied into state, so `reduce(state, action)` needs no lookup (ARCHITECTURE §2.1:
 * card data is injected at game start and the state stays self-contained plain JSON).
 */
import {
  EVENT_LEADER_IDS,
  hasBaseEffectText,
  printedTimings,
  SCRIPTS,
  scriptReady,
  type Card,
  type RulesClause,
} from '@optcg/cards';
import type { Ability } from './abilities.ts';
import type { CardId, CardLookup } from './api.ts';
import type { Def } from './state.ts';

/**
 * "Under the rules of this game" clauses (effect-dsl.md §4.2 `rules`, CR 8-1-3-3-3). They apply at
 * setup, so they are needed before any effect script exists. M4 moves these into the card scripts.
 */
export const RULES_CLAUSES: Readonly<Record<CardId, { donDeckSize?: number }>> = {
  // OP15-058 Enel: "Under the rules of this game, your DON!! deck consists of 6 cards" (RL-40).
  'OP15-058': { donDeckSize: 6 },
};

/**
 * Deck-construction clauses (G12), for decks checked before any script is loaded (the builder).
 * `deckRulesOf` (deck.ts) reads a loaded script first; a test keeps this table and the scripts equal.
 */
export const DECK_RULES: Readonly<Record<CardId, RulesClause[]>> = {
  // OP12-001 Silvers Rayleigh: "you cannot include cards with a cost of 5 or more in your deck".
  'OP12-001': [{ deckRestriction: { cost: { gte: 5 } } }],
  // OP16-042 Prisoner of Impel Down: "you may have any number of this card in your deck".
  'OP16-042': [{ anyNumberInDeck: true }],
  // ST37-001 Monkey.D.Luffy: "you can only include {Alabasta} type cards in your deck".
  'ST37-001': [{ deckRestriction: { not: { type: 'Alabasta' } } }],
  // OP18-093 Sleeptids: "you may have any number of this card in your deck".
  'OP18-093': [{ anyNumberInDeck: true }],
  // OP08-072 Biscuit Warrior: "you may have any number of this card in your deck".
  'OP08-072': [{ anyNumberInDeck: true }],
  // OP01-075 Pacifista: "you may have any number of this card in your deck".
  'OP01-075': [{ anyNumberInDeck: true }],
  // OP13-079 Imu: "you cannot include Events with a cost of 2 or more in your deck".
  'OP13-079': [{ deckRestriction: { all: [{ category: ['Event'] }, { cost: { gte: 2 } }] } }],
  // P-117 Nami: "you can only include "East Blue" type cards in your deck".
  'P-117': [{ deckRestriction: { not: { type: 'East Blue' } } }],
};

/**
 * The six-colour Monkey.D.Luffy Leaders handed out at sealed events ("Rainbow Luffy"): "This Leader
 * can only be used in designated events according to the rules. This Leader is treated as a card
 * with all card names, types, and attributes according to the rules." They are legal in a sealed
 * deck only (deck.ts), and a name, type or attribute check of them holds (effects/eval.ts). They
 * have no script: the cards have no number and no entry on the official card list to verify a
 * script against (`EVENT_LEADER_IDS` in @optcg/cards).
 * P-800 is the 2023 printing with 4 Life printed (Bandai's errata of 17 Nov 2023 makes it 5);
 * P-900 (Sealed Battle 2024 Vol.2, 5 Life) is the one the app's sealed events use.
 */
export const EVENT_LEADERS: ReadonlySet<CardId> = new Set(EVENT_LEADER_IDS);
/** The Leader of the app's sealed events. */
export const SEALED_LEADER: CardId = 'P-900';

export const STANDARD_DON = 10;
export const DECK_SIZE = 50;
/** A sealed deck (Bandai's sealed rules sheet: "players build a 40-card deck"). */
export const SEALED_DECK_SIZE = 40;
export const MAX_COPIES = 4;
export const OPENING_HAND = 5;

/**
 * Scripts load per set (M6b-0): a scripted card whose script is not loaded would silently play as
 * vanilla, so building it is an error. Callers `await loadScripts(ids)` before starting a game.
 */
function requireScript(id: CardId): void {
  if (!scriptReady(id))
    throw new Error(
      `The effect script of ${id} is not loaded: await loadScripts() before the game.`,
    );
}

export function donDeckSizeFor(leader: CardId): number {
  requireScript(leader);
  // A script's `rules: [{ donDeckSize }]` and the table above say the same thing; either is read.
  const fromScript = SCRIPTS[leader]?.rules?.find((r) => 'donDeckSize' in r);
  if (fromScript && 'donDeckSize' in fromScript) return fromScript.donDeckSize;
  return RULES_CLAUSES[leader]?.donDeckSize ?? STANDARD_DON;
}

export function toDef(card: Card): Def {
  requireScript(card.id);
  const alsoNamed = SCRIPTS[card.id]?.rules?.flatMap((r) => ('alsoNamed' in r ? r.alsoNamed : []));
  const def: Def = {
    id: card.id,
    name: card.name,
    category: card.category,
    colors: card.colors.slice(),
    cost: card.cost,
    power: card.power,
    counter: card.counter,
    life: card.life,
    types: card.types.slice(),
    attributes: card.attributes.slice(),
    keywords: card.keywords.slice(),
    hasTrigger: card.triggerText !== null && card.triggerText !== '',
    // The printed text, for the filters on "no base effect" and "without a [When Attacking] effect".
    baseEffect: hasBaseEffectText(card.effectText, card.triggerText),
    printed: printedTimings(card.effectText),
    // Effect scripts (cards/effects, E-D1); an unscripted card plays for its stats (E-D7, E-D8).
    abilities: (SCRIPTS[card.id]?.abilities ?? []) as Ability[],
  };
  // "Under the rules of this game, also treat this card's name as ..." (EB04-038).
  if (alsoNamed?.length) def.alsoNamed = alsoNamed;
  // "When your deck is reduced to 0, you win the game instead of losing" (OP-03 wave G2); a
  // negated Leader loses it (QA-OP09 Q28), which `ruleProcessing` checks.
  if (SCRIPTS[card.id]?.rules?.some((r) => 'deckOutWins' in r)) def.deckOutWins = true;
  // Held wave G2 and G3 (OP13-003, OP15-022): Leader rules read in `flow.ts` and `ruleProcessing`.
  const toLeader = SCRIPTS[card.id]?.rules?.find((r) => 'donPhaseToLeader' in r);
  if (toLeader && 'donPhaseToLeader' in toLeader) def.donPhaseToLeader = toLeader.donPhaseToLeader;
  if (SCRIPTS[card.id]?.rules?.some((r) => 'deckOutAtEndOfTurn' in r))
    def.deckOutAtEndOfTurn = true;
  if (EVENT_LEADERS.has(card.id)) def.allIdentities = true;
  return def;
}

export class DefTable {
  readonly defs: Record<CardId, Def> = {};
  constructor(readonly lookup: CardLookup) {}

  get(id: CardId): Def {
    let d = this.defs[id];
    if (!d) {
      const card = this.lookup(id);
      if (!card) throw new Error(`Unknown card id ${id}`);
      d = toDef(card);
      this.defs[id] = d;
    }
    return d;
  }
}
