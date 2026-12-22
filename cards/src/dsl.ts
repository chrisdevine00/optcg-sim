/**
 * The effect DSL (docs/research/effect-dsl.md §4, decisions E-D1..E-D11). A card script is typed,
 * JSON-serializable data: no functions, closures or classes (ADR 0003, ADR 0006). The engine's
 * interpreter (`engine/src/effects/`) runs it; a script says what the card says, and the engine owns
 * every rule that applies to all cards (timing, costs, "up to", Once Per Turn, replacement order).
 *
 * Scripts live in `cards/effects/<SET>/<CARD-ID>.ts`, one `CardScript` per card number, and are
 * validated by `validateScript` (`dsl-validate.ts`) in CI (E-D1).
 *
 * The vocabulary below is the full §4.14 sketch. The runtime implements the part the meta needs
 * (M4a: Rocks and Kaido; M4b wave 1: the other 143 meta cards, effect-dsl.md §4.15);
 * `validateScript` rejects anything the runtime does not implement, so a script can never silently
 * do nothing (see `IMPLEMENTED` in `dsl-validate.ts`).
 */
import type { PrintedTiming } from './printed.ts';
import type { Attribute, CardCategory, Color, Keyword } from './schema.ts';

export type { Keyword };
/** Relative players: `you` controls the ability's source; `opponent` is the other player. */
export type P = 'you' | 'opponent';
/** Names a `may` step, or a `do` step that did something, for `ifDid` ("If you do"). */
export type Label = string;
/** Names a bound selection (`bind`), read back with `{ ref }`. */
export type Name = string;

export interface CardScript {
  /** Card number, e.g. `OP17-058`. */
  cardId: string;
  /**
   * `textHash(effectText, triggerText)` of the verified card text the script was written from.
   * A test fails when the card data's text changes, so the script is re-verified (PROMPT.md M1).
   */
  textHash: string;
  /** Where the text was verified (the card's override and any person-scale check). */
  verified: { source: string; date: string; note?: string };
  /** Printed keyword lines. Must equal the verified override's `keywords` (E-D7). */
  keywords?: Keyword[];
  rules?: RulesClause[];
  abilities: Ability[];
  /** Official rulings the script and its test follow (rulings.md RL entries, per-set Q&A rows). */
  rulings?: string[];
}

export type RulesClause =
  | { donDeckSize: number }
  | { alsoNamed: string[] }
  /**
   * "When your deck is reduced to 0, you win the game instead of losing, according to the rules"
   * (OP-03 wave G2, OP03-040): a Leader's rule, read at every rule processing (CR 9-2-1-2); a
   * negated Leader loses it (QA-OP09 Q28, Q33, Q37: a negated Nami with an empty deck loses).
   */
  | { deckOutWins: true }
  /**
   * "If you have any DON!! cards on your field, 1 DON!! card placed during your DON!! Phase is
   * given to your Leader" (held wave G2, OP13-003): a Leader's rule, read in the DON!! Phase
   * (CR 6-4) unless the Leader is negated (QA-OP13 Q4). The DON!! on the field are counted before
   * the new ones are placed; the give fires `donGiven` watchers as any give does.
   */
  | { donPhaseToLeader: 1 }
  /**
   * "You do not lose when your deck has 0 cards. You lose at the end of the turn in which your deck
   * becomes 0 cards" (held wave G3, OP15-022): a Leader's rule. A deck-out of its player at a rule
   * processing, the Leader not negated then (QA-OP10 OP10-098), is a loss due at the end of that
   * turn, whatever the deck holds by then (QA-OP15 Brook).
   */
  | { deckOutAtEndOfTurn: true }
  | { anyNumberInDeck: true }
  | { deckRestriction: Filter };

interface AbilityBase {
  /** Lower-case id, unique on the card: `on-play`, `opp-attack`, `counter`. */
  id: string;
  /** Short plain-language summary for prompts and logs, e.g. "Give −2000 power". */
  label?: string;
  oncePerTurn?: true;
  conditions?: Condition[];
}

export type AutoAbility = AbilityBase & {
  kind: 'auto';
  /** Two entries are one ability with a shared Once Per Turn ("[When Attacking]/[On Your Opponent's Attack]"). */
  when: AutoTiming[];
  /** "You may" in the effect itself. An auto with a `cost` is optional by construction (CR 8-3-1-4). */
  optional?: true;
  cost?: Cost[];
  effect: Effect;
};
export type ActivateAbility = AbilityBase & {
  kind: 'activate';
  when: ActivateTiming | ActivateTiming[];
  cost?: Cost[];
  /**
   * The cost is worded "you may" (CR 8-3-1-4). On an Event, playing the card (paying its printed
   * cost and trashing it) is separate from this cost, which is then asked and may be declined: the
   * effect alone does not activate (DECISIONS 2026-10-29, B-1).
   */
  costOptional?: true;
  effect: Effect;
};
export type TriggerAbility = AbilityBase & { kind: 'trigger'; cost?: Cost[]; effect: Effect };
export type PermanentAbility = AbilityBase & {
  kind: 'permanent';
  /** Where the card must be for the effect to apply (default `field`). */
  zone?: 'field' | 'hand';
  apply: Continuous[];
};
export type ReplacementAbility = AbilityBase & {
  kind: 'replacement';
  /**
   * One event, or a list of K.O. / removal events that one ability covers with a single Once Per
   * Turn ("would be K.O.'d or would be removed from the field by your opponent's effect", G14 b).
   */
  replaces: ReplaceEvent | ReplaceEvent[];
  /** "you may … instead" (every meta replacement is optional). */
  optional: boolean;
  instead: Cost[] | Effect;
};
export type Ability =
  AutoAbility | ActivateAbility | TriggerAbility | PermanentAbility | ReplacementAbility;

export type ActivateTiming = 'activateMain' | 'main' | 'counter';
export type NamedTiming =
  | 'onPlay'
  | 'whenAttacking'
  | 'onOpponentAttack'
  | 'onBlock'
  | 'onKO'
  | 'endOfYourTurn'
  | 'endOfOpponentsTurn'
  | 'startOfYourTurn'
  | 'startOfGame';
