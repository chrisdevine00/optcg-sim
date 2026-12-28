/**
 * Words for the game log, the live region and accessible names (board.md §3.11, accessibility.md
 * §9.1, §9.3). Everything here reads projected events and views only, so nothing hidden can reach a
 * string (the announcer leak rule, accessibility §9.3).
 */
import { SCRIPTS, type ActivateAbility, type Card, type Cost } from '@optcg/cards';
import type { GameEvent, PlayerId, PlayerView, ViewCard } from '@optcg/engine';

export const MINUS = '−';
export const num = (n: number | null | undefined): string =>
  n === null || n === undefined ? '—' : String(n).replace('-', MINUS);

export type CardMap = ReadonlyMap<string, Card>;

export interface Names {
  /** The player the screen belongs to ("you"). */
  me: PlayerId;
  /** Display names; in a game against the AI, the opponent is its Leader's name. */
  player: Record<PlayerId, string>;
  hotseat: boolean;
  /** A friend game: you are "You", and the other player is called by name. */
  friend?: boolean;
}

export const other = (p: PlayerId): PlayerId => (p === 'p1' ? 'p2' : 'p1');

/** The player across the table, at the start of a phrase: their name in a friend game. */
export const opponent = (names: Names): string =>
  names.friend ? names.player[other(names.me)] : 'Opponent';

export function cardName(cards: CardMap, id: string | null | undefined): string {
  if (!id) return 'a card';
  return cards.get(id)?.name ?? id;
}

/** "You" / "Opp" for the actor tag; player names in hotseat, and the other player's in a friend game. */
export function tag(names: Names, p: PlayerId): string {
  if (names.hotseat) return names.player[p];
  return p === names.me ? 'You' : names.friend ? names.player[p] : 'Opp';
}

export function whose(names: Names, p: PlayerId, capital = false): string {
  if (names.hotseat) return `${names.player[p]}’s`;
  if (p === names.me) return capital ? 'Your' : 'your';
  if (names.friend) return `${names.player[p]}’s`;
  return capital ? 'Their' : 'their';
}

export interface LogLine {
  kind: 'turn' | 'move';
  actor: PlayerId | null;
  text: string;
  /** Card ids linked in the line, for hover highlighting and the inspector. */
  cards: string[];
  auto: boolean;
  /** First action index of the move (for "rewind to here"). */
  index: number;
}

interface Ctx {
  cards: CardMap;
  names: Names;
  life: Record<PlayerId, number>;
}

const lifeDelta = (ctx: Ctx, p: PlayerId, d: number): string => {
  const before = ctx.life[p];
  ctx.life[p] = Math.max(0, before + d);
  return `${whose(ctx.names, p)} Life ${before} → ${ctx.life[p]}`;
};

/**
 * What a `ModifierAdded` event does, in a few words ("cannot attack"). Every engine modifier kind
 * has words: a kind added later fails `app/test/effects-log.test.ts` until it does.
 */
export function modifierWords(e: GameEvent): string {
  const amount = Number(e.amount);
  const signed = `${amount > 0 ? '+' : ''}${num(amount)}`;
  switch (e.kind) {
    case 'grant':
      return `gains [${String(e.keyword)}]`;
    case 'negate':
      return 'effects negated';
    case 'grantAttribute':
      return `gains the <${String(e.attribute)}> attribute`;
    case 'cannotPlayByEffect':
      return 'cannot be played by effects';
    case 'cannotLifeToHand':
      return 'cannot add Life to hand with its own effects';
    case 'cannotAttack':
      return 'cannot attack';
    case 'basePower':
      return `base power ${num(amount)}`;
    case 'cost':
      return `cost ${signed}`;
    case 'baseCost':
      return `cost set to ${num(amount)}`;
    case 'cannotDraw':
      return 'cannot draw with effects';
    case 'onPlayNegated':
      return '[On Play] effects negated';
    case 'cannotSetDon':
      return 'cannot set DON!! active with Character effects';
    case 'cannotPlay':
      return 'cannot play some cards';
    case 'playCost':
      return `next card played costs ${signed}`;
    case 'skipRefresh':
      return 'stays rested next Refresh Phase';
    case 'cannotBeKOd':
      return e.scope === 'effect'
        ? 'cannot be K.O.’d by effects'
        : e.scope === 'opponentEffect'
          ? 'cannot be K.O.’d by opponent’s effects'
          : e.scope === 'battle'
            ? 'cannot be K.O.’d in battle'
            : 'cannot be K.O.’d';
    case 'cannotBeRested':
      return e.scope === 'opponentEffect'
        ? 'cannot be rested by opponent’s effects'
        : 'cannot be rested';
    case 'cannotBlock':
      return 'cannot activate [Blocker]';
    case 'noBlocker':
      return 'cannot be blocked by [Blocker]';
    case 'cannotBeRemoved':
      return 'cannot be removed by opponent’s effects';
    case 'attackActive':
      return 'can also attack active Characters';
    case 'cannotAttackTarget':
      return 'cannot attack some cards';
    case 'playerCannotAttackTarget':
      return 'your cards cannot attack some cards';
    case 'playerCannotBlock':
      return 'your cards cannot activate [Blocker]';
    case 'skipRefreshDon':
      return `${String(e.amount)} rested DON!! stay rested next Refresh Phase`;
    case 'replacement':
      return 'has a replacement effect this turn';
    case 'attackCost':
      return `can attack only by trashing ${String(e.amount)} cards from hand`;
    default:
      return `gets an effect (${String(e.kind)})`;
  }
}

