/**
 * What the bar says now: one line of words, or the number of a battle, and the buttons that answer it.
 * It has the card's own words where a card asks, and nothing that explains the game.
 *
 * Buttons (the owner's rule for the whole project): outlined ones decide or back out, the gold one
 * confirms or moves on, and red is only for the tap that loses you the game.
 */
import type { ReactNode } from 'react';
import type { Action, PlayerId } from '@optcg/engine';
import type { WatchOnMat } from '../../watch/playback.ts';
import { Arrows } from '../arrows.tsx';
import type { GameController } from '../game/controller.ts';
import { activateAbilities } from '../game/moves.ts';
import { endReason } from '../game/ending.ts';
import { eventCounterAbility, winnerWords } from '../game/text.ts';
import type { G } from '../game/ui.ts';
import { confirmWaste } from '../game/unpayable.ts';
import {
  commitDefence,
  commitPicks,
  confirmSentence,
  counterOptions,
  defenceNumbers,
  defenceSentence,
  endTurnButton,
  nextButton,
  optionLabel,
  pauseButton,
  pickState,
  rewindButton,
  skipButton,
  stagedActions,
  takeLabel,
  withCommit,
  donGiven,
  type FootBtn,
} from '../rail/Decision.tsx';
import { diceAsk } from '../dice/words.ts';
import { CardWords, printedEffect } from './cardWords.tsx';

export interface BarBtn extends Omit<FootBtn, 'tone' | 'sub'> {
  look: 'line' | 'gold' | 'red';
}

export interface BarView {
  /** Whose turn it is, and nothing else. */
  label: string;
  tone: 'you' | 'opp' | 'setup' | 'win' | 'lose';
  sub: string;
  /** The whole question for a screen reader: the panel's heading. */
  title: string;
  message?: ReactNode;
  /** The message is the last move, and opens the log. */
  log?: boolean;
  /** The card the message names, or whose text it is: a press on it opens the card's details. */
  card?: string | undefined;
  /** Over or under the other power in a battle. */
  number?: number;
  /** The opponent's card asks: who chooses. */
  who?: string;
  buttons: BarBtn[];
  /** More answers than the bar has room for, listed above it. */
  options?: { label: string; onClick: () => void }[];
}

export interface BarExtras {
  /** The tap that loses the game was made once: it is asked about, with the plan or without. */
  ask: 'take' | 'plan' | null;
  setAsk: (ask: 'take' | 'plan' | null) => void;
  /** Which of several abilities is shown. */
  page: number;
  setPage: (n: number) => void;
  /** The last move, in a line. */
  last: string | null;
  /** An attack that is being pulled over a card it can hit. */
  aim: { attacker: string; target: string } | null;
  trash: { player: PlayerId; onSwitch: (() => void) | null; onClose: () => void } | null;
  chores: { what: string; how: string; left: number; one: () => void; all: () => void } | null;
  commitLabel?: string | undefined;
  commitDescribedBy?: string | undefined;
  watch: (WatchOnMat & { why: string; toggle: (b: HTMLElement) => void }) | null;
}

const line = (b: Omit<BarBtn, 'look'>): BarBtn => ({ ...b, look: 'line' });
const gold = (b: Omit<BarBtn, 'look'>): BarBtn => ({ ...b, look: 'gold' });

const PHASE: Record<string, string> = {
  refresh: 'Refresh',
  draw: 'Draw',
  don: 'DON!!',
  main: 'Main',
  end: 'End',
};

/** Why End turn's key does nothing now (its button is not there), or null when it is live. */
export function endTurnWaits(g: G, steps: boolean): boolean {
  return (
    steps || !g.mine || !!g.view.result || g.view.decision?.kind !== 'main' || g.ui.kind !== 'idle'
  );
}

/** Next move. A pause holds the game also where it had stopped: it goes on from there. */
export function watchNext(ctl: GameController, { next }: WatchOnMat['playback']): void {
  if (ctl.paused) ctl.togglePause();
  next();
}