export type AutoTiming =
  | NamedTiming
  /**
   * `from`: where the card was played from (`trash`: "played from your trash"); `via`: how it was
   * played, `rule` (the normal play from hand), `effect` (any effect) or `characterEffect` (an
   * effect whose source is a Character) (M6b wave 3, G25).
   */
  | {
      event: 'cardPlayed';
      by: P;
      filter?: Filter;
      from?: 'hand' | 'trash';
      via?: 'rule' | 'effect' | 'characterEffect';
    }
  | { event: 'eventActivated'; by: P }
  | { event: 'blockerActivated'; by: P }
  /**
   * "When a [Trigger] activates" (G56): a Life card's [Trigger] is activated (the damaged player
   * chose to reveal and use it), not merely added to a hand. `by` is the player whose [Trigger]
   * it is, relative to the watcher; `any` is either player's. The effect resolves after the
   * [Trigger] has (pending effects wait for the damage processing to end).
   */
  | { event: 'triggerActivated'; by: P | 'any' }
  /** "When your Leader … attacks" (`attacker`) or "… is attacked" (`target`). */
  | { event: 'attack'; attacker?: Selector; target?: Selector }
  /**
   * "When a DON!! card on your field is returned to your DON!! deck" (OP17-062). One event per
   * instruction that returns DON!!, with the number returned. `min`: "2 or more DON!! cards are
   * returned" (G40); `cause`: "by your effect" (`yourEffect`) or by the other player's
   * (`opponentEffect`), any effect (`effect`); a DON!! −N cost is part of the effect (RL-16).
   * `owner: 'any'` (OP-02 wave G3, OP02-071): either player's DON!! returned to its owner's DON!!
   * deck (QA-OP02 Q57).
   */
  | {
      event: 'donReturned';
      owner: P | 'any';
      min?: number;
      cause?: 'effect' | 'yourEffect' | 'opponentEffect';
    }
  /**
   * A card left `owner`'s Life area (damage, an effect, a cost). `to: 'hand'` (OP-05 wave G4,
   * OP05-107): "when a card is added to your hand from your Life", only a move straight to the
   * hand; a [Trigger] card that adds itself goes through its reveal first and does not count
   * (QA-OP05 Q45).
   */
  | { event: 'lifeRemoved'; owner: P | 'any'; to?: 'hand' }
  /**
   * "When you draw a card outside of your Draw Phase" (OP-05 wave G3, OP05-053): `owner` drew at
   * least one card. One event per draw instruction (an effect's "draw 2" is one). With
   * `outsideDrawPhase`, the rule draw of the Draw Phase does not count.
   */
  | { event: 'drawn'; owner: P; outsideDrawPhase?: true }
  /**
   * "When you take damage" (G43): `owner` took damage (battle or effect), at least one Life card
   * was taken, and the damage processing, [Trigger] included, has ended (rules-digest 106). One
   * event per damage (a Double Attack's 2 points are one damage). A damage a replacement stopped
   * is not taken.
   */
  | { event: 'damageTaken'; owner: P }
  /**
   * "When you deal damage to your opponent's Life" (OP-03 wave G1, OP03-043), or with
   * `attacker: 'self'` "when this Leader's / Character's attack deals damage to your opponent's
   * Life" (OP03-040, -041, -047, -051): a battle damage dealt by the watcher's controller (by the
   * watching card's attack with `attacker`) that takes at least one Life card (a [Banish] trash
   * included). It fires once per damage (a [Double Attack] is one, QA-OP03 Q20), when the first
   * Life card is checked, and it resolves before that card's [Trigger] is offered (QA-OP03 Q16,
   * Q17, Q21, Q23, Q24): the card-specific ruling ahead of CR 8-6-2. A Life card moved by an
   * effect, or effect damage, is not it (Q19).
   */
  | { event: 'damageDealt'; attacker?: 'self' }
  | { event: 'lifeBecameZero'; owner: P }
  /**
   * "When one of your Characters is K.O.'d" (`owner` absent or `you`), or "when one of your
   * opponent's Characters is K.O.'d" (`owner: 'opponent'`, G38), or "when a Character is K.O.'d"
   * (`owner: 'any'`, EB-01 wave G1): either player's, the watcher itself included (QA-EB01 Q18), its
   * own K.O. then resolving from the trash as an [On K.O.] does.
   */
  | {
      event: 'koed';
      filter: Filter;
      owner?: P | 'any';
      /**
       * "When this Character battles and K.O.'s your opponent's Character" (OP-04 wave G2,
       * OP04-086): only a K.O. by a battle (CR 7-1-4-1-2) whose attacker is the watching card.
       * With `owner: 'opponent'`.
       */
      inBattleWith?: 'self';
    }
  /**
   * "At the end of a battle in which this Character battles your opponent's Character with …"
   * (OP-04 wave G1, OP04-047): at the end of the battle (CR 7-1-5-1) the watcher was the attacker
   * or the attack target (a blocker included), and the other card of the battle is an opponent's
   * Character still on the field that matches `battledWith`, read then. That card is the event's
   * subject (`lki: 'subject'`, D9); a Character K.O.'d in the battle is already in the trash and
   * does not match (QA-OP04 Q34). `orKOd`: the attacker's opponent's Character K.O.'d by this
   * battle matches too, read in the trash (ST02-010; owner ST-02.1, 2026-12-21, QA-ST01-04 Q27).
   */
  | { event: 'battleEnded'; battledWith: Filter; orKOd?: true }
  /**
   * "When this Character battles <Strike> attribute Characters" (ST-01-09 wave G1, ST05-010; owner,
   * ST-05.1, 2026-12-21): once per battle. As the attacker, at the [When Attacking] timing, read on
   * the declared target (kept if a blocker then blocks; a blocker is never seen). As the target, at
   * the end of the Block Step, before Counters, only if it is still the target (a blocker included).
   * The other card is a Character matching `with`, read then (current attributes, a granted one
   * included). A Leader is not a Character.
   */
  | { event: 'battling'; with: Filter }
  /**
   * "When this Leader or any of your Characters is given a DON!! card" (OP-02 wave G1, OP02-002):
   * fires once per DON!! card given to a card `to` names (QA-OP02 Q3: 2 given at once fire twice),
   * whatever gives it: the Main Phase attach, a `giveDon` action or cost, or a `moveDon` (R2).
   */
  | { event: 'donGiven'; to: Selector }
  /**
   * "When a card is trashed from your hand by an effect" (G22): fires once per instruction with
   * the number trashed (`{ eventCount }`). `by`: whose effect (relative to the watcher; absent:
   * either), `sourceFilter`: the effect's source card. A cost trash counts only with `includeCosts`
   * (M6b-Q31 is open).
   */
  | { event: 'trashedFromHand'; owner: P; by?: P; sourceFilter?: Filter; includeCosts?: true }
  /**
   * "When this Character becomes rested" (G24): a card of `owner` (or either) goes from active to
   * rested. Without `by` any cause counts (an effect, a cost, an attack or a block). `by` limits it
   * to a rest by an effect: any (`effect`), the watcher's (`yourEffect`) or the other player's
   * (`opponentEffect`); `sourceFilter` is the effect's source card ("by your opponent's
   * Character's effect"). M6b-Q30 is open. `includeCosts` (OP-07 wave G4, QA-OP07 Q13): with `by`,
   * a rest paid as a cost of a player's ability counts as a rest by that player's effect (a cost is
   * part of the effect, RL-16); opt-in, so the cards written before the ruling keep their reading.
   */
  | {
      event: 'rested';
      owner: P | 'any';
      filter?: Filter;
      by?: 'effect' | 'yourEffect' | 'opponentEffect';
      sourceFilter?: Filter;
      includeCosts?: true;
    }
  /**
   * "When your Character is removed from the field" (G29): a Character or Stage of `owner` leaves
   * the field by any move (a K.O., trashed, returned to hand or deck; battle, effect, cost or rule).
   * `cause` limits it to an effect: any (`effect`), the watcher's (`yourEffect`) or the other
   * player's (`opponentEffect`); a removal paid as a cost is not by an effect, except a K.O. paid
   * as a cost (owner, 2026-12-21); `to`: where it went. `filter` reads the card where it
   * now is (printed values, M6b-Q20). `leftField` is the same event.
   */
  | {
      event: 'removed' | 'leftField';
      owner: P;
      filter?: Filter;
      cause?: 'effect' | 'yourEffect' | 'opponentEffect';
      to?: 'hand' | 'deck' | 'trash';
    };