/**
 * Turn one move's projected events into log lines (one per move, plus turn headers). `life` is
 * the running Life count, updated in place.
 */
export function describeMove(
  events: readonly GameEvent[],
  actor: PlayerId,
  ctx: Ctx,
  index: number,
  auto: boolean,
): LogLine[] {
  const out: LogLine[] = [];
  let bits: string[] = [];
  /** DON!! rested to pay a play's cost: the engine pays before the card arrives (CR 2-7-4). */
  let paid = 0;
  let linked: string[] = [];
  let lineActor: PlayerId | null = actor;
  const flush = () => {
    if (bits.length)
      out.push({
        kind: 'move',
        actor: lineActor,
        text: bits.join(' · '),
        cards: linked,
        auto,
        index,
      });
    bits = [];
    linked = [];
  };
  const name = (id: unknown) => {
    const s = typeof id === 'string' ? id : null;
    if (s) linked.push(s);
    return cardName(ctx.cards, s);
  };
  const donGiven = new Map<string, number>();
  let drew = 0;
  let drewNames: string[] = [];
  let donPlaced = 0;
  let effectDraws = 0;
  const koed: string[] = [];
  const trashed: Partial<Record<PlayerId, string[]>> = {};
  const putBack: Partial<Record<PlayerId, number>> = {};
  let turnPlayer: PlayerId | null = null;
  for (const e of events) {
    const p = e.player as PlayerId | undefined;
    switch (e.type) {
      case 'DieRolled':
        bits.push(`Rolled a ${String(e.value)}`);
        break;
      case 'RollDecided': {
        const w = e.winner as PlayerId | null;
        if (!w) bits.push('A tie, so both roll again');
        else
          bits.push(`${tag(ctx.names, w)} won the roll, ${String(e[w])} to ${String(e[other(w)])}`);
        break;
      }
      case 'FirstPlayerChosen':
        bits.push(`Chose to go ${e.first === e.chooser ? 'first' : 'second'}`);
        lineActor = e.chooser as PlayerId;
        break;
      case 'Mulligan':
        bits.push(e.redraw ? 'Redrew the opening hand' : 'Kept the opening hand');
        break;
      case 'LifePlaced':
        ctx.life[p!] = Number(e.count);
        break;
      case 'TurnEnded':
        bits.push('End of turn');
        flush();
        break;
      case 'ExtraTurnGranted':
        // OP-05 wave G6 (OP05-119).
        bits.push('Will take an extra turn after this one');
        break;
      case 'TurnStarted':
        flush();
        out.push({
          kind: 'turn',
          actor: p ?? null,
          text: `Turn ${String(e.turn)} · ${tag(ctx.names, p!)}${e.extra ? ' · extra turn' : ''}`,
          cards: [],
          auto: false,
          index,
        });
        lineActor = p ?? null;
        turnPlayer = p ?? null;
        break;
      case 'CardMoved': {
        const from = e.from;
        const to = e.to;
        if (from === 'deck' && to === 'hand' && turnPlayer !== null && e.owner === turnPlayer) {
          drew++;
          if (typeof e.card === 'string') drewNames.push(name(e.card));
        } else if (from === 'life') {
          const owner = e.owner as PlayerId;
          if (to === 'hand')
            bits.push(
              `Life card to hand${typeof e.card === 'string' ? `: ${name(e.card)}` : ''} · ${lifeDelta(ctx, owner, -1)}`,
            );
          else bits.push(`Life card trashed · ${lifeDelta(ctx, owner, -1)}`);
          lineActor = owner;
        } else if (to === 'life') {
          const owner = e.owner as PlayerId;
          const before = ctx.life[owner];
          ctx.life[owner] += 1;
          // From an effect: "add to Life" and the Life cards a look put there (OP17 Elbaph).
          if (e.reason === 'effect' || e.reason === 'search')
            bits.push(
              `Add a card to ${whose(ctx.names, owner)} Life · ${whose(ctx.names, owner)} Life ${before} → ${ctx.life[owner]}`,
            );
        } else if (
          (from === 'characters' || from === 'stage') &&
          to === 'trash' &&
          typeof e.card === 'string' &&
          koed.includes(e.card)
        ) {
          // The K.O. line already says it (review M4b-16): no second "trashed" line.
          koed.splice(koed.indexOf(e.card), 1);
        } else if ((from === 'characters' || from === 'stage') && e.cause) {
          // Removed by an effect (bounce, bottom of deck, trash); K.O.s have their own line.
          const c = e.cause as { kind: string };
          if (c.kind === 'effect' && typeof e.card === 'string')
            bits.push(
              to === 'hand'
                ? `${name(e.card)} returned to hand`
                : to === 'deck'
                  ? `${name(e.card)} placed at the bottom of the deck`
                  : `${name(e.card)} trashed`,
            );
          else if (c.kind === 'cost' && typeof e.card === 'string')
            bits.push(
              to === 'hand'
                ? `Return ${name(e.card)} to hand (cost)`
                : to === 'deck'
                  ? `Place ${name(e.card)} in the deck (cost)`
                  : `Trash ${name(e.card)} (cost)`,
            );
        } else if (
          from === 'hand' &&
          to === 'trash' &&
          (e.reason === 'cost' || e.reason === 'effect')
        ) {
          bits.push(
            `${whose(ctx.names, e.owner as PlayerId, true)} hand: trash ${typeof e.card === 'string' ? name(e.card) : 'a card'}${e.reason === 'cost' ? ' (cost)' : ''}`,
          );
        } else if (from === 'trash' && to === 'hand' && typeof e.card === 'string') {
          bits.push(`Add ${name(e.card)} from the trash to hand`);
        } else if (from === 'deck' && to === 'trash') {
          // "Trash the rest" after a look: face up, so public. Named from the event's own card.
          const o = e.owner as PlayerId;
          (trashed[o] ??= []).push(typeof e.card === 'string' ? name(e.card) : 'a card');
        } else if (from === 'deck' && to === 'deck') {
          // The cards of a look put back: hidden, so counted, never named. The event does not say
          // top or bottom, so neither does the line.
          const o = e.owner as PlayerId;
          putBack[o] = (putBack[o] ?? 0) + 1;
        } else if (from === 'deck' && to === 'hand' && e.reason === 'search') {
          bits.push(`Add ${typeof e.card === 'string' ? name(e.card) : 'a card'} to hand`);
        } else if (from === 'deck' && to === 'hand') {
          if (e.reason === 'draw') effectDraws++;
        }
        break;
      }
      case 'DonPlaced':
        // DON!! added by an effect get their own words; the DON!! Phase goes in the Refresh line.
        if (e.by === 'effect')
          bits.push(`Add ${String(e.count)} DON!!${e.rested ? ' (rested)' : ''}`);
        else donPlaced += Number(e.count);
        break;
      // ---- Effects (M4a-05): one phrase per resolution step, from projected fields only ----
      case 'EffectActivated': {
        const label = abilityLabel(e.card, e.ability);
        // Whose card it is, so a mirror's two Kaidos cannot be mistaken for each other (F6a).
        const own = p ? `${whose(ctx.names, p, true)} ` : '';
        bits.push(`${own}${name(e.card)}${label ? `: ${label}` : ' effect'}`);
        break;
      }
      case 'EventActivated':
        paid = 0;
        bits.push(`Event${e.timing === 'counter' ? ' [Counter]' : ''}: ${name(e.card)}`);
        lineActor = p ?? lineActor;
        break;
      case 'EffectDeclined':
        bits.push(`${p ? `${whose(ctx.names, p, true)} ` : ''}${name(e.card)}: effect not used`);
        break;
      case 'CardRevealed':
        // A played card is named by its play line; other reveals are news to the opponent.
        if (e.reason === 'faceUp' && typeof e.card === 'string')
          bits.push(`Turn ${whose(ctx.names, p!)} Life card face-up: ${name(e.card)}`);
        else if (e.reason && e.reason !== 'play' && typeof e.card === 'string')
          bits.push(`Reveal ${name(e.card)}${e.reason === 'cost' ? ' (cost)' : ''}`);
        break;
      case 'LifeTurnedFaceDown':
        bits.push(`Turn ${String(e.count)} of ${whose(ctx.names, p!)} Life cards face-down`);
        break;
      case 'CardsLooked':
        bits.push(
          `Look at the top ${String(e.count)} of ${whose(ctx.names, e.owner as PlayerId)} ${e.zone === 'life' ? 'Life cards' : 'deck'}`,
        );
        break;
      case 'LifeCardPlaced':
        bits.push(
          `Put the card back at the ${e.position === 'top' ? 'top' : 'bottom'} of ${whose(ctx.names, e.player as PlayerId)} Life cards`,
        );
        break;
      case 'LifeReordered':
        bits.push(`Put ${whose(ctx.names, e.player as PlayerId)} Life cards back in a new order`);
        break;
      case 'DonMoved':
        bits.push(`Move ${String(e.count)} DON!! from ${name(e.fromCard)} to ${name(e.card)}`);
        break;
      case 'AttackRedirected':
        bits.push(`The attack now targets ${name(e.card)}`);
        break;
      case 'ModeChosen':
        bits.push(
          `${tag(ctx.names, p!)} chose: ${String(e.label ?? `mode ${Number(e.mode) + 1}`)}`,
        );
        break;
      case 'DonReturned':
        if (e.to === 'donDeck') bits.push(`Return ${String(e.count)} DON!! to the DON!! deck`);
        break;
      case 'ReplacementApplied':
        bits.push(
          `${name(e.card)}: replaces ${e.replaced === 'ko' ? 'the K.O.' : e.replaced === 'damage' ? 'the damage' : e.replaced === 'rest' ? 'the rest' : 'the removal'}`,
        );
        break;
      case 'SetActive':
        if (typeof e.don === 'number') bits.push(`Set ${String(e.don)} DON!! active`);
        break;
      case 'Rested':
        if (e.reason === 'effect') bits.push(`Rest ${name(e.card)}`);
        break;
      case 'PowerModified':
        if (e.byEffect && typeof e.card === 'string')
          bits.push(`${name(e.card)} ${Number(e.amount) > 0 ? '+' : ''}${num(Number(e.amount))}`);
        break;
      case 'ModifierAdded':
        if (e.byEffect && e.kind === 'cannotDraw' && lineActor) {
          // The restriction is on the player, not the Leader that carries it (review M4b-20).
          const who = ctx.names.hotseat
            ? ctx.names.player[lineActor]
            : lineActor === ctx.names.me
              ? 'You'
              : opponent(ctx.names);
          bits.push(`${who} cannot draw with effects`);
        } else if (e.byEffect && typeof e.card === 'string') {
          const what = modifierWords(e);
          if (what) bits.push(`${name(e.card)} ${what}`);
        }
        break;
      case 'PhaseChanged':
        if (e.phase === 'main' && (drew || donPlaced)) {
          const parts = ['Refresh'];
          parts.push(
            drew
              ? `Draw${drewNames.length ? `: ${drewNames.join(', ')}` : ' 1'}`
              : 'No draw on turn 1',
          );
          parts.push(`DON!! +${donPlaced}`);
          bits.push(parts.join(' · '));
          drew = 0;
          drewNames = [];
          donPlaced = 0;
          flush();
        }
        break;
      case 'CardPlayed':
        bits.push(`Play ${name(e.card)}${paid ? ` · ${String(paid)} DON!!` : ''}`);
        paid = 0;
        break;
      case 'DonRested':
        if (bits.length && bits.at(-1)!.startsWith('Play '))
          bits[bits.length - 1] += ` · ${String(e.count)} DON!!`;
        else paid += Number(e.count);
        break;
      case 'DonGiven': {
        const k = String(e.card);
        donGiven.set(k, (donGiven.get(k) ?? 0) + Number(e.count));
        break;
      }
      case 'AttackDeclared':
        bits.push(
          `${name(e.card)} attacks ${e.targetCard && typeof e.targetCard === 'string' ? targetWords(ctx, e) : 'a card'}`,
        );
        break;
      case 'BlockerActivated':
        bits.push(`Block: ${name(e.card)}`);
        lineActor = p ?? lineActor;
        break;
      case 'NoBlock':
        break;
      case 'CounterPlayed':
        bits.push(`Counter: ${name(e.card)} +${String(e.amount)}`);
        lineActor = p ?? lineActor;
        break;
      case 'DamageStep': {
        // The battle result belongs to the attacker, not to the defender's move (M3-31).
        flush();
        lineActor = other(actor);
        const ap = num(Number(e.attackerPower));
        const tp = num(Number(e.targetPower));
        if (!e.attackerWins) bits.push(`Attack fails · ${ap} vs ${tp}`);
        else bits.push(`Hit · ${ap} vs ${tp}${ap === tp ? ' · ties go to the attacker' : ''}`);
        break;
      }
      case 'DamageDealt':
        if (Number(e.amount) > 1) bits.push(`${String(e.amount)} damage`);
        break;
      case 'KO':
        if (typeof e.card === 'string') koed.push(e.card);
        bits.push(`K.O. · ${whose(ctx.names, e.owner as PlayerId, true)} ${name(e.card)}`);
        break;
      case 'TriggerRevealed':
        bits.push(`Trigger: ${name(e.card)}`);
        break;
      case 'Conceded':
        bits.push('Conceded');
        lineActor = p ?? lineActor;
        break;
      case 'GameEnded': {
        flush();
        const r = e.result as { winner?: PlayerId; reason?: string; draw?: string };
        out.push({
          kind: 'move',
          actor: null,
          text: r.winner ? `Game over · ${winnerWords(ctx.names, r.winner)}` : 'Game over · draw',
          cards: [],
          auto: false,
          index,
        });
        break;
      }
      default:
        break;
    }
  }
  if (effectDraws) bits.push(`Draw ${effectDraws}`);
  for (const [o, list] of Object.entries(trashed))
    bits.push(
      list.length === 1
        ? `Trash ${list[0]} from the top of ${whose(ctx.names, o as PlayerId)} deck`
        : `Trash ${list.length} from the top of ${whose(ctx.names, o as PlayerId)} deck: ${list.join(', ')}`,
    );
  for (const [o, n] of Object.entries(putBack))
    bits.push(
      `Put ${n === 1 ? '1 card' : `${n} cards`} back in ${whose(ctx.names, o as PlayerId)} deck`,
    );
  for (const [card, n] of donGiven) {
    linked.push(card);
    bits.unshift(`Give ${n} DON!! to ${cardName(ctx.cards, card)}`);
  }
  flush();
  return out;
}