/** What using an Event [Counter] from the hand sends: before the Counter Step, the block first. */
export function counterEvent(g: G, h: string): Action[] | null {
  const kind = g.legal.kind;
  const own = (l: Iterable<Action>) =>
    [...l].find((a) => a.type === 'activate' && a.card === h) ?? null;
  if (kind === 'counter') {
    const a = own(g.legal.activate.get(h) ?? []);
    return a && [a];
  }
  if (kind !== 'block' || g.ctl.friend || !g.ctl.revealed()) return null;
  const block: Action = { type: 'block', blocker: g.staging.blocker, player: g.me };
  const sim = g.ctl.session.simulate(g.me, [block]);
  const a = own(sim.view.actions);
  return a && [block, a];
}

/** Why it cannot be used, from the engine: before the block, as it will be after it. */
function counterWhy(g: G, h: string): string {
  const { ctl, me, staging } = g;
  const block = g.legal.kind === 'block';
  if (block && ctl.friend) return 'Counters come after the block.';
  const card = g.cardOf(h)?.card?.id ?? '';
  const why = ctl.session.whyNot(
    me,
    { type: 'activate', card: h, ability: eventCounterAbility(card)?.id ?? '' },
    block ? [{ type: 'block', blocker: staging.blocker, player: me }] : [],
  );
  return why?.text ?? 'Not now.';
}

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** The question of an effect without the card's name before it: the card is lit. */
function asked(g: G): string {
  const d = g.view.decision!;
  const name = d.source ? g.cards.get(d.source.card)?.name : undefined;
  return capital(
    name && d.prompt.startsWith(`${name}: `) ? d.prompt.slice(name.length + 2) : d.prompt,
  );
}

const VERBS: [RegExp, string][] = [
  [/^rest\b/i, 'Rest'],
  [/^k\.o\./i, 'K.O.'],
  [/^trash\b|to trash\b/i, 'Trash'],
  [/^return\b/i, 'Return'],
  [/^play\b|to play\b/i, 'Play'],
  [/looking at to add|to your hand|^add\b/i, 'Take'],
];
const verbOf = (text: string) => VERBS.find(([re]) => re.test(text))?.[1] ?? 'Choose';

/** What a decision's source card says, or the engine's question where the print cannot tell. */
function cardAsks(g: G): Pick<BarView, 'message' | 'card' | 'title'> {
  const d = g.view.decision!;
  const def = d.source && g.cards.get(d.source.card);
  const text = printedEffect(def, d.source?.ability) ?? asked(g);
  return {
    title: `${def ? `${def.name}. ` : ''}${text}`,
    message: <CardWords text={text} />,
    card: d.source?.handle,
  };
}

/** The opponent's card makes this player choose. */
function whoChooses(g: G): Pick<BarView, 'who'> {
  const h = g.view.decision?.source?.handle;
  const owner = h ? g.cardOf(h)?.owner : undefined;
  return owner === g.opp ? { who: g.names.hotseat ? g.names.player[g.me] : 'You' } : {};
}