export type Condition =
  | { yourTurn: true }
  | { opponentsTurn: true }
  /** [DON!! xN]: at least N DON!! given to this card (CR 8-3-2-3). */
  | { donGiven: number }
  | { cmp: [Num, CmpOp, Num] }
  | { exists: Selector }
  | { none: Selector }
  | { leader: Filter }
  | { self: Filter }
  | { ref: Name; matches: Filter }
  /** "If you do": the labelled `may` was accepted and performed. */
  | { did: Label }
  | { all: Condition[] }
  | { any: Condition[] }
  | { not: Condition }
  /**
   * `[On K.O.]` and "when this Character is K.O.'d" qualified by the cause (G28): `opponentEffect`
   * is an effect of the K.O.'d card's controller's opponent, `effect` an effect of either player
   * (a K.O. paid as a cost included, as `cause: 'effect'` of a replacement). False when the ability did not
   * resolve from a K.O.
   */
  | { koCause: 'opponentEffect' | 'effect' }
  /** "A Character of P has been K.O.'d during this turn" (G26): any cause, either player's doing. */
  | { koedThisTurn: P }
  /**
   * "A card in P's hand was trashed by an effect during this turn" (G69): a card trashed from P's
   * hand by an effect of either player or as a cost (a cost is part of the effect, M6b-Q31), at any
   * earlier point of the turn, whatever the ability that reads it.
   */
  | { handTrashedThisTurn: P }
  /**
   * "If this Leader battles your opponent's Character during this turn" (held wave G1, OP12-020):
   * this card (the ability's own) reached a Damage Step with an opponent's Character as the other
   * card of the battle earlier this turn (QA-OP12 Q22 to Q25: a blocker Character counts, a blocking
   * Leader does not, a battle that ended before the Damage Step does not). Read when the ability
   * resolves. A card that left the field since has a new id and reads false.
   */
  | { battledThisTurn: { with: 'opponentCharacter' } }
  /**
   * "The attacking card is …" (G71): the card attacking in the battle that triggered this ability
   * matches the filter, read at its current attributes and cost. Only in an auto ability whose
   * every timing is `onOpponentAttack`, as an ability condition ("when your opponent's Character
   * attacks") or in an effect's `if` ("if that Character has <Slash>"). False when there is no
   * battle.
   */
  | { attackerIs: Filter }
  /** "P has activated an Event [with a base cost …] during this turn" (G26). */
  | { eventsActivatedThisTurn: P; baseCost?: Cmp };
export type CmpOp = '<=' | '>=' | '=' | '<' | '>';

export type Num =
  | number
  | { count: Selector; distinctNames?: true }
  | { life: P | 'both' }
  /** The number of face-up cards in a player's Life area (G41): "if you have a face-up Life card". */
  | { lifeFaceUp: P }
  | { hand: P }
  | { trash: P }
  | { deck: P }
  /** DON!! on a player's field: cost area plus given (rules-digest: the field includes the cost area). */
  | { donOnField: P; state?: 'active' | 'rested' }
  | { donGiven: P }
  | { turnIndex: P }
  /**
   * The number of cards a `bind` named. A pick (`selectRest`) records its count when it is made;
   * otherwise it is the bound instances that still exist. A card keeps its id unless it leaves the
   * field (CR 3-1-6), so after a move from a hand, trash or deck the moved cards still count
   * ("draw cards equal to the number you returned to your deck", OP04-048, OP-04 wave G4). TRAP:
   * after a move off the field (a K.O., a return to hand or deck) they have new ids and count 0:
   * bind with `select`, read the count (`refCount`, `refStat`, `ref`), then `move`/`ko` last,
   * or bind what is left on the field; to count what a `move`/`ko` really moved, label it and read
   * `{ didCount }` (P-059, OP06-095). `sameColorsAs` reads follow
   * `s.renames`. Pinned by `engine/test/cards/review-p2/P-059-refcount.test.ts`.
   */
  | { refCount: Name }
  /**
   * How many cards the labelled `ko` or `move` step (`{ do, label }`, earlier in the same effect)
   * actually K.O.'d or moved off the field to its destination (owner, 2026-12-21: OP06-095 "for
   * every Character K.O.'d", P-059 "for every returned Character"). A chosen card saved by
   * protection or a replacement, or one sent elsewhere instead, adds nothing.
   */
  | { didCount: Label }
  /** The number a `chooseNumber` action bound (G44). */
  | { chosen: Name }
  | { refStat: Name; stat: 'cost' | 'power' | 'basePower' | 'donGiven' }
  /**
   * A stat of the one card a selector names (G67): `from: 'leader'` or `'self'`, no pick, so it
   * reads a card without asking anyone. "This Character's base power becomes the same as your
   * Leader's base power" (OP14-053) is `setBasePower` with this as its value, which a `{ refStat }`
   * cannot be since a permanent has nothing bound. 0 when the card is not there.
   */
  | { statOf: Selector; stat: 'cost' | 'power' | 'basePower' }
  /**
   * The current costs of every card a selector names added up (G67): "if the total cost of your
   * Characters is 5 or more" (OP10-022). A selector with no pick over the field.
   */
  | { totalCost: Selector }
  /**
   * The number of DON!! cards given to the card a `power` or `cost` action is applying to, read
   * once per target ("-1000 power for every DON!! card given to that Character", G34). Only an
   * amount of those two actions has a target to read.
   */
  | { donGivenToTarget: true }
  /**
   * The current power of the card a `power` or `cost` action is applying to, read once per target
   * and floored at 0. `{ mul: [{ targetPower: true }, -1] }` is "set the power to 0" (CR 4-12-1:
   * it lowers by the current power, so buffs and given DON!! do not survive, B4T-R1).
   */
  | { targetPower: true }
  /**
   * The current power of the card attacking in the battle that triggered this ability (OP-04 wave
   * G3, OP04-069: "the same as the power of your opponent's attacking Leader or Character"), read
   * once when the amount is. Only in an auto ability whose every timing is `onOpponentAttack`, as
   * `attackerIs`. 0 when there is no battle or the attacker has left the field: guard the action
   * with `if: { attackerIs: … }` when 0 must not be applied.
   */
  | { attackerPower: true }
  | { sum: Num[] }
  | { mul: [Num, number] }
  /** Integer floor of a division: "for every 5 cards in your trash" (G23). The divisor is >= 1. */
  | { div: [Num, number] }
  /** The number of cards the event that triggered this ability moved (trashed from hand, G22). */
  | { eventCount: true };