/**
 * The end-of-turn sentence for a turn the AI played (accessibility §9.3, "AI turns" 3), from the
 * turn's own log lines: what it played, how often it attacked, what you lost. Nothing here is
 * read from outside the public log, so it cannot say what the log does not.
 */
export function turnSummary(lines: readonly LogLine[], turn: number, who: string): string {
  const played: string[] = [];
  const kos: string[] = [];
  let attacks = 0;
  let lifeFrom: number | null = null;
  let lifeTo: number | null = null;
  // A K.O. bit is "K.O. · Your Drake", which the split below would cut in two.
  for (const l of lines)
    for (const m of l.text.matchAll(/K\.O\. · (Your|Their) ([^·]+?)(?= · |$)/g))
      kos.push(`${m[1]!.toLowerCase()} ${m[2]}`);
  const bitsOf = lines.flatMap((l) => l.text.split(' · '));
  for (const b of bitsOf) {
    const play = /^Play (.+)$/.exec(b);
    if (play) played.push(play[1]!);
    if (/ attacks /.test(b)) attacks++;
    const life = /^your Life (\d+) → (\d+)$/.exec(b);
    if (life) {
      lifeFrom ??= Number(life[1]);
      lifeTo = Number(life[2]);
    }
  }
  const and = (xs: string[]) =>
    xs.length > 1 ? `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}` : (xs[0] ?? '');
  const parts: string[] = [];
  parts.push(played.length ? `played ${and(played)}` : 'played no cards');
  parts.push(attacks === 1 ? '1 attack' : `${attacks} attacks`);
  if (lifeFrom !== null && lifeTo !== null && lifeFrom > lifeTo)
    parts.push(`you took ${lifeFrom - lifeTo} damage, Life ${lifeFrom} to ${lifeTo}`);
  else parts.push('you took no damage');
  if (kos.length) parts.push(`${and(kos)} ${kos.length > 1 ? 'were' : 'was'} K.O.’d`);
  return `${who} turn ${turn}: ${parts.join('; ')}.`;
}

