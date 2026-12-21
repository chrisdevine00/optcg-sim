/**
 * Does each script's optional-cost flag match its card text? "You may ..." before the colon
 * means the cost is optional (CR 8-3-1-4); a cost with no "you may" is not. Problems are returned
 * as strings, empty when the script agrees with the text.
 *
 * What the flags mean in the engine, and so what is checked:
 * - `activate` on an **Event** ([Main], [Counter]): `costOptional` makes playing the card and
 *   paying the cost separate (engine `optionalCost`). It must equal the text's "you may".
 * - `activate` on anything else ([Activate: Main]): activation is the player's choice already, and
 *   `costOptional` would change legality (an unpayable cost could be "declined"), so the flag must
 *   be absent whatever the text says.
 * - `auto`: a cost makes it optional by construction (CR 8-3-1-4: the player may decline to pay
 *   it, and the card is still played, official general-rules Q&A "play a Character card with an
 *   [On Play] effect without activating", rules-digest 112). The text before the colon is that
 *   cost whether or not it says "you may" (W57-R1, OP09-101 Kuzan), so an auto with a colon cost
 *   clause needs no "you may". What is still checked: a script cost needs a cost clause in the
 *   text, and any colon cost clause (with or without "you may") needs a script cost, except
 *   "choose one:" (not a cost). The fix-round scan of every scripted auto found OP09-101 only.
 *   "This effect can be activated when ..." makes an auto optional ("can", W57-R5): with no cost
 *   the script needs `optional: true` (or a `may` step).
 * - `replacement`: `optional` equals "you may" in the replacement sentence ("would be/take", or
 *   "would leave the field", OP05-100).
 * - "You may play 1 [X] from your hand:" (OP05-111 Hotori, audit R13) is written as a cost but is a
 *   play the player may decline: scripted as an opening `may` step that plays from the hand, with
 *   the rest of the effect under `ifDid`. Only that wording and that script shape are exempt from
 *   "a 'you may ... :' clause needs a script cost".
 * - DON!! −X alone is always optional (RL-52, its reminder text says "You may return"), so a cost
 *   made only of DON!! −X is not judged against the wording.
 */
import type { Ability, Cost } from './dsl.ts';

const HEADERS =
  "DON!!\\s*x\\d+|On Play|Main|Counter|Activate:\\s*Main|When Attacking|On Your Opponent's Attack|On Block|On K\\.O\\.|Once Per Turn|Your Turn|Opponent's Turn|End of Your Turn|End of Your Opponent's Turn";