export type Zone =
  | 'leader'
  | 'characters'
  | 'stage'
  | 'field'
  | 'hand'
  | 'trash'
  | 'deckTop'
  /**
   * Your whole deck, searched (OP-18 wave G7, OP18-117 Buster Call: "play ... from your deck or
   * trash. Then, shuffle your deck"). Only the source of a `play`, owner `you`; the cards that
   * match are shown to you alone while you choose, and the deck's order is never told. The
   * ability shuffles afterwards (`shuffleDeck`). Also (OP-01 wave G1, OP01-098) the source of a
   * `move` to your hand with `reveal`: the card taken is shown to both players.
   */
  | 'deck'
  /**
   * The top Life card: the source of a `move` to the owner's hand or the trash, or (OP-01 wave G3,
   * OP01-063) to the bottom of the owner's deck, face-down and not revealed.
   */
  | 'lifeTop'
  | 'lifeTopOrBottom'
  | 'looked'
  | 'self'
  | 'donCostArea'
  | 'donGiven'
  | 'donField'
  | 'donDeck';

export interface Selector {
  from: Zone | Zone[];
  owner: P | 'any';
  filter?: Filter;
  /** Absent: every match ("all of your opponent's Characters", or the one card a zone holds). */
  pick?: Pick;
  /** Who chooses (default `you`); `opponent` for "your opponent trashes 1 card from their hand". */
  chooser?: P;
  /**
   * The chooser picks face-down from a secret area they cannot see (QA-OP17 OP17-075, OP17-099):
   * the engine picks uniformly at random with the seeded RNG, which is the same information.
   */
  blind?: true;
  /**
   * "Reveal up to N ... from your hand" (block 3 batch A review, B3B-R3): the chosen cards are
   * shown to the opponent (a `CardRevealed` event, reason `effect`) once chosen. Only for cards in
   * your own hand (`from: 'hand'`, `owner: 'you'`); the cost `{ reveal: Selector }` already shows
   * the cards of a cost. Also (OP-01 wave G2) "choose N cards from your opponent's hand; your
   * opponent reveals them" (OP01-063, OP01-105): `from: 'hand'`, `owner: 'opponent'`, `blind`, a
   * `pick: { exactly: n }`; the cards are chosen together and shown to both players together
   * (QA-OP01 Q87), and the controller knows them while they stay in that hand. And (OP-01 wave G1)
   * "reveal up to 1 [card] from your deck and add it to your hand" (OP01-098): the source of a
   * `move` from `deck` to `hand`, which needs it.
   */
  reveal?: true;
  /** Store the chosen instances in the frame for a later `{ ref }`. */
  bind?: Name;
  /**
   * Event-triggered autos (D9): only the card the event is about, the one just played for a
   * `cardPlayed` timing ("that Character") or the opponent's Character battled for a
   * `battleEnded` one (OP-04 wave G1), and only while it is still in the zones the selector
   * names and passes its filter. Without `pick` the pool (the one card, or none) is bound whole.
   */
  lki?: 'subject';
}

export type Pick =
  /**
   * `totalCost`: the chosen cards' costs add up to at most this; `totalPower` (G55): their powers
   * do, "with a total power of 4000 or less" (current power, as `totalCost` reads current cost).
   */
  | { upTo: number; totalCost?: Cmp; totalPower?: { lte: Num }; distinctNames?: true }
  | { exactly: number }
  | { any: true }
  | { groups: { filter: Filter; upTo: number }[] };

export type Cmp = { lte: Num } | { gte: Num } | { eq: Num };

export type Filter =
  | { category: CardCategory[] }
  | { cost: Cmp }
  | { baseCost: Cmp }
  | { power: Cmp }
  | { basePower: Cmp }
  | { hasCounter: boolean }
  /** An exact element of the card's type list ({Navy}, "Navy" and [Navy] all mean this). */
  | { type: string }
  /** "a type including \"Rocks Pirates\"": a substring of a type element (CR 2-4-3-1). */
  | { typeIncludes: string }
  /** An exact card name (CR 2-1-2). */
  | { name: string }
  /** "a card name including \"Ace\"": a substring of the card name (CR 2-1-2, M6b wave 2, G13). */
  | { nameIncludes: string }
  | { color: Color }
  /** A printed attribute: "Characters with the <Slash> attribute" (M6b wave 1, G3). */
  | { attribute: Attribute }
  | { multicolor: true }
  | { hasTrigger: boolean }
  /**
   * Printed text (G49), read from the card's verified text, not its script: `hasBaseEffect: false`
   * is "with no base effect" (a card with no card text: keywords are a base effect, owner OP-02.6
   * 2026-12-21; a [Trigger] is an effect, M6b-Q70); `hasTiming` is "with an [On Play] effect" ("without": `{ not: { hasTiming } }`).
   */
  | { hasBaseEffect: boolean }
  | { hasTiming: PrintedTiming }
  | { keyword: Keyword }
  | { state: 'active' | 'rested' }
  | { isSelf: boolean }
  /** "If this Character was played on this turn". */
  | { playedThisTurn: true }
  /** The number of DON!! cards given to the card: "with a DON!! card given" (gte 1), G34. */
  | { donGiven: Cmp }
  | { ref: Name }
  /** "With the same card name as" the card a selector bound (G54); a card that is gone matches nothing. */
  | { sameNameAs: Name }
  /**
   * The same color as a card a selector bound, as a whole (owner, 2026-12-21, OP01-002 and
   * EB01-020): the card's printed color set equals the bound card's, in any order. A bound card that
   * moved in this step is followed to where it is (a Character returned to hand); one that is gone
   * matches nothing. "A different color than" is `{ not: { sameColorsAs } }`: after a red/green
   * card, red/blue, mono-red and mono-green are all different; only red/green is not.
   */
  | { sameColorsAs: Name }
  | { all: Filter[] }
  | { any: Filter[] }
  | { not: Filter };