/** A scripted Event's [Counter] ability, if it has one. */
export function eventCounterAbility(cardId: string): ActivateAbility | undefined {
  return SCRIPTS[cardId]?.abilities.find(
    (a): a is ActivateAbility =>
      a.kind === 'activate' &&
      (Array.isArray(a.when) ? a.when.includes('counter') : a.when === 'counter'),
  );
}

/** A script's activation cost in the card's words: "DON!! −1", "trash 1 card from your hand". */
export function scriptCostText(costs: readonly Cost[] | undefined): string {
  return (costs ?? [])
    .map((k) => {
      if ('donMinus' in k) return `DON!! ${MINUS}${k.donMinus}`;
      if ('restDon' in k) return `rest ${String(k.restDon)} DON!!`;
      if ('trash' in k || 'reveal' in k) {
        const sel = 'trash' in k ? k.trash : k.reveal;
        const n = sel.pick && 'exactly' in sel.pick ? sel.pick.exactly : 1;
        const zones = Array.isArray(sel.from) ? sel.from : [sel.from];
        const where = zones.includes('hand') ? 'from hand' : 'of your Characters';
        return `${'trash' in k ? 'trash' : 'reveal'} ${n} ${where}`;
      }
      if ('ko' in k) return 'K.O. 1 of your Characters';
      if ('giveDon' in k) return `give ${k.giveDon.n} active DON!!`;
      if ('turnLifeFaceDown' in k) return `turn ${k.turnLifeFaceDown} Life face-down`;
      if ('restSelf' in k) return 'rest this card';
      if ('trashSelf' in k) return 'trash this card';
      if ('oneOf' in k) return k.oneOf.map((a) => scriptCostText(a)).join(' or ');
      return '';
    })
    .filter(Boolean)
    .join(' and ');
}