export function barContent(g: G, x: BarExtras): BarView {
  const { view, ctl, names } = g;
  const setup = view.turn.phase === 'setup';
  const yours = view.turn.activePlayer === g.me;
  const head: Pick<BarView, 'label' | 'tone' | 'sub'> = {
    label: setup
      ? 'Setup'
      : names.hotseat || ctl.watching
        ? `${names.player[view.turn.activePlayer]}’s turn`
        : yours
          ? 'Your turn'
          : 'Opp turn',
    tone: setup ? 'setup' : yours ? 'you' : 'opp',
    sub: setup ? '' : `Turn ${view.turn.number} · ${PHASE[view.turn.phase] ?? 'Main'}`,
  };
  const last = (): Pick<BarView, 'message' | 'log'> => ({
    message: x.last === null ? null : <Arrows text={x.last} />,
    log: true,
  });

  if (x.trash) {
    const { player, onSwitch, onClose } = x.trash;
    const n = view.zones[player].trash.length;
    const whose = names.hotseat
      ? `${names.player[player]}’s trash`
      : player === g.me
        ? 'Your trash'
        : 'Opponent’s trash';
    return {
      ...head,
      title: `${whose}, ${n} card${n === 1 ? '' : 's'}`,
      message: `${whose} · ${n} card${n === 1 ? '' : 's'}`,
      buttons: [
        ...(onSwitch
          ? [
              line({
                label: player === g.me ? 'See theirs' : 'See yours',
                onClick: onSwitch,
                id: 'trash-other',
              }),
            ]
          : []),
        gold({ label: 'Close', onClick: onClose, id: 'trash-close', key: 'Esc', autoFocus: true }),
      ],
    };
  }

  if (view.result) return over(g, x, head);

  if (x.chores)
    return {
      ...head,
      title: x.chores.what,
      message: x.chores.what,
      buttons: [
        ...(x.chores.left > 1
          ? [line({ label: 'Do the rest', key: 'D', onClick: x.chores.all, id: 'chore-all' })]
          : []),
        gold({
          label: 'Do it',
          key: 'Enter',
          onClick: x.chores.one,
          id: 'chore-one',
          autoFocus: true,
        }),
      ],
    };

  if (x.watch) return watching(g, x, x.watch, head, last());

  if (ctl.newHand)
    return {
      ...head,
      title: 'Your new hand',
      message: 'Your new hand',
      buttons: [
        gold({
          label: 'Play',
          key: 'Enter',
          onClick: () => ctl.playNewHand(),
          id: 'play-hand-btn',
          autoFocus: true,
        }),
      ],
    };

  const dice = diceAsk(g);
  if (dice && !(g.mine && view.decision?.kind === 'chooseFirst'))
    return {
      ...head,
      title: dice.text,
      message: dice.text,
      buttons: dice.button ? [gold(dice.button)] : [],
    };

  if (!g.mine) return waiting(g, x, head, last());

  // A hotseat seat whose hand is hidden: only what both players may see.
  const kind = view.decision?.kind;
  if (!ctl.revealed() && kind && ['optional', 'choose', 'order'].includes(kind)) {
    const v = ctl.veiledProps();
    return {
      ...head,
      title: `${v.seatName}: ${view.decision!.prompt}`,
      message: asked(g),
      who: v.seatName,
      buttons: [
        line({ label: 'Show my hand', key: 'R', onClick: v.onShow, id: 'show-hand' }),
        ...(kind === 'optional'
          ? [
              line({ label: 'Don’t use', onClick: v.onSkip, id: 'skip-btn' }),
              line({ label: 'Use', onClick: v.onUse, id: 'use-btn' }),
            ]
          : []),
      ],
    };
  }

  switch (kind) {
    case 'chooseFirst': {
      const pick = (first: boolean) => () => {
        const a = g.legal.chooseFirst.find((c) => c.type === 'chooseFirst' && c.goFirst === first);
        if (a) g.act(a);
      };
      const won = dice?.text ?? `${names.hotseat ? names.player[g.me] : 'You'} won the roll`;
      return {
        ...head,
        title: won,
        message: won,
        buttons: [
          line({ label: 'Go second', key: '2', onClick: pick(false), id: 'second-btn' }),
          line({
            label: 'Go first',
            key: '1',
            onClick: pick(true),
            id: 'first-btn',
            autoFocus: true,
          }),
        ],
      };
    }
    case 'mulligan': {
      const mull = (redraw: boolean) => () => {
        const a = g.legal.mulligan.find((c) => c.type === 'mulligan' && c.redraw === redraw);
        if (a) g.act(a);
      };
      return {
        ...head,
        title: 'Opening hand',
        message: 'Opening hand',
        buttons: [
          line({ label: 'Redraw', key: 'R', onClick: mull(true), id: 'redraw-btn' }),
          gold({ label: 'Keep', key: 'K', onClick: mull(false), id: 'keep-btn', autoFocus: true }),
        ],
      };
    }
    case 'main':
      return main(g, x, head, last());
    case 'block':
    case 'counter':
      return defend(g, x, head);
    case 'trigger':
      return trigger(g, head);
    case 'optional': {
      const yes = g.legal.optional.find((a) => a.type === 'optional' && a.accept);
      const no = g.legal.optional.find((a) => a.type === 'optional' && !a.accept);
      return {
        ...head,
        ...cardAsks(g),
        ...whoChooses(g),
        buttons: [
          line({
            label: 'Don’t use',
            onClick: () => no && g.act(no),
            id: 'skip-btn',
            autoFocus: !yes,
          }),
          line({
            label: 'Use',
            onClick: () => yes && g.act(yes),
            id: 'use-btn',
            disabled: !yes,
            reason: 'its cost can’t be paid',
            autoFocus: !!yes,
          }),
        ],
      };
    }
    case 'choose':
      return choose(g, head);
    case 'order':
      return order(g, head);
    default:
      return {
        ...head,
        title: view.decision?.prompt ?? '',
        message: view.decision?.prompt,
        buttons: [],
      };
  }
}