export type Cost =
  /** DON!! −N: return N DON!! from your field to your DON!! deck (CR 8-3-1-6, 10-2-10). */
  | { donMinus: number }
  /** ①N, "rest N of your DON!! cards": rest N active cost-area DON!! (CR 8-3-1-5; QA-OP08 OP08-082). */
  | { restDon: number | 'any' }
  /** "Trash N cards [with …] from your hand" (CR 10-2-14-1). Picks are `exactly`. */
  | { trash: Selector }
  | { reveal: Selector }
  | { rest: Selector }
  | { restSelf: true }
  | { trashSelf: true }
  /**
   * "Add N of your Life cards to your hand". `n: 'all'` (OP-18 wave G4, OP18-020): every Life card,
   * from the top; payable with any number of Life cards, none included (M6b-Q97).
   */
  | { lifeToHand: { from: 'top' | 'topOrBottom'; n: number | 'all' } }
  /**
   * "Turn N of your Life cards face-up": the top N, which must be face-down. The object form (G68)
   * is "turn 1 card from the top or bottom of your Life cards face-up": one card at the named end
   * (`topOrBottom`: the player picks an end whose card is face-down; the choice is public).
   */
  | { turnLifeFaceUp: number | { n: 1; from: 'top' | 'bottom' | 'topOrBottom' } }
  /**
   * "Give your active Leader -5000 power during this turn" as a cost (G62): a modifier on the card
   * a cost selector names (your Leader), paid only while that card matches (an active Leader).
   */
  | { power: { target: Selector; amount: number; duration: Duration } }
  /**
   * "Turn N of your Life cards face-down": the top N, which must be face-up (G8). The object form
   * (G68) names the end, as `turnLifeFaceUp` does, and needs a face-up card at it. `from: 'any'`
   * (ST-10-14 wave G4, ST13-009; QA-ST13 Q9): any one face-up Life card, wherever it is; the
   * player picks it (each is public).
   */
  | { turnLifeFaceDown: number | { n: 1; from: 'top' | 'bottom' | 'topOrBottom' | 'any' } }
  | { mill: number }
  /**
   * "Trash N cards from the top of your Life cards" (G30): not damage, so no [Trigger]; the card
   * is trashed face up. Payable while the Life area holds N cards. `'all'` (G4, OP18-117): every
   * Life card, payable with any number, none included (M6b-Q97). The object form (ST-10-14 wave G3,
   * ST13-005, ST13-008) is "trash 1 card from the top or bottom of your Life cards": the player
   * picks the end (public, before the card is seen), payable with 1 or more Life cards.
   */
  | { trashLife: number | 'all' | { n: 1; from: 'topOrBottom' } }
  /**
   * Replacement payloads: "return 1 DON!! card from your field to your DON!! deck instead". The
   * object form returns active cost-area DON!! only: "return 2 of your active DON!! cards" (G9).
   * `{ atLeast: n }` is "return n or more DON!! cards from your field to your DON!! deck" (G42):
   * the player chooses how many, from n to every DON!! card on their field, and which ones; one
   * `donReturned` event for the whole number. Not a replacement payload.
   */
  | { returnDon: number | { n: number; state: 'active' } | { atLeast: number } }
  /**
   * "Return N total of your currently given DON!! cards to your cost area rested" (G70): the DON!!
   * leave the cards they are given to (the player chooses which, N may come from several cards) and
   * go rested to the cost area; they stay on the field, so nothing returns to the DON!! deck and no
   * `donReturned` watcher fires. Payable with N or more DON!! given to your Leader and Characters.
   */
  | { returnGivenDon: number }
  /** "Give N active DON!! cards to your Leader or 1 of your Characters" as a cost (G7). */
  | { giveDon: { n: number; state: 'active'; to: Selector } }
  /** "Give 1 of your opponent's rested DON!! cards to 1 of your opponent's Characters" (G20). */
  | { giveDon: { n: number; state: 'rested'; to: Selector; from: 'opponent' } }
  /**
   * "K.O. 1 of your Characters": a cost that is a real K.O. of one of your own Characters (G1).
   * It is part of the effect (CR 8-1-1), so "cannot be K.O.'d by effects" stops it (RL-16).
   */
  | { ko: Selector }
  | { move: Selector; to: Dest }
  /**
   * "A or B": the player pays one of the alternatives, a list of costs each (G19). Payable when
   * any alternative is; a choice is asked only when more than one can be paid.
   */
  | { oneOf: Cost[][] };

/**
 * `untilEndOfYourNextTurn` (OP-07 wave G1): "until the end of your next turn", the End Phase of
 * the controller's next turn: the next turn when given on the opponent's turn (QA-OP07 Q5, a
 * KEEP OUT given then lasts through that player's next turn), the turn after next when given on
 * the controller's own turn.
 */
export type Duration =
  | 'battle'
  | 'thisTurn'
  | 'untilEndOfOpponentsNextTurn'
  | 'untilStartOfYourNextTurn'
  | 'untilEndOfYourNextTurn';

/**
 * `position: 'shuffle'` (OP-06 wave G2): into the owner's deck, which is then shuffled ("your
 * opponent returns all cards in their hand to their deck and shuffles their deck", OP06-047). No
 * order is asked and nobody learns where a card went: each deck a card entered is shuffled with the
 * seeded RNG right after the move, and a card from a hand is not revealed. Only from a hand or a
 * trash (OP05-080's "return 20 cards from your trash to your deck and shuffle" is the cost form).
 */
export interface Dest {
  zone: 'hand' | 'trash' | 'deck' | 'life';
  position?: 'top' | 'bottom' | 'topOrBottom' | 'shuffle';
  faceUp?: boolean;
}

export type Step =
  | { do: Action; label?: Label }
  | { if: Condition; then: Step[]; else?: Step[] }
  | { may: Step[]; label: Label; prompt?: string }
  | { ifDid: Label; then: Step[] }
  /**
   * `labels` are worded for the chooser (shown on their decision). `neutral` words each mode for
   * both players' logs, e.g. "Charlotte Linlin's player draws 2 cards." (M4a-11).
   */
  | { chooseOne: Step[][]; chooser?: P; labels: string[]; neutral?: string[] }
  | { forEach: Num; do: Step[] }
  /**
   * `endOfThisTurn`: after this turn's [End of Your Turn] effects. `startOfOpponentsNextMainPhase`
   * (D8): at the start of the Main Phase of the other player's next turn, after that Main Phase's
   * own "start of Main Phase" effects; conditions written outside the `delayed` step are read when
   * it is created, not then (official PRB02 Q&A for PRB02-005). `endOfThisBattle` (OP-02 wave G2,
   * OP02-064): at the end of the battle in progress (CR 7-1-5-1), with that battle's end-of-battle
   * effects; only in an ability that resolves during a battle.
   */
  | {
      delayed: { at: 'endOfThisTurn' | 'startOfOpponentsNextMainPhase' | 'endOfThisBattle' };
      do: Step[];
    };