/** The script's short label for an ability (`cards/effects`), if any. */
function abilityLabel(card: unknown, ability: unknown): string {
  if (typeof card !== 'string' || typeof ability !== 'string') return '';
  return SCRIPTS[card]?.abilities.find((a) => a.id === ability)?.label ?? '';
}

function targetWords(ctx: Ctx, e: GameEvent): string {
  // AttackDeclared carries the target's card id; Leaders are named by role.
  const card = ctx.cards.get(String(e.targetCard));
  const owner: PlayerId = e.player === 'p1' ? 'p2' : 'p1';
  if (card?.category === 'Leader') return `${whose(ctx.names, owner)} Leader`;
  return `${whose(ctx.names, owner)} ${card?.name ?? 'Character'}`;
}

export function winnerWords(names: Names, winner: PlayerId): string {
  if (names.hotseat) return `${names.player[winner]} wins`;
  // Against the AI the result is said from your side: in a mirror "Kaido wins" names both
  // Leaders (M3 NVDA r4 FF5).
  return winner === names.me ? 'You win' : 'You lose';
}

export function resultReason(reason: string | undefined, winner: PlayerId, names: Names): string {
  const loser = other(winner);
  const who = whose(names, loser, true);
  switch (reason) {
    case 'deck out':
      return `${who} deck ran out (CR 9-2-1-2).`;
    case 'deck out at end of turn':
      // OP15-022: the deck ran out earlier in the turn; the loss waited for the turn's end.
      return `${who} deck ran out, and the loss came at the end of the turn (OP15-022).`;
    case 'deck out (rule)': {
      // Nami (OP03-040, P-117): the deck that ran out is the winner's.
      const mine = !names.hotseat && winner === names.me;
      return `${whose(names, winner, true)} deck ran out, and ${mine ? 'your' : 'their'} Leader’s effect makes that a win.`;
    }
    case 'concede':
      return names.hotseat
        ? `${names.player[loser]} conceded.`
        : loser === names.me
          ? 'You conceded.'
          : `${names.friend ? names.player[loser] : 'Your opponent'} conceded.`;
    case 'card effect':
      return 'A card effect won the game.';
    default:
      return `${who} Leader was hit at 0 Life (CR 9-2-1-1).`;
  }
}