type Head = Pick<BarView, 'label' | 'tone' | 'sub'>;
type Last = Pick<BarView, 'message' | 'log'>;

/** How the game was won, in a few words. */
export function endWords(g: G): { won: boolean | null; title: string; why: string } {
  const r = g.view.result!;
  if (!('winner' in r))
    return { won: null, title: g.ctl.ended ? 'No winner' : 'Draw', why: g.ctl.ended ?? '' };
  const why = endReason(r);
  return {
    won: g.names.hotseat || g.ctl.watching ? true : r.winner === g.me,
    title: winnerWords(g.names, r.winner),
    why,
  };
}

function over(g: G, x: BarExtras, _head: Head): BarView {
  const { won, title, why } = endWords(g);
  const friend = g.ctl.friend;
  const base = {
    label: title,
    tone: won === null ? ('setup' as const) : won ? ('win' as const) : ('lose' as const),
    sub: `Turn ${g.view.turn.number}`,
    title: `${title}. ${why}`,
    message: why,
  };
  if (x.watch)
    return {
      ...base,
      buttons: [
        line({ label: 'Change decks', onClick: x.watch.onChange, id: 'change-btn' }),
        line({ label: 'New game', onClick: x.watch.onNewSeed, id: 'newgame-btn' }),
        gold({
          label: 'Watch again',
          key: 'Enter',
          onClick: x.watch.onAgain,
          id: 'rematch-btn',
          autoFocus: true,
        }),
      ],
    };
  return {
    ...base,
    buttons: [
      ...(g.onReview ? [line({ label: 'Review', onClick: g.onReview, id: 'review-btn' })] : []),
      line({ label: friend ? 'Leave' : 'New game', onClick: g.onNewGame, id: 'newgame-btn' }),
      gold({
        label: 'Rematch',
        key: 'Enter',
        onClick: g.onRematch,
        id: 'rematch-btn',
        autoFocus: true,
      }),
    ],
  };
}

function watching(
  g: G,
  _x: BarExtras,
  watch: NonNullable<BarExtras['watch']>,
  head: Head,
  last: Last,
): BarView {
  const { ctl } = g;
  const step = ctl.speed === 'step';
  const running = !step && !ctl.paused;
  const busy = ctl.skipping || (step && !ctl.stepWaiting && !ctl.paused);
  return {
    ...head,
    title: 'Watching',
    ...last,
    buttons: [
      line({
        label: 'Reasons',
        id: 'reasons-btn',
        onClick: () => watch.toggle(document.getElementById('reasons-btn')!),
      }),
      ...(running || ctl.skipping
        ? []
        : [
            line({
              label: 'Play',
              id: 'play-btn',
              onClick: () => {
                if (ctl.paused) ctl.togglePause();
                if (step) watch.playback.play();
              },
            }),
          ]),
      running && !ctl.skipping
        ? gold({ label: 'Pause', key: 'K', onClick: watch.playback.pause, id: 'pause-btn' })
        : gold({
            label: 'Next move',
            key: '.',
            onClick: () => watchNext(ctl, watch.playback),
            id: 'next-btn',
            disabled: busy,
          }),
    ],
  };
}