export type Effect = Step[];

export interface Take {
  pick: Pick;
  filter?: Filter;
  reveal?: true;
  /**
   * `play`: play the taken Characters for free, rested with `rested` (G17). `trash`: "trash up to
   * N cards" from the looked-at cards (OP-03 wave G4, OP03-083), face-up, public.
   */
  to: 'hand' | 'lifeTop' | 'play' | 'trash';
  rested?: true;
  /** With `to: 'lifeTop'`: the card goes face-up, public (ST-10-14 wave G5, ST13-002). */
  faceUp?: true;
}

export type Action =
  | { draw: Num; player?: P; upTo?: true }
  | { trashFromHand: Selector }
  /** Trash the top n cards of a deck, as many as it holds (G4). */
  | { mill: { player: P; n: Num } }
  | {
      lookAtTop: {
        n: number;
        /**
         * Whose deck. `opponent` is look-only (G31): no `take`, and the cards stay where they are
         * (`rest: 'stay'`); the looker remembers them until the deck changes.
         */
        player?: P;
        take: Take[];
        /**
         * `topAnyOrder`: all the cards go back on top, in an order you choose (G31). `stay`: nothing
         * is taken and nothing moves (look only).
         */
        rest: 'bottomAnyOrder' | 'trash' | 'topOrBottomAnyOrder' | 'topAnyOrder' | 'stay';
      };
    }
  | {
      reveal: {
        from: 'deckTop' | 'lifeTop';
        n: number;
        bind: Name;
        /**
         * `opponent`: reveal the top card of the opponent's deck to both players (G44). It stays
         * on top, known to both until the deck is shuffled or the card moves.
         */
        player?: 'opponent';
      };
    }
  /**
   * "Choose a cost" (G44): the controller names a whole number from `min` to `max` (at most 10).
   * Everyone is told the number. It is read back with `{ chosen: bind }`, for instance as the
   * right side of a cost comparison against a revealed card.
   */
  | { chooseNumber: { min: number; max: number; bind: Name } }
  | { move: { what: Selector; to: Dest } }
  | { trashLifeUntil: number }
  /** "Then, shuffle your deck" (G7): after a search of the deck. Seeded, and ends what anyone knew of its order. */
  | { shuffleDeck: 'you' }
  /**
   * "Your opponent reveals their hand" (OP-07 wave G2, OP07-090): every card in the opponent's hand
   * when it resolves is shown to the controller, who knows each one until it moves. A card that
   * comes in afterwards (the draw that follows, QA-OP07 Q22) is not shown.
   */
  | { revealHand: 'opponent' }
  /**
   * "Turn all of your Life cards face-down" (G41): every face-up card of your Life area turns
   * face-down (the cost form turns the top N, G8). Face-down cards stay as they are.
   */
  | { turnLifeFaceDown: 'all' }
  /**
   * "Trash all of your face-up Life cards" (ST-10-14 wave G6, ST13-002): every face-up card of
   * your Life area goes to the trash; face-down cards stay in their order. Not damage, no [Trigger].
   */
  | { trashLife: { faceUp: 'all' } }
  /** "You take N damage" / "deal N damage to your opponent": real damage, a [Trigger] may activate (G36). */
  | { damage: { player: P; n: Num } }
  /** "You win the game" (G35): the controller wins at once. */
  | { winGame: true }
  /**
   * "Take an extra turn after this one" (OP-05 wave G6, OP05-119): when the current turn ends, the
   * controller takes the next turn, a normal turn with every phase (Refresh, Draw, DON!!); then
   * turns alternate again. For durations it is the controller's next turn (DECISIONS 2026-12-18).
   */
  | { extraTurn: true }
  /**
   * "Select 2 Characters. Swap their base power with each other during this turn / battle" (G33):
   * `a` and `b` are chosen one after the other (`b` is never the card `a` chose); each one's base
   * power becomes the other's, read when the effect resolves.
   */
  | { swapBasePower: { a: Selector; b: Selector; duration: Duration } }
  /** "Up to 1 of your Leader or Character cards can also attack active Characters during this turn" (G32). */
  | { canAttackActive: { target: Selector; duration: Duration } }
  /**
   * An Event (or any effect) creates a replacement that lasts to the end of the turn (D6): "if any
   * of your Characters would be K.O.'d in battle during this turn, you may trash 1 card from your
   * hand instead". It may apply to every matching event of the turn.
   */
  | {
      addReplacement: {
        replaces: ReplaceEvent;
        optional: boolean;
        instead: Cost[] | Effect;
        duration: 'thisTurn';
      };
    }
  /**
   * `player: 'opponent'` (G51): your opponent plays the card, from their own hand, and chooses it
   * ("your opponent plays up to 1 Character card with a cost of 4 or less from their hand"); the
   * selector then names their hand and `chooser: 'opponent'`. `what` may also read the top card of
   * your deck or Life that an earlier `reveal` bound (`filter: { ref }`, G53).
   */
  | { play: { what: Selector; rested?: true; player?: 'opponent' } }
  | { ko: Selector }
  | { rest: Selector }
  | { setActive: Selector }
  /**
   * "Will not become active in your next Refresh Phase": a card (`from` a field zone), or (G48)
   * `{ from: 'donCostArea', owner: 'opponent', filter: { state: 'rested' }, pick: { upTo: n } }`,
   * "up to n of your opponent's rested DON!! cards": that many of their rested DON!! stay rested
   * (as many as they have, up to n).
   */
  | { skipRefresh: Selector }
  | { power: { target: Selector; amount: Num; duration: Duration } }
  | { setBasePower: { target: Selector; value: Num; duration: Duration } }
  | { cost: { target: Selector; amount: Num; duration: Duration } }
  /**
   * "Set the cost of ... to N" (OP-03 wave G3, OP03-091): a base-stage set, as `setBasePower` is for
   * power. Every `cost` change, before or after, still applies over it and the result floors at 0,
   * so a set to 0 stays 0 when a −cost source leaves (QA-OP03 Q37) and a later +2 reads 2.
   */
  | { setCost: { target: Selector; value: Num; duration: Duration } }
  | { playCost: { next: Filter; from: 'hand'; amount: number; window: 'thisTurn'; uses: 1 } }
  | {
      giveDon: {
        n: Num;
        /** With `from: 'opponent'`, `any` lets the giver pick active or rested DON!! (G20). */
        state: 'rested' | 'active' | 'any';
        to: Selector;
        each?: true;
        /**
         * "up to N ... each" (OP-18 review R8): every target's count runs from N down to 0, so a
         * target with no pick ("your Leader and all of your Characters") can still be given none.
         */
        upTo?: true;
        /**
         * Give the opponent's DON!! to the opponent's own Leader or Characters (G20): the giver
         * chooses which DON!! and which card; they return to their owner at Refresh (CR 6-2-3).
         */
        from?: 'opponent';
      };
    }
  /** `player: 'opponent'` (G51): the DON!! come from the opponent's DON!! deck onto their field. */
  | { addDon: { n: number; state: 'active' | 'rested'; upTo?: true }[]; player?: 'opponent' }
  /**
   * `player: 'opponent'`: the opponent returns n DON!! from their field (they choose which, as many
   * as they have); `from: 'active'` limits it to their active cost-area DON!! (G27).
   */
  | { returnDon: { n: Num | 'toMatchOpponent'; player?: 'opponent'; from?: 'active' } }
  /**
   * `keyword` and/or `attribute` (G59): "gains [Rush: Character] and the <Slash> attribute during
   * this turn". An attribute granted is read by the `attribute` filter wherever the card is; it does
   * not replace the printed ones.
   */
  | { grant: { target: Selector; keyword?: Keyword; attribute?: Attribute; duration: Duration } }
  | { negate: { target: Selector; duration: Duration } }
  | { restrict: { target: Selector | P; what: Restriction; duration: Duration } }
  | {
      activate:
        | { ability: 'main' | 'onPlay' | 'onKO' | 'counter'; of: 'self' }
        /**
         * "Activate up to 1 Event ... from your hand" / "activate the [Main] effect of an Event
         * ... in your trash" (D2). From the hand: the Event is revealed and trashed without paying
         * its printed cost, its [Main] runs with its own activation costs, and it counts as an Event
         * activation for watchers. From the trash: only its [Main] runs, the card stays, and no
         * watcher sees an Event activated (official OP12, OP15, EB03 Q&A).
         */
        | { ability: 'main'; of: Selector }
        /**
         * "Reveal up to 1 card ... from your hand. Activate the [Trigger] effect of the revealed
         * card" (OP18-105, OP-18 wave G6): the [Trigger] of the one hand card the selector names
         * (bound by an earlier revealing `select`) runs with that card as its source; its own cost
         * is asked as for any [Trigger]; the card stays in the hand unless the effect moves it
         * (a "this card" move only acts on a [Trigger] in its resolving slot) (M6b-Q98).
         */
        | { ability: 'trigger'; of: Selector };
    }
  /**
   * "Look at up to 1 card from the top of your or your opponent's Life cards and place it at the top
   * or bottom of the Life cards" (`owner: 'any'`: you choose whose, or none; with `you` or
   * `opponent` the look is not optional), or "look at all of your (your opponent's, EB-01 wave G3)
   * Life cards and place them back in any order" (G64). The cards stay in their owner's Life with
   * the face state they had (QA-EB01 Q20); only you see them, and you remember what you saw.
   * `toDeckTop: 1` (ST-10-14 wave G2, ST13-004, ST13-016, your own Life only): "place 1 card at the
   * top of your deck and place the rest back in any order": you first pick 1 of the cards, which
   * goes face-down to the top of your deck (QA-ST13 Q8), then order the rest.
   */
  | {
      lookAtLife:
        | { owner: P | 'any'; n: 1; place: 'topOrBottom' }
        | { owner: P; n: 'all'; place: 'anyOrder'; toDeckTop?: 1 };
    }
  /**
   * "Give up to 1 of your currently given DON!! cards to 1 of your Characters" (G65): take `n` DON!!
   * from the card `from` chooses (your Leader or a Character with DON!! given) and give them to the
   * card `to` chooses (never the same card). Both are yours; no DON!! changes state.
   */
  | { moveDon: { n: number; from: Selector; to: Selector } }
  /**
   * "Change the attack target to the selected card" (D3): during an opponent's attack, before the
   * Block Step, the target becomes the card `to` chooses among your Leader and Characters, active or
   * rested. [When Attacking] and [On Your Opponent's Attack] do not fire again; a Blocker may still
   * be declared against the new target (but not by it). Also from a [Counter] (EB-01 wave G4,
   * EB01-038): the Block Step is over, so the new target cannot block (QA-EB01 Q14). With a
   * blocker already declared the target still changes; the blocker stays rested (owner, EB-01.12,
   * 2026-12-21).
   */
  | { redirectAttack: { to: Selector } }
  | { select: Selector };