// ---------------------------------------------------------------------------------------------
// Accessible names (accessibility.md §9.1)
// ---------------------------------------------------------------------------------------------

const KEYWORD_WORDS: Record<string, string> = {
  Blocker: 'Blocker',
  Rush: 'Rush',
  'Rush: Character': 'Rush: Character',
  'Double Attack': 'Double Attack',
  Banish: 'Banish',
  Unblockable: 'Unblockable',
};

export function cardAccessibleName(
  c: ViewCard,
  opts: {
    cards: CardMap;
    owner: string;
    zone: 'leader' | 'characters' | 'stage' | 'hand' | 'trash' | 'life';
    ownersTurn: boolean;
    extra?: string[];
  },
): string {
  const card = c.card ? opts.cards.get(c.card) : undefined;
  // "X.Drake" is read "X dot Drake"; a space after the stop reads as a pause (M3 pass F13).
  const nm = card?.name.replace(/(\p{L})\.(\p{L})/gu, '$1. $2') ?? 'Face-down card';
  const bits: string[] = [];
  bits.push(opts.zone === 'leader' ? `${opts.owner} Leader, ${nm}` : `${opts.owner} ${nm}`);
  if (opts.zone === 'life') {
    // A face-up Life card is public: its cost, Counter and Trigger are readable (M4b-19).
    bits.push('face-up Life card');
    if (card) bits.push(card.category === 'Event' ? 'Event' : card.category);
    if (c.cost !== null) bits.push(`cost ${c.cost}`);
    if (card?.counter) bits.push(`Counter +${card.counter}`);
    if (c.power !== null && card?.category !== 'Event') bits.push(`${num(c.power)} power`);
  } else if (opts.zone === 'hand') {
    if (card) bits.push(card.category === 'Event' ? 'Event' : card.category);
    if (c.cost !== null) bits.push(`cost ${c.cost}`);
    if (card?.counter) bits.push(`Counter +${card.counter}`);
    if (c.power !== null && card?.category !== 'Event') bits.push(`${num(c.power)} power`);
  } else {
    if (opts.zone !== 'trash') bits.push(c.rested ? 'rested' : 'active');
    if (c.power !== null) bits.push(`${num(c.power)} power`);
    if (c.don > 0)
      bits.push(`${c.don} DON!!${opts.ownersTurn ? '' : ' (no bonus on the opponent’s turn)'}`);
    if (c.cost !== null && opts.zone === 'characters') bits.push(`cost ${c.cost}`);
  }
  const kws = c.keywords.filter((k) => KEYWORD_WORDS[k]);
  if (kws.length) bits.push(kws.join(', '));
  if (card?.triggerText) bits.push('Trigger');
  return [...bits, ...(opts.extra ?? [])].join(', ');
}

/** The status summary for `Q` (accessibility §9.2). */
export function statusSummary(view: PlayerView, names: Names, phaseWords: string): string {
  const me = view.player;
  const op = other(me);
  const side = (p: PlayerId) => {
    const z = view.zones[p];
    const d = view.don[p];
    const rested = z.characters.filter((c) => c.rested).length;
    return `${z.life.length} Life, ${z.hand.length} ${z.hand.length === 1 ? 'card' : 'cards'} in hand, ${d.active} of ${d.active + d.rested + d.given} DON!! active, ${z.characters.length} Characters${rested ? `, ${rested} rested` : ''}`;
  };
  const who = names.hotseat ? names.player[op] : opponent(names);
  return `Turn ${view.turn.number}, ${phaseWords}. You: ${side(me)}. ${who}: ${side(op)}.`;
}