/** The other side decides: the last move stays, and nothing is lit. */
function waiting(g: G, _x: BarExtras, head: Head, last: Last): BarView {
  const { ctl, view } = g;
  const theirs = view.turn.activePlayer !== g.me && !ctl.hotseat && !ctl.friend;
  const b = view.battle;
  const buttons: BarBtn[] = [];
  if (theirs && view.turn.phase !== 'setup') {
    buttons.push(line({ ...skipButton(g), label: 'Skip', more: ' to my decision' }));
    if (ctl.paused) buttons.push(gold(pauseButton(g)));
    else if (ctl.speed === 'step') buttons.push(gold(nextButton(g)));
  }
  const attack = b && view.turn.activePlayer === g.me ? margin(g, b.attacker, b.target) : null;
  return {
    ...head,
    title: ctl.thinking || ctl.considering ? 'Waiting for the opponent' : 'The opponent’s move',
    ...(attack === null ? last : { number: attack }),
    buttons,
  };
}

/** How far the attacker is over its target (0: the tie that hits), or under it. */
function margin(g: G, attacker: string, target: string): number {
  return (g.cardOf(attacker)?.power ?? 0) - (g.cardOf(target)?.power ?? 0);
}

function main(g: G, x: BarExtras, head: Head, last: Last): BarView {
  const { ui, legal, ctl } = g;
  const cancel = (to: () => void, id = 'cancel-btn') =>
    line({ label: 'Cancel', key: 'Esc', onClick: to, id });
  const idle = () => g.setUi({ kind: 'idle' });

  if (x.aim)
    return {
      ...head,
      title: 'Attack',
      number: margin(g, x.aim.attacker, x.aim.target),
      buttons: [],
    };

  if (ui.kind === 'confirm') {
    const a = legal.attacks
      .get(ui.attacker)
      ?.find((c) => c.type === 'attack' && c.target === ui.target);
    const ap = g.cardOf(ui.attacker)?.power ?? 0;
    const tp = g.cardOf(ui.target)?.power ?? 0;
    const leader = g.cardOf(ui.target)?.zone === 'leader';
    return {
      ...head,
      title: confirmSentence(
        ap,
        tp,
        g.nameOf(ui.attacker),
        leader ? 'their Leader' : g.nameOf(ui.target),
        false,
        '',
      ),
      number: ap - tp,
      buttons: [
        cancel(() => g.setUi({ kind: 'target', attacker: ui.attacker })),
        gold({ label: 'Attack', key: 'Enter', onClick: () => a && g.act(a), id: 'confirm-attack' }),
      ],
    };
  }

  if (ui.kind === 'target') {
    return {
      ...head,
      title: `Attack with ${g.nameOf(ui.attacker)}`,
      message: `${g.nameOf(ui.attacker)} attacks`,
      card: ui.attacker,
      buttons: [
        cancel(idle),
        ...(legal.activate.has(ui.attacker)
          ? [
              line({
                label: 'Activate: Main',
                onClick: () => g.setUi({ kind: 'selected', handle: ui.attacker }),
                id: 'activate-btn',
              }),
            ]
          : []),
      ],
    };
  }

  if (ui.kind === 'don' || ui.kind === 'count')
    return {
      ...head,
      title: 'Give DON!!',
      message: 'Give DON!!',
      buttons: [
        donGiven() ? { ...cancel(idle, 'don-done'), label: 'Done' } : cancel(idle, 'don-done'),
      ],
    };

  if (ui.kind === 'selected') {
    const c = g.cardOf(ui.handle);
    if (c?.zone === 'hand') {
      const play = legal.play.get(ui.handle);
      const cost = c.playCost ?? c.card?.cost ?? 0;
      const why = play ? null : ctl.session.whyNot(g.me, { type: 'playCard', card: ui.handle });
      return {
        ...head,
        title: `${g.nameOf(ui.handle)}, ${cost} DON!!${why ? `. ${why.text}` : ''}`,
        message: `${g.nameOf(ui.handle)} · ${cost} DON!!`,
        card: ui.handle,
        buttons: [
          cancel(idle),
          gold({
            label: 'Play',
            key: 'P',
            onClick: () => play && confirmWaste(g, ui.handle, play, () => g.act(play)),
            id: 'play-btn',
            disabled: !play,
            reason: why?.text,
            autoFocus: !!play,
          }),
        ],
      };
    }
    // An [Activate: Main] of a card on the board.
    const abilities = activateAbilities(c?.card?.id);
    const at = Math.min(x.page, Math.max(0, abilities.length - 1));
    const ab = abilities[at];
    const act = ab
      ? legal.activate.get(ui.handle)?.find((a) => a.type === 'activate' && a.ability === ab.id)
      : undefined;
    const text = printedEffect(c?.card, ab?.id) ?? `[Activate: Main] ${ab?.label ?? ''}`;
    return {
      ...head,
      title: `${g.nameOf(ui.handle)}. ${text}`,
      message: <CardWords text={text} />,
      card: ui.handle,
      buttons: [
        cancel(() =>
          legal.attacks.has(ui.handle) ? g.setUi({ kind: 'target', attacker: ui.handle }) : idle(),
        ),
        ...(abilities.length > 1
          ? [
              line({
                label: `‹ ${at + 1} / ${abilities.length} ›`,
                more: ', show the next effect',
                onClick: () => x.setPage((at + 1) % abilities.length),
                id: 'ability-next',
              }),
            ]
          : []),
        gold({
          label: 'Use',
          key: 'Enter',
          onClick: () => act && g.act(act),
          id: 'use-btn',
          disabled: !act,
          reason: 'not now',
          autoFocus: !!act,
        }),
      ],
    };
  }

  const end = withCommit(endTurnButton(g), x.commitLabel, x.commitDescribedBy);
  const rewind = rewindButton(g);
  return {
    ...head,
    title: 'Your Main Phase',
    ...last,
    buttons: [
      line({ ...rewind, label: 'Rewind', disabled: rewind.disabled || !ctl.canRewind() }),
      gold({ ...end, sub: undefined } as Omit<BarBtn, 'look'>),
    ],
  };
}