/** Which K.O.s a scoped `cannotBeKOd` stops (RL-14); a cost counts as an effect (RL-16). */
export type KOCause = 'effect' | 'opponentEffect' | 'battle';

export type Restriction =
  | 'cannotAttack'
  | 'cannotActivateBlockerAgainstIt'
  | 'cannotDrawByOwnEffects'
  /**
   * "You cannot add Life cards to your hand using your own effects" (G60): a restriction on a
   * player. It stops your effect (a cost included, M6b-Q31) taking a Life card of yours into your
   * hand; damage and your opponent's effects are not stopped.
   */
  | 'cannotAddLifeToHandByOwnEffects'
  /**
   * "This card in your hand cannot be played by effects" (G63): a permanent of a card in your hand
   * (`zone: 'hand'`, target `self`). Playing it from your hand by the rules stays legal.
   */
  | 'cannotBePlayedByEffects'
  /**
   * "Your [On Play] effects are negated" / "your opponent's [On Play] effects are negated until the
   * end of your opponent's next turn" (held wave G4, OP09-081): a restriction on a player, as a
   * permanent or a timed `restrict`. The [On Play] of every card the player plays does not activate,
   * and "activate this card's [On Play] effect" does nothing (QA-OP09 Q19); [When Attacking] and
   * other timings still work (Q22), and the printed-timing filters still see the [On Play] (Q23, Q24).
   */
  | 'onPlayNegated'
  | 'cannotBeRemovedByOpponentEffects'
  /** Cannot be K.O.'d at all: by effects and in battle (RL-14). */
  | 'cannotBeKOd'
  /**
   * "Cannot be K.O.'d by effects" / "by your opponent's effects" / "in battle" (G6). `by` limits it
   * to a K.O. whose source card matches (G46): the attacker for `battle` ("in battle by <Slash>
   * attribute cards", "by Leaders"), the card whose effect it is for `effect` and `opponentEffect`
   * ("by effects of Characters without the <Special> attribute"). The filter reads printed and
   * current values of that card, nothing relative to the protected card (no `ref`, no `isSelf`).
   */
  | { cannotBeKOd: { cause: KOCause; by?: Filter } }
  /**
   * "Cannot be rested": it cannot attack, activate [Blocker], pay a rest cost or be rested by any
   * effect (rules-digest 57, G2).
   */
  | 'cannotBeRested'
  /** "Cannot be rested by your opponent's effects": costs, rule rests and your own effects pass. */
  | { cannotBeRested: { by: 'opponentEffect' } }
  /**
   * This card cannot activate [Blocker] (the blocking side, G10). On a player too (P-rest wave G1,
   * P-097 Shanks: "your opponent cannot activate [Blocker] during this turn", `restrict` with
   * `target: 'opponent'`): none of that player's cards can block, those played after it resolved
   * included. A modifier on their Leader.
   */
  | 'cannotActivateBlocker'
  /**
   * "Your opponent cannot activate a [Blocker] Character that has 5000 or more power during this
   * battle" (Q-BLOCK, owner 2026-12-21: ST01-002, OP01-120, OP02-061, OP02-101, OP03-002): on a
   * player only. A player-level restriction judged live when that player tries to block: the
   * blocker's current power or cost then, not when the effect resolved. A block already made
   * stands. The filter reads the blocker. A modifier on their Leader.
   */
  | { cannotActivateBlocker: Filter }
  /**
   * "Cannot attack your opponent's Characters with a base cost of 7 or less" (G47): the restricted
   * Leader or Character cannot attack a card matching the filter. The filter reads the target:
   * printed and current values, keywords and rested state, nothing relative to the attacker.
   * On a player too (OP-06 wave G3, OP06-026 Koushirou: "you cannot attack a Leader during this
   * turn", `restrict` with `target: 'you'`): none of that player's Leader or Characters can attack a
   * matching card, those played later included (QA-OP06 Q12). A modifier on their Leader.
   */
  | { cannotAttackTarget: Filter }
  /**
   * "None of these Characters can attack unless your opponent trashes 2 cards from their hand
   * whenever they attack" (OP-08 wave G1, OP08-043): each attack by the restricted Leader or
   * Character costs its controller these costs, paid as the attack is declared, before [When
   * Attacking]; an attack whose cost cannot be paid is not legal. `you` in a cost is the restricted
   * card's controller. Implemented: hand trashes (`{ trash: { from: 'hand', owner: 'you', pick:
   * { exactly: N } } }`), in a timed `restrict` action.
   */
  | { attackCost: Cost[] }
  /**
   * "You cannot play <cards> during this turn". Plays by any means unless `from: 'hand'` ("cannot
   * play cards from your hand", OP13-028): then only plays of a card in the hand are barred and a
   * play from the trash, deck or Life by an effect is not (M6b-Q33).
   */
  | { cannotPlay: Filter; from?: 'hand' }
  /**
   * "You cannot set DON!! cards as active using Character effects" (G21): a restriction on a
   * player. The effects of Leaders, Stages and Events stay allowed.
   */
  | { cannotSetDonActive: { by: 'characterEffects' } };