const SPLIT = new RegExp(`(?<!/\\s?)(?<!\\]\\s?)(?=\\[(?:${HEADERS})\\])`, 'g');
const TIMING_TAG: Record<string, RegExp> = {
  onPlay: /\[On Play\]/,
  whenAttacking: /\[When Attacking\]/,
  onOpponentAttack: /\[On Your Opponent's Attack\]/,
  onBlock: /\[On Block\]/,
  onKO: /\[On K\.O\.\]/,
  endOfYourTurn: /\[End of Your Turn\]/,
  endOfOpponentsTurn: /\[End of Your Opponent's Turn\]/,
  activateMain: /\[Activate:\s*Main\]/,
  main: /\[Main\]/,
  counter: /\[Counter\]/,
};
const ANY_TAG =
  /\[(?:On Play|Main|Counter|Activate:\s*Main|When Attacking|On Your Opponent's Attack|On Block|On K\.O\.|End of Your)/;

function unitsOf(text: string): string[] {
  // A keyword tag written right before a header ("[Blocker] [On Play] ...", EB04-038) would stop the
  // split (the lookbehind keeps "[Activate: Main] [Once Per Turn]" together), so drop keyword tags.
  const plain = text.replace(/\[(?:Blocker|Rush|Double Attack|Banish|Unblockable)\]\s*/g, '');
  return plain
    .split(SPLIT)
    .map((u) => u.trim())
    .filter(Boolean);
}

function timings(ab: Ability): (string | object)[] {
  if (ab.kind === 'auto') return ab.when;
  if (ab.kind === 'activate') return Array.isArray(ab.when) ? ab.when : [ab.when];
  return [];
}

/** The tags a unit opens with ([Rush: Character] [When Attacking]/[On ...] [Once Per Turn]). */
const lead = (u: string): string => /^(?:\[[^\]]*\]\s*\/?\s*)+/.exec(u)?.[0] ?? '';

function unitFor(ab: Ability, units: string[]): string | undefined {
  if (ab.kind === 'replacement')
    return units.find((u) => /would (?:be|take|leave the field)|cannot be K\.O\.'d/.test(u));
  const ts = timings(ab);
  const first = ts[0];
  if (typeof first === 'string') {
    const re = TIMING_TAG[first];
    // "[Once Per Turn] This effect can be activated when your opponent attacks." is the printed form
    // of an [On Your Opponent's Attack] ability on some cards (OP16-048): no tag, only the window.
    // OP11-088 names the attacker: "when your opponent's Character attacks" (G71).
    // Likewise "When this Character is K.O.'d by your opponent's effect, ..." is an [On K.O.]
    // narrowed by cause (wave 3 `koCause`), printed with no tag (OP16-024).
    const printedWindow = (u: string) =>
      (first === 'onOpponentAttack' &&
        /^\[Once Per Turn\]\s*This effect can be activated when your opponent(?:'s Character)? attacks/.test(
          u,
        )) ||
      (first === 'onKO' &&
        /^(?:\[(?:Opponent's Turn|Your Turn)\]\s*)?(?:You may [^:]*:\s*)?When this Character is K\.O\.'d\b/.test(
          u,
        )) ||
      // "This effect can be activated at the start of your turn." (OP11-040) is the printed form of
      // a start-of-turn auto.
      // "... and at the start of the game, play up to 1 ..." (OP13-079 Imu) sits in the Leader's
      // rules sentence, with no tag.
      (first === 'startOfGame' && /\bat the start of the game\b/.test(u)) ||
      (first === 'startOfYourTurn' &&
        /^(?:\[Once Per Turn\]\s*)?This effect can be activated at the start of your turn/.test(u));
    return units.find((u) => (re !== undefined && re.test(lead(u))) || printedWindow(u));
  }
  // An event-worded auto ("When your Leader ... attacks"): a unit that starts with no header tag
  // other than [Once Per Turn].
  return units.find((u) => !ANY_TAG.test(lead(u)));
}

/** The text before the cost colon (or before "to activate this effect"), reminder text removed. */
function costClause(unit: string): string | undefined {
  const plain = unit.replace(/\([^)]*\)/g, '').replace(/\[[^\]]*\]/g, '');
  const at = plain.indexOf(':');
  if (at >= 0) return plain.slice(0, at);
  const act = plain.search(/to activate this effect/i);
  return act >= 0 ? plain.slice(0, act) : undefined;
}

const hasYouMay = (s: string) => /\byou may\b/i.test(s);

/** "You may play 1 [X] from your hand:" (names removed by `costClause`). */
const PLAY_FROM_HAND = /^\s*you may play 1\b[^:]*\bfrom your hand\s*$/i;
/** The script shape of that clause: an opening `may` that plays from the hand, then `ifDid`. */
function mayPlayFromHand(ab: Ability): boolean {
  if (ab.kind !== 'auto' || ab.cost?.length) return false;
  const [first, ...rest] = ab.effect;
  if (!first || !('may' in first)) return false;
  const step = first.may[0];
  const ok =
    first.may.length === 1 &&
    !!step &&
    'do' in step &&
    'play' in step.do &&
    step.do.play.what.from === 'hand' &&
    step.do.play.what.owner === 'you';
  return ok && rest.length > 0 && rest.every((st) => 'ifDid' in st);
}
const nonDon = (c: readonly Cost[] | undefined) => (c ?? []).some((k) => !('donMinus' in k));

export function optionalCostProblems(
  script: { cardId: string; abilities: readonly Ability[] },
  card: { category: string; effectText: string | null; triggerText: string | null },
): string[] {
  const out: string[] = [];
  const units = unitsOf(card.effectText ?? '');
  for (const ab of script.abilities) {
    const at = `${script.cardId}.${ab.id}`;
    if (ab.kind !== 'auto' && ab.kind !== 'activate' && ab.kind !== 'replacement') continue;
    const unit = unitFor(ab, units);
    if (unit === undefined) {
      out.push(`${at}: no text unit found for this ability`);
      continue;
    }
    if (ab.kind === 'replacement') {
      if (ab.optional !== hasYouMay(unit))
        out.push(
          `${at}: optional is ${ab.optional} but the text ${hasYouMay(unit) ? 'says' : 'does not say'} "you may"`,
        );
      continue;
    }
    const clause = costClause(unit);
    const judged = nonDon(ab.cost);
    // "This effect can be activated when ...": "can" makes the auto optional (rules-digest 112;
    // the official OP12-081 Koala Q&A: "you may decline and use it later"), W57-R5. With a cost it
    // is optional by construction; without one the script says so, or opens with a `may` step.
    if (
      ab.kind === 'auto' &&
      !ab.cost?.length &&
      /\bcan be activated\b/i.test(unit) &&
      ab.optional !== true &&
      !ab.effect.some((st) => 'may' in st)
    )
      out.push(
        `${at}: the text says "This effect can be activated ..." but the auto is not optional`,
      );
    if (!ab.cost?.length) {
      if (clause !== undefined && PLAY_FROM_HAND.test(clause) && mayPlayFromHand(ab)) continue;
      if (clause !== undefined && hasYouMay(clause))
        out.push(`${at}: the text has a "you may ... :" cost clause but the script has no cost`);
      else if (
        clause !== undefined &&
        ab.kind === 'auto' &&
        !/\bchooses? one\b/i.test(clause) &&
        !/to activate this effect/i.test(unit)
      )
        // The mirror of the "you may" rule (W57-R1): a colon clause is a cost, declinable, so a
        // script that spends it as the first step of a mandatory effect misplays the decline.
        out.push(`${at}: the text has a cost clause before a colon but the script has no cost`);
      continue;
    }
    if (clause === undefined) {
      if (judged) out.push(`${at}: the script has a cost but the text has no cost clause`);
      continue;
    }
    const you = hasYouMay(clause);
    // An auto with a cost: optional by construction, "you may" or not (see the header).
    if (ab.kind === 'auto') continue;
    // activate
    const event = card.category === 'Event';
    if (!event) {
      if (ab.costOptional)
        out.push(
          `${at}: costOptional on a non-Event [Activate: Main] would make its cost declinable`,
        );
    } else if (judged && !!ab.costOptional !== you) {
      out.push(
        `${at}: costOptional is ${!!ab.costOptional} but the text ${you ? 'says' : 'does not say'} "you may" before the colon`,
      );
    }
  }
  return out;
}