/** The attack against you: how much is missing, and what answers it with. */
function defend(g: G, x: BarExtras, head: Head): BarView {
  const s = g.staging;
  const inBlock = g.legal.kind === 'block';
  const n = defenceNumbers(g, s);

  // An Event [Counter] picked up from the hand.
  if (g.ui.kind === 'selected') {
    const h = g.ui.handle;
    const go = counterEvent(g, h);
    const def = g.cardOf(h)?.card;
    const ability = go?.at(-1);
    const text =
      printedEffect(def, ability?.type === 'activate' ? ability.ability : undefined) ??
      def?.effectText ??
      '';
    const why = go ? null : counterWhy(g, h);
    return {
      ...head,
      title: `${g.nameOf(h)}. ${why ?? text}`,
      message: why ?? <CardWords text={text} />,
      card: h,
      buttons: [
        line({
          label: 'Cancel',
          key: 'Esc',
          onClick: () => g.setUi({ kind: 'idle' }),
          id: 'cancel-btn',
          autoFocus: !go,
        }),
        gold({
          label: 'Use',
          key: 'Enter',
          id: 'use-btn',
          disabled: !go,
          autoFocus: !!go,
          onClick: () => go && confirmWaste(g, h, ability, () => g.ctl.actSequence(go)),
        }),
      ],
    };
  }

  const none = { blocker: null, counters: [] };
  const loses = (plan: typeof s) =>
    n.known && !!g.ctl.session.simulate(g.me, [...stagedActions(g, plan)]).gameOver;
  const lethal = loses(none);
  const title = defenceSentence(g, s);
  if (x.ask)
    return {
      ...head,
      title: 'You lose the game.',
      message: 'You lose the game.',
      buttons: [
        line({
          label: 'Cancel',
          key: 'Esc',
          onClick: () => x.setAsk(null),
          id: 'cancel-btn',
          autoFocus: true,
        }),
        {
          label: 'Take the hit',
          look: 'red',
          onClick: () => commitDefence(g, x.ask === 'plan' ? s : none),
          id: 'take-hit-sure',
        },
      ],
    };
  // (Ties hit, so what is over the attack starts 1000 above it.)
  const over = n.hits ? -n.need : Math.max(0, n.tp - n.ap - 1000);
  const take = line({
    label: takeLabel(g, n.known),
    onClick: () => (lethal ? x.setAsk('take') : commitDefence(g, none)),
    id: 'take-hit',
    autoFocus: true,
  });
  const planned = !!s.blocker || s.counters.length > 0;
  const label = [s.blocker && 'Block', s.counters.length > 0 && 'Counter']
    .filter(Boolean)
    .join(' + ');
  const hidden = !g.ctl.revealed();
  return {
    ...head,
    title,
    ...(hidden && s.counters.length ? { message: `${s.counters.length} hidden` } : {}),
    number: over,
    buttons: planned
      ? [
          take,
          gold({
            label,
            key: 'Enter',
            onClick: () => (loses(s) ? x.setAsk('plan') : commitDefence(g, s)),
            id: 'commit-defence',
          }),
        ]
      : hidden && !inBlock && counterOptions(g, s).size === 0
        ? [
            line({
              label: 'Show my hand',
              key: 'R',
              onClick: () => g.ctl.setReveal(true, true),
              id: 'show-hand',
            }),
            take,
          ]
        : [take],
  };
}