export type Continuous =
  | { power: { target: Selector; amount: Num } }
  | { setBasePower: { target: Selector; value: Num } }
  | { cost: { target: Selector; amount: Num } }
  | { playCost: { target: Selector; amount: Num } }
  /** A Counter value for cards in hand (CR 2-10-4: only the highest applies). */
  | { counter: { target: Selector; value: number; onlyIfNone?: true } }
  | { grant: { target: Selector; keyword: Keyword } }
  | { restrict: { target: Selector | P; what: Restriction } }
  /**
   * "Your Character cards are played rested" (G50): every card of yours matching the filter that
   * enters the field by a play, from a hand or by an effect, is rested.
   */
  | { playRested: Filter }
  /**
   * "Your Leader and all of your Characters that do not have a type including X have their effects
   * negated" (G66): the cards the selector names, at the first stage of the layers. A source never
   * negates itself, and a negated source produces nothing.
   */
  | { negate: { target: Selector } }
  /** "Your opponent cannot attack any card other than …" (OP17-044). */
  | { lockAttackTarget: { attacker: P; only: Selector } }
  /**
   * "[DON!! x2] This Character can also attack your opponent's active Characters" (OP-06 wave G4,
   * OP06-110): the permanent form of the timed `canAttackActive` (G32), while the conditions hold.
   */
  | { canAttackActive: { target: Selector } }
  /**
   * "According to the rules, your face-up Life cards are placed at the bottom of your owner's deck
   * instead of being added to your hand" (ST-10-14 wave G1, ST13-003): while it holds, a face-up
   * Life card of yours that would go to your hand (damage, a cost, any effect) goes face-down to
   * the bottom of your deck; a damage card's [Trigger] is not offered (QA-ST13 Q3), and a cost
   * paid so is not paid (Q4). A permanent, so a negated source loses it.
   */
  | { faceUpLifeToDeckBottom: true }
  /**
   * "All Characters with a cost of 5 or less do not become active in your and your opponent's
   * Refresh Phases" (OP-05 wave G2, OP05-040): the matched cards stay rested in any Refresh Phase
   * while the ability's conditions hold, read at that Refresh Phase.
   */
  | { skipRefresh: { target: Selector } }
  | { tiers: { when: Condition; apply: Continuous[] }[] };

/**
 * What a replacement replaces. `ko` without a `cause` replaces every K.O. of the matched cards; with
 * one, only that cause (`effect`: an effect of either player or a cost; `opponentEffect`: an effect
 * of the card owner's opponent; `battle`). `leaveField` is a removal from the field: by the owner's
 * opponent's effect (`opponentEffect`), or by any cause, a battle K.O. and your own effects included
 * (`any`, G14). `damage` replaces damage to the controller of the replacing card (D4); the
 * replacement's payload happens instead and no Life card is taken (CR 4-6-3-1, rules-digest 103).
 */
export type ReplaceEvent =
  | { ko: Selector; cause?: 'opponentEffect' | 'effect' | 'battle' }
  | { leaveField: Selector; cause: 'opponentEffect' | 'any' }
  | { damage: 'you' }
  /**
   * "If this Character would be rested by your opponent's Character's effect" (G37): a rest by an
   * effect whose source is a Character of the card owner's opponent. The rest does not happen.
   */
  | { rest: Selector; cause: 'opponentCharacterEffect' };

/**
 * Hash of a card's verified text, for `CardScript.textHash`. cyrb53 over the effect and trigger
 * text, so it runs the same in Node and the browser with no dependency.
 */
export function textHash(effectText: string, triggerText: string | null): string {
  const str = `${effectText}\u0000${triggerText ?? ''}`;
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507);
  h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507);
  h2 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16).padStart(14, '0');
}