function trigger(g: G, head: Head): BarView {
  const use = g.legal.triggers.find((a) => a.type === 'trigger' && a.activate);
  const hand = g.legal.triggers.find((a) => a.type === 'trigger' && !a.activate);
  const id = g.ctl.revealed() ? g.ctl.pendingLifeCard() : null;
  const def = id ? g.cards.get(id) : undefined;
  if (!def)
    return {
      ...head,
      title: `${g.names.player[g.me]}: your Life card`,
      message: 'Your Life card',
      buttons: [
        line({
          label: 'Show my hand',
          key: 'R',
          onClick: () => g.ctl.setReveal(true, true),
          id: 'show-hand',
          autoFocus: true,
        }),
      ],
    };
  const text = def.triggerText ? `[Trigger] ${def.triggerText.replace(/^\[Trigger\]\s*/, '')}` : '';
  return {
    ...head,
    title: `Life card: ${def.name}. ${text}`,
    message: text ? <CardWords text={text} /> : def.name,
    card: 'life',
    buttons: [
      line({
        label: 'Add to hand',
        onClick: () => hand && g.act(hand),
        id: 'trigger-hand',
        autoFocus: !use,
      }),
      ...(use
        ? [
            line({
              label: 'Use Trigger',
              onClick: () => g.act(use),
              id: 'trigger-activate',
              autoFocus: true,
            }),
          ]
        : []),
    ],
  };
}

function choose(g: G, head: Head): BarView {
  const { legal, ctl } = g;
  const d = g.view.decision!;
  const text = asked(g);
  const base = { ...head, title: d.prompt, message: text, ...whoChooses(g) };
  const picks = [...legal.picks.entries()];
  const done = legal.done;

  // Modes, a number, top or bottom, DON!! by where it lies: a button each.
  if (picks.length > 0 && picks.some(([, a]) => typeof a.choice !== 'string')) {
    const options = picks.map(([, a]) => ({ label: optionLabel(g, a), onClick: () => g.act(a) }));
    const none = done
      ? [line({ label: 'Done', onClick: () => g.act(done), id: 'choose-done' })]
      : [];
    const phone = g.L.mat!.shape === 'phone';
    const short = options.map((o) => ({
      ...o,
      label: o.label.replace(/^(Top|Bottom)\b.*$/, '$1'),
    }));
    if (short.length <= (phone ? 2 : 3) && short.every((o) => o.label.length <= (phone ? 12 : 18)))
      return {
        ...base,
        buttons: [
          ...none,
          ...short.map((o, i) => line({ ...o, id: `option-${i}`, autoFocus: i === 0 })),
        ],
      };
    // DON!! that go back to their deck: the player chooses, and is told what the rested ones save.
    const from = (at: string) =>
      picks.some(([, { choice: c }]) => typeof c === 'object' && 'from' in c && c.from === at);
    const hint = from('costRested') && from('costActive') && (
      <span className="bar-hint">Return rested ones first to keep active DON!!</span>
    );
    return {
      ...base,
      ...(hint
        ? {
            message: (
              <>
                {text} {hint}
              </>
            ),
          }
        : {}),
      buttons: none,
      options,
    };
  }

  const { chosen, min, ready } = pickState(g);
  if (d.purpose === 'characterLimit') {
    return {
      ...head,
      title: `Characters 5 / 5. ${d.prompt}`,
      message: 'Characters 5 / 5',
      buttons: [
        line({
          label: 'Cancel',
          onClick: () => g.requestRewind(() => ctl.rewindMove()),
          id: 'choose-cancel',
        }),
        gold({
          label: 'Trash and play',
          key: 'Enter',
          onClick: () => commitPicks(g),
          disabled: !ready || chosen.length === 0,
          reason: 'choose a Character',
          id: 'choose-done',
        }),
      ],
    };
  }
  const verb = verbOf(text);
  const some = chosen.length > 0;
  return {
    ...base,
    buttons: [
      ...(some && min === 0
        ? [line({ label: 'Clear', key: 'Esc', onClick: () => g.setPicks([]), id: 'choose-clear' })]
        : []),
      some || min > 0
        ? gold({
            label: `${verb} ${some ? chosen.length : min}`,
            key: 'Enter',
            onClick: () => commitPicks(g),
            disabled: !ready,
            reason: `choose ${min}`,
            id: 'choose-done',
          })
        : line({
            label: ctl.picksKept ? 'Done' : `${verb} none`,
            onClick: () => commitPicks(g),
            disabled: !ready,
            id: 'choose-done',
          }),
    ],
  };
}

function order(g: G, head: Head): BarView {
  const { legal } = g;
  const d = g.view.decision!;
  const all = legal.order.flatMap((a) => (a.type === 'order' ? [a] : []));
  const labelOf = (first: string) =>
    d.options?.find((o) => o.id === first)?.label ?? g.nameOf(first);
  if (!all.every((a) => !a.first.includes('#')))
    return {
      ...head,
      title: 'Which goes first?',
      message: 'Which goes first?',
      buttons: [],
      options: all.map((a) => ({ label: labelOf(a.first), onClick: () => g.act(a) })),
    };
  // Cards to put back: they are numbered as they are tapped, and the rest follow as they lie.
  const chosen = g.picks.filter((h) => all.some((a) => a.first === h));
  const rest = all.map((a) => a.first).filter((h) => !chosen.includes(h));
  const send = () =>
    g.ctl.actSequence(
      [...chosen, ...rest]
        .slice(0, -1)
        .map((h): Action => ({ ...all.find((a) => a.first === h)! })),
    );
  return {
    ...head,
    title: d.prompt,
    message: '1 is closest to the top',
    buttons: [
      ...(chosen.length
        ? [
            line({
              label: 'Start over',
              key: 'Esc',
              onClick: () => g.setPicks([]),
              id: 'order-clear',
            }),
          ]
        : []),
      gold({ label: 'Done', key: 'Enter', onClick: send, id: 'order-keep' }),
    ],
  };
}
