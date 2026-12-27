/**
 * The decision panel (board.md §3.9–§3.10, flows F3–F8, F15, F21): the single home for "what am I
 * deciding". Header names the decision; the body holds its context and choices (the battle panel
 * during a battle); the footer holds a secondary button and the primary at fixed coordinates.
 * It goes tall for Block, Counter, Trigger, the attack confirm, a battle in progress and picks.
 */
import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { boundsOf, useBeside, type FindSpot } from '../game/beside.ts';
import type { Action, PlayerId } from '@optcg/engine';
import { CardFace } from '../../art/index.ts';
import { Arrows } from '../arrows.tsx';
import { veiledContent } from '../game/veiled.tsx';
import { SPEEDS, speedLabel } from '../game/controller.ts';
import { newIntentId, type Simulation } from '../../session/index.ts';
import {
  eventCounterAbility,
  num,
  other,
  resultReason,
  scriptCostText,
  opponent,
  winnerWords,
} from '../game/text.ts';
import type { G, Staging } from '../game/ui.ts';
import { confirmWaste, unpayable, UNPAYABLE_NOTE } from '../game/unpayable.ts';
import { RuleNote, WhatTheyCouldHave, WhatYouHave, theyCouldHave } from '../coach/BattleExtras.tsx';

export function isTall(g: G): boolean {
  const k = g.view.decision?.kind;
  if (g.view.result) return false;
  if (
    g.mine &&
    (k === 'mulligan' ||
      k === 'block' ||
      k === 'counter' ||
      k === 'trigger' ||
      k === 'choose' ||
      k === 'order' ||
      k === 'optional')
  )
    return true;
  if (g.ui.kind === 'confirm') return true;
  if (g.view.battle) return true;
  return false;
}

export interface FootBtn {
  label: string;
  sub?: string | undefined;
  key?: string;
  onClick?: () => void;
  disabled?: boolean;
  reason?: string | undefined;
  tone?: string;
  id?: string | undefined;
  /** Focus lands here when the decision arrives (accessibility §3.2). */
  autoFocus?: boolean;
  /** Id of an element whose text is this button's accessible description. */
  describedBy?: string;
  /** More of the name, read and not shown (a short button on the mat). */
  more?: string;
  /** Why it is disabled, where there is no room for `reason`: a title and a description. */
  title?: string | undefined;
  /** The sub-label repeats what the description says: show it, do not read it (L-SR23). */
  subSilent?: boolean;
}
export interface Foot {
  primary?: FootBtn;
  secondary?: FootBtn;
  /** Two equal buttons (Trigger, mulligan, first or second). */
  equal?: boolean;
}

/** The short body, where the height is too little for the long one. */
const compact = (g: G): boolean => g.L.rail.tall.parts[1] < 400;

/** Where a prompt on the board sits (beside.ts). */
export interface FloatAt {
  board: HTMLElement | null;
  /** CSS selector of the card or zone the prompt concerns. */
  anchor: string;
  /** CSS selector of what it must not cover, besides the lit cards. */
  avoid?: string;
  /** Playmat mode: how it finds its place. */
  find?: FindSpot;
  /** Playmat mode: said before the question. */
  lead?: ReactNode;
  /** Playmat mode: a sheet from the bottom edge instead, placed so. */
  sheet?: CSSProperties;
  /** In a sheet: the cards to choose from, in place of a list of their names. */
  cards?: ReactNode;
  /** In the title row: the button that puts a sheet away, or the result's way home. */
  away?: ReactNode;
  /** Other buttons than the decision's own (a watched game's result). */
  foot?: Foot;
}

/** The current decision's title, for the rail while its prompt is on the board. */
export const decisionTitle = (g: G): string => contentFor(g).title;

export function DecisionPanel({
  g,
  top,
  parts,
  focusSignal,
  bodyHidden = false,
  noteSlot,
  commitLabel,
  commitDescribedBy,
  onCommitIntent,
  tutorial = false,
  plate,
  tutorialSlot,
  float,
  rest,
  stepFold = false,
}: {
  /** Card details need the room: the tutorial step's explanation is folded (rail/stack.ts). */
  stepFold?: boolean;
  /**
   * The rail's foot while the prompt is on the board (owner, 2026-12-09; D2): what is being asked,
   * in a line, and End turn, which waits for the answer. The lesson's step card stays here, and
   * keeps its state: this is the same component in the same place as the rail's own panel.
   * `title` replaces the decision's (a by-hand step).
   */
  rest?: { title?: string; text?: string } | undefined;
  /** The prompt is on the board, beside what it concerns; absent, the panel is in the rail. */
  float?: FloatAt | undefined;
  g: G;
  top: number;
  parts: [number, number, number];
  focusSignal: number;
  /** The coach is tall: only the header and footer show (board.md §3.13). */
  bodyHidden?: boolean;
  /** M7: a line under the decision body (the blunder note, a tutorial prompt). Default: nothing. */
  noteSlot?: ReactNode;
  /** M7: replaces the primary footer button's label ("Commit anyway"). Default: unchanged. */
  commitLabel?: string;
  /** M7 WP5: id of the note that is the primary button's accessible description (the blunder note). */
  commitDescribedBy?: string;
  /** M7 WP5: the pointer or focus reached the decision's commit controls (the blunder guard primes). */
  onCommitIntent?: () => void;
  /**
   * M7 WP6, the guided tutorial: no Rewind (the tutorial steps back by whole steps) and no
   * "New game / Rematch" at the end (the completion screen follows).
   */
  tutorial?: boolean;
  /** Playmat mode: the ids of the buttons the midline plate has now, so the panel has none of them. */
  plate?: readonly (string | undefined)[] | undefined;
  /** M7 WP6: the tutorial's step card, above the decision body. */
  tutorialSlot?: ReactNode;
}) {
  const headRef = useRef<HTMLHeadingElement>(null);
  const firstRef = useRef<HTMLDivElement>(null);
  const own = contentFor(g);
  const base00 = float?.foot ? { ...own, foot: float.foot } : own;
  const onPlate = (b: FootBtn | undefined) => !!b?.id && !!plate?.includes(b.id);
  const base0: Content = plate
    ? {
        ...base00,
        foot: {
          ...base00.foot,
          ...(onPlate(base00.foot.secondary) ? { secondary: undefined } : {}),
          ...(onPlate(base00.foot.primary) ? { primary: undefined } : {}),
        },
      }
    : base00;
  const base: Content = tutorial
    ? {
        ...base0,
        foot: g.view.result
          ? {}
          : base0.foot.secondary?.id === 'rewind-btn'
            ? { ...base0.foot, secondary: undefined }
            : base0.foot,
      }
    : base0;
  const content =
    (commitLabel !== undefined || commitDescribedBy !== undefined) && base.foot.primary
      ? {
          ...base,
          foot: {
            ...base.foot,
            primary: withCommit(base.foot.primary, commitLabel, commitDescribedBy),
          },
        }
      : base;
  useEffect(() => {
    if (focusSignal === 0 || rest) return;
    // (The mat's battle numbers come up while the other side decides: nothing to answer.)
    if (float && g.view.battle && !g.mine && !g.view.result) return;
    // Focus the first choice when there is one (accessibility §3.2), else the heading.
    const t = setTimeout(() => {
      const root = headRef.current?.closest('section');
      // The opening hand's spread carries its answers: its main button takes the focus.
      const spread = g.openingSpread
        ? document.querySelector<HTMLElement>('#keep-btn, #play-hand-btn')
        : null;
      const first = root?.querySelector<HTMLElement>('[data-autofocus]');
      // The mat's plate has the button the opponent's turn waits for at Step pace.
      const next = plate && !first ? document.getElementById('next-btn') : null;
      (spread ?? first ?? next ?? headRef.current)?.focus();
    }, 30);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusSignal]);
  const [hh, bh, fh] = parts;
  const sheet = float?.sheet;
  const boxRef = useRef<HTMLElement>(null);
  const battle = g.view.battle;
  // On the mat the battle's panel is one box from the attack to the damage (for each seat its own:
  // hotseat turns the board round).
  const kindKey =
    plate && battle
      ? `${battle.attacker}|${battle.target}|${g.me}`
      : `${g.view.decision?.kind ?? ''}|${g.ui.kind}`;
  const spot = useBeside(
    boxRef,
    float?.sheet ? null : (float?.board ?? null),
    float?.anchor ?? '',
    `${kindKey}|${float?.anchor ?? ''}`,
    `${content.title}|${g.staging.blocker ?? ''}|${g.staging.counters.length}|${g.picks.length}`,
    boundsOf(g.L),
    // Never over a card's own bar, nor the midline's last move and buttons where they are on the board.
    ['.actionbar', float?.avoid].filter(Boolean).join(', '),
    true,
    float?.find,
  );
  if (rest)
    return (
      <section
        className={`decision rail-rest ${stepFold ? 'step-fold' : ''}`}
        style={{ top, height: hh + bh + fh }}
        aria-label="Turn"
        data-testid="rail-rest"
      >
        <div className="dec-head" style={{ minHeight: hh }}>
          <h2 className="rest-title">
            <Arrows text={rest.title ?? content.title} />
          </h2>
        </div>
        <div className="dec-body" style={{ height: bh }}>
          {null}
          {null}
          {tutorialSlot}
          <p className="subtle">
            {rest.text
              ? rest.text
              : rest.title
                ? 'Do it on the board, at the pile or card it is about.'
                : 'Answer on the board, beside the card it is about.'}
          </p>
        </div>
        {!plate && (
          <div className="dec-foot" style={{ height: fh }}>
            <span className="grow" />
            <button type="button" className="btn big primary" aria-disabled="true">
              <span className="lbl2">End turn</span>
              <span className="sub">{rest.title ? 'after these steps' : 'after this choice'}</span>
            </button>
          </div>
        )}
      </section>
    );
  return (
    <section
      id="decision"
      ref={boxRef}
      className={`decision ${float ? 'floating' : content.tall ? 'tall' : ''}${sheet ? ' sheet' : ''} ${stepFold ? 'step-fold' : ''}`}
      style={
        sheet ??
        (float
          ? spot
            ? { left: spot.left, top: spot.top, ...(spot.maxH ? { maxHeight: spot.maxH } : {}) }
            : { left: 0, top: 0, opacity: 0 }
          : { top, height: hh + bh + fh })
      }
      aria-labelledby="decision-title"
      data-kind={
        g.ctl.newHand
          ? 'newHand'
          : g.mine
            ? (g.view.decision?.kind ?? 'none')
            : g.view.result
              ? 'over'
              : 'waiting'
      }
      data-mode={g.ui.kind}
    >
      <div className="dec-head" style={{ minHeight: hh }}>
        <h2
          id="decision-title"
          ref={headRef}
          tabIndex={-1}
          // NVDA's Enter on a heading clicks it. In Firefox that moved the sequential-focus start
          // to the page top, so Tab went through the whole board before the panel (M3 pass FF2).
          // A click keeps focus on the heading; Tab from it goes to the panel's first control.
          // L-SR1 / FF-L1 (round 2): this click only focuses. Round 1 made it commit the attack
          // when no pointerdown preceded it; NVDA's Enter on a heading did not do that in Chrome or
          // Firefox. The attack confirm now puts focus on "Confirm attack" instead, a native button.
          onClick={(e) => e.currentTarget.focus()}
          onKeyDown={(e) => {
            if (e.key !== 'Tab' || e.shiftKey) return;
            const first = e.currentTarget
              .closest('section')
              ?.querySelector<HTMLElement>(
                'button:not([disabled]), [href], input:not([disabled]), [tabindex="0"]',
              );
            if (!first) return;
            e.preventDefault();
            first.focus();
          }}
        >
          <Arrows text={content.title} />
        </h2>
        {float?.away}
      </div>
      <div
        className="dec-body"
        style={float ? undefined : { height: bh }}
        ref={firstRef}
        hidden={bodyHidden}
      >
        {/* (On the mat a note at the midline says it when no prompt floats.) */}
        {g.ctl.error && !(plate && !float) && (
          <p className="dec-error" role="alert">
            {g.ctl.error}
          </p>
        )}
        {g.mine && g.ctl.recap && (
          // Where Skip stopped (flows F21 step 4); cleared by the next action or a rewind.
          <div className="recap" role="status">
            <p className="subtle">
              {g.ctl.friend ? 'While you were away:' : 'Stopped here. While you skipped:'}
            </p>
            <ul className="dec-list">
              {g.ctl.recap.map((t, i) => (
                <li key={i}>{t}</li>
              ))}
            </ul>
          </div>
        )}
        {tutorialSlot}
        {float?.lead}
        {!(float?.cards && content.pickList) && content.body}
        {float?.cards}
        {noteSlot}
      </div>
      {/* (The mat's plate may have all of them.) */}
      {!(plate && !content.foot.primary && !content.foot.secondary) && (
        <div
          className={`dec-foot ${content.foot.equal ? 'equal' : ''}`}
          style={float ? undefined : { height: fh }}
          onPointerEnter={onCommitIntent}
          onFocusCapture={onCommitIntent}
          // Buttons only: focus mode here lets NVDA pass single-key shortcuts (`.`, `E`, `S`) to the
          // page instead of reading them as browse-mode keys (M3 pass F2; DECISIONS 2026-11-05).
          role={content.foot.primary || content.foot.secondary ? 'application' : undefined}
          aria-roledescription={
            content.foot.primary || content.foot.secondary ? 'decision actions' : undefined
          }
          aria-label={
            content.foot.primary || content.foot.secondary ? 'Decision actions' : undefined
          }
        >
          {content.foot.secondary ? (
            <FootButton b={content.foot.secondary} primary={false} />
          ) : (
            <span className="grow" />
          )}
          {content.foot.primary && <FootButton b={content.foot.primary} primary />}
        </div>
      )}
    </section>
  );
}

/** The commit button with the blunder warning's label and description, when there is a warning. */
export function withCommit(
  b: FootBtn,
  label: string | undefined,
  describedBy: string | undefined,
): FootBtn {
  return {
    ...b,
    ...(label !== undefined ? { label } : {}),
    ...(describedBy !== undefined
      ? { describedBy: [b.describedBy, describedBy].filter(Boolean).join(' ') }
      : {}),
  };
}

export function FootButton({
  b,
  primary,
  testId,
}: {
  b: FootBtn;
  primary: boolean;
  testId?: string;
}) {
  const disabled = b.disabled ?? false;
  return (
    <button
      type="button"
      id={b.id}
      data-testid={testId}
      data-autofocus={b.autoFocus ? '' : undefined}
      className={`btn big ${(primary && b.tone !== 'quiet') || b.tone === 'primary' ? 'primary' : ''} ${b.tone === 'warn' ? 'warn' : ''}`}
      aria-disabled={disabled || undefined}
      aria-describedby={b.describedBy}
      title={b.title}
      aria-keyshortcuts={b.key && b.key.length === 1 ? b.key : undefined}
      onClick={() => {
        if (!disabled) b.onClick?.();
      }}
    >
      <span className="lbl2">
        {b.label}
        {b.more && <span className="sr-only">{b.more}</span>}{' '}
        {b.key && <kbd aria-hidden="true">{b.key}</kbd>}
      </span>
      {(b.sub || (disabled && b.reason)) && (
        <span className="sub" aria-hidden={b.subSilent && !disabled ? 'true' : undefined}>
          {/* A pause between the label and its sub-label: "Play anyway, still hits" (F13). */}
          {!(b.subSilent && !disabled) && <span className="sr-only">, </span>}
          <Arrows text={(disabled && b.reason ? b.reason : b.sub) ?? ''} />
        </span>
      )}
    </button>
  );
}

interface Content {
  title: string;
  body: ReactNode;
  foot: Foot;
  tall: boolean;
  /** The body is a list of the cards to choose from: a sheet that shows them has no use for it. */
  pickList?: boolean;
}

/**
 * A hotseat seat's own effect decision while its hand is veiled (review M3-35, M3-39) renders from
 * `veiledContent`, which takes only `VeiledProps` (the public view, the seat's name, callbacks), so
 * no veiled pixel can depend on the seat's private legal answers.
 */
function contentFor(g: G): Content {
  const k = g.view.decision?.kind;
  const own = new Set(['optional', 'choose', 'order']);
  if (!g.mine || g.view.result || g.ctl.revealed() || !k || !own.has(k)) return contentInner(g);
  const c = veiledContent(g.ctl.veiledProps());
  return {
    title: c.title,
    tall: true,
    body: c.body,
    foot: c.foot
      ? {
          equal: true,
          secondary: { label: 'Skip', onClick: c.foot.skip, id: 'skip-btn' },
          primary: { label: 'Use', onClick: c.foot.use, id: 'use-btn' },
        }
      : {},
  };
}

export function rewindButton(g: G): FootBtn {
  return {
    label: '⟲ Rewind',
    key: 'U',
    onClick: g.onRewind,
    disabled: g.ctl.session.actionCount === 0,
    id: 'rewind-btn',
  };
}

/** End turn in your Main phase: what it leaves unused, and what holds it. */
export function endTurnButton(g: G): FootBtn {
  const { legal, ctl } = g;
  const held = legal.endTurn ? undefined : ctl.config.tutorial?.endTurnHeld;
  return {
    // M9 WP4: a drill's board says "Submit turn" (learning-ui §7.1); the key and the action are End turn's.
    label: ctl.puzzle?.submitLabel ?? 'End turn',
    key: 'E',
    sub: `${legal.attacks.size} can attack · ${g.view.don[g.me].active} DON!! unused`,
    onClick: () => {
      if (legal.endTurn) g.act(legal.endTurn);
      else if (ctl.config.tutorial) ctl.config.tutorial.onStray?.(null);
    },
    id: 'endturn-btn',
    disabled: !!held,
    reason: held,
  };
}

export const cancelAim = (g: G): FootBtn => ({
  label: 'Cancel',
  key: 'Esc',
  onClick: () => g.setUi({ kind: 'idle' }),
  id: 'cancel-btn',
});
export const donDone = (g: G): FootBtn => ({
  label: 'Done',
  key: 'Esc',
  sub: `${g.view.don[g.me].active} DON!! left to give`,
  onClick: () => g.setUi({ kind: 'idle' }),
  id: 'don-done',
});
/** Step pace: the primary is "Next move" (board.md §5.3, M3-19). */
export const nextButton = ({ ctl }: G): FootBtn => ({
  label: 'Next move',
  key: '.',
  sub: ctl.stepWaiting ? 'the AI waits for you' : 'the AI is moving',
  onClick: () => ctl.nextMove(),
  disabled: !ctl.stepWaiting,
  id: 'next-btn',
  // Focus lands here, inside the footer's role="application", so NVDA passes
  // `.` through; on the heading browse mode takes it (M3 re-run F15).
  autoFocus: true,
});
export const skipButton = ({ ctl }: G): FootBtn => ({
  label: 'Skip to my decision',
  key: 'S',
  onClick: () => ctl.skip(),
  disabled: ctl.skipping,
  id: 'skip-btn',
});
export const pauseButton = ({ ctl }: G): FootBtn => ({
  label: ctl.paused ? 'Resume' : 'Pause',
  key: 'K',
  onClick: () => ctl.togglePause(),
  id: 'pause-btn',
});

function contentInner(g: G): Content {
  const { view, ctl, legal, names } = g;
  const tall = isTall(g);
  const kind = view.decision?.kind;
  const rewind = rewindButton(g);

  // Game over (flows F15).
  if (view.result) {
    const r = view.result;
    const title = ctl.ended ? 'No winner' : 'winner' in r ? winnerWords(names, r.winner) : 'Draw';
    return {
      title: 'Game over',
      tall: false,
      body: (
        <div>
          <p className="dec-big">
            {title} · Turn {view.turn.number}
          </p>
          <p>
            {'winner' in r
              ? resultReason(r.reason, r.winner, names)
              : (ctl.ended ?? 'Both players lost at the same time (CR 9-2-1).')}
          </p>
          {ctl.session.rewound && !ctl.friend && (
            <p className="subtle">Rewound: not counted in your win rate.</p>
          )}
          {ctl.puzzleState() === 'solved' && (
            <p className="good" data-testid="puzzle-result">
              ✓ Solved: you won on the turn it was cut from.
            </p>
          )}
          {g.onReview && (
            <p>
              <button type="button" className="btn small" id="review-btn" onClick={g.onReview}>
                {g.reviewLabel ?? 'Review this game'}
              </button>
            </p>
          )}
        </div>
      ),
      foot: {
        secondary: {
          label: ctl.friend ? 'Leave' : 'New game',
          onClick: g.onNewGame,
          id: 'newgame-btn',
        },
        primary: { label: 'Rematch', key: 'Enter', onClick: g.onRematch, id: 'rematch-btn' },
      },
    };
  }

  // The new hand after a redraw: shown until Play starts the game (owner, 2026-12-14).
  if (g.openingSpread) {
    return {
      title: ctl.newHand ? 'Your new hand' : 'Your opening hand',
      tall: false,
      body: (
        <p className="dec-lead">
          {ctl.newHand
            ? 'Your new hand is shown on the board. Press Play under the cards to start.'
            : 'Your opening hand is shown on the board. Keep it or redraw, under the cards.'}
        </p>
      ),
      foot: {},
    };
  }
  if (ctl.newHand) {
    const hand = view.zones[g.me].hand;
    return {
      title: 'Your new hand',
      tall: false,
      body: (
        <div>
          <p className="dec-lead">These are the five cards you start with.</p>
          <ol className="dec-list hand-list" aria-label="New hand">
            {hand.map((c) => (
              <li key={c.handle}>
                {g.nameOf(c.handle)}
                {c.cost !== null && `, cost ${c.cost}`}
                {(c.counter ?? (c.card ? g.cards.get(c.card)?.counter : null))
                  ? `, Counter +${c.counter ?? g.cards.get(c.card!)!.counter}`
                  : ''}
              </li>
            ))}
          </ol>
          <p className="subtle">Press a card to read it. The game starts when you press Play.</p>
        </div>
      ),
      foot: {
        primary: {
          label: 'Play',
          key: 'Enter',
          onClick: () => ctl.playNewHand(),
          id: 'play-hand-btn',
          tone: 'primary',
          autoFocus: true,
        },
      },
    };
  }

  // Waiting on the other side.
  if (!g.mine) return waitingContent(g, tall, rewind);

  switch (kind) {
    case 'chooseFirst':
      return {
        title: 'Who goes first',
        tall: false,
        body: (
          <div>
            <p className="dec-lead">
              {names.hotseat
                ? `${names.player[g.me]} won the roll: first or second?`
                : 'You won the roll: first or second?'}
            </p>
            <ul className="dec-list">
              <li>
                <b>First:</b> you attack first, but draw no card and get 1 DON!! on turn 1.
              </li>
              <li>
                <b>Second:</b> one card and one DON!! ahead on each of your turns.
              </li>
            </ul>
          </div>
        ),
        foot: {
          equal: true,
          secondary: { label: 'Go second', key: '2', onClick: () => pickFirst(g, false) },
          primary: {
            label: 'Go first',
            key: '1',
            onClick: () => pickFirst(g, true),
            id: 'first-btn',
            autoFocus: true,
          },
        },
      };
    case 'mulligan': {
      return {
        title: 'Your opening hand',
        tall: false,
        body: (
          <div>
            <p className="dec-lead">Keep this hand, or redraw all five?</p>
            <ol className="dec-list hand-list" aria-label="Opening hand">
              {view.zones[g.me].hand.map((c) => (
                <li key={c.handle}>
                  {g.nameOf(c.handle)}
                  {c.cost !== null && `, cost ${c.cost}`}
                  {(c.counter ?? (c.card ? g.cards.get(c.card)?.counter : null))
                    ? `, Counter +${c.counter ?? g.cards.get(c.card!)!.counter}`
                    : ''}
                </li>
              ))}
            </ol>
            <p className="subtle">
              Redrawing shuffles these back. Life is placed after both players decide.
            </p>
          </div>
        ),
        foot: {
          equal: true,
          secondary: {
            label: 'Keep',
            key: 'K',
            onClick: () => mull(g, false),
            id: 'keep-btn',
            tone: 'primary',
            autoFocus: true,
          },
          primary: {
            label: 'Redraw',
            key: 'R',
            sub: 'all five, once',
            onClick: () => mull(g, true),
            tone: 'quiet',
            id: 'redraw-btn',
          },
        },
      };
    }
    case 'main':
      return mainContent(g, rewind);
    case 'block':
    case 'counter':
      return defenceContent(g);
    case 'trigger':
      return triggerContent(g);
    case 'choose':
      return chooseContent(g);
    case 'optional': {
      const yes = legal.optional.find((a) => a.type === 'optional' && a.accept);
      const no = legal.optional.find((a) => a.type === 'optional' && !a.accept);
      return {
        title: 'Optional effect',
        tall,
        // L-SR21: focus lands on a button and nothing else is read, so both buttons carry the
        // prompt and its cost as their description (the confirm's pattern, round 2).
        body: (
          <>
            <p className="dec-lead" id="optional-prompt">
              {view.decision?.prompt}
            </p>
            <p className="sr-only" id="optional-choice">
              Use it, or skip.
            </p>
          </>
        ),
        foot: {
          equal: true,
          secondary: {
            label: view.decision?.purpose === 'replacement' ? 'Let it happen' : 'Skip',
            onClick: () => no && g.act(no),
            id: 'skip-btn',
            autoFocus: !yes,
            describedBy: 'optional-prompt',
          },
          primary: {
            label: view.decision?.purpose === 'replacement' ? 'Use instead' : 'Use',
            key: 'Enter',
            onClick: () => yes && g.act(yes),
            id: 'use-btn',
            disabled: !yes,
            reason: "can't pay the cost",
            // flows F8d: focus starts on Use.
            autoFocus: !!yes,
            describedBy: 'optional-prompt optional-choice',
          },
        },
      };
    }
    case 'order': {
      // Pending effects (ids "<handle>#<ability>") or cards to place (plain handles), flows F8b/F8c.
      const cardsToPlace = legal.order.every((a) => a.type === 'order' && !a.first.includes('#'));
      const slotOf = new Map(
        g.view.zones[g.me].characters.map((c, i) => [
          c.handle,
          g.ctl.session.characterSlots(g.me)[i] ?? i,
        ]),
      );
      // Two sources with one name (two Kaido) are told apart by where they stand (M3 pass F10).
      const where = (first: string): string => {
        const h = first.split('#')[0]!;
        const c = g.cardOf(h);
        if (c?.zone === 'leader') return 'your Leader';
        if (c?.zone === 'characters' && slotOf.has(h))
          return `Character slot ${slotOf.get(h)! + 1}`;
        return '';
      };
      const labelOf = (first: string) => {
        const base = view.decision?.options?.find((o) => o.id === first)?.label ?? g.nameOf(first);
        const w = cardsToPlace ? '' : where(first);
        return w ? `${base} (${w})` : base;
      };
      const keep = () =>
        g.ctl.actSequence(legal.order.slice(0, -1).map((a) => ({ ...a }) as Action));
      return {
        pickList: cardsToPlace,
        title: cardsToPlace ? 'Order the cards' : 'Choose what resolves first',
        tall,
        body: (
          <div>
            <p className="dec-lead">{view.decision?.prompt}</p>
            <p className="subtle">
              {cardsToPlace
                ? 'Pick the next card, or keep the order shown.'
                : 'Your effects triggered together (CR 8-6-1). Pick the one to resolve first.'}
            </p>
            {/* The group wraps the list: a `role="group"` on the <ul> itself left its <li>s outside any list (axe listitem; M10 WP4). */}
            <div role="group" aria-label="Order">
              <ul className="opts col">
                {legal.order.map((a, i) => (
                  <li key={a.type === 'order' ? a.first : i}>
                    <button
                      type="button"
                      className="opt"
                      id={`order-${i}`}
                      data-autofocus={i === 0 ? '' : undefined}
                      onClick={() => g.act(a)}
                    >
                      {cardsToPlace ? 'Next: ' : 'First: '}
                      {a.type === 'order' ? labelOf(a.first) : ''}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ),
        foot: cardsToPlace
          ? {
              primary: {
                label: 'Keep this order',
                key: 'Enter',
                sub: legal.order
                  .map((a) => (a.type === 'order' ? labelOf(a.first) : ''))
                  .join(' → '),
                onClick: keep,
                id: 'order-keep',
              },
            }
          : {},
      };
    }
    default:
      return { title: view.decision?.prompt ?? '', tall, body: null, foot: {} };
  }
}

function pickFirst(g: G, first: boolean) {
  const a = g.legal.chooseFirst.find((x) => x.type === 'chooseFirst' && x.goFirst === first);
  if (a) g.act(a);
}
function mull(g: G, redraw: boolean) {
  const a = g.legal.mulligan.find((x) => x.type === 'mulligan' && x.redraw === redraw);
  if (a) g.act(a);
}

// ---------------------------------------------------------------------------------------------
// Waiting: the opponent's turn and the AI's decisions (board.md §5.3, flows F21)
// ---------------------------------------------------------------------------------------------

/** The AI's beat before a decision on your turn, in words; null when it is not in one. */
export function consideringWords({ ctl, view, names }: G): string | null {
  const c = ctl.considering;
  if (!c || !view.decision) return null;
  return `${names.player[view.decision.player]} is considering${c === 'block' ? ' a block' : c === 'counter' ? ' Counters' : c === 'trigger' ? ' its Life card' : ''}…`;
}

function waitingContent(g: G, tall: boolean, rewind: NonNullable<Foot['secondary']>): Content {
  const { ctl, view, names } = g;
  const d = view.decision;
  const who = d ? names.player[d.player] : '';
  const aiTurn = view.turn.activePlayer !== g.me;
  const status =
    consideringWords(g) ??
    (ctl.thinking ? `${who} is thinking…` : d ? waitingWords(d.kind, who) : '');
  const battle = view.battle ? <BattleNumbers g={g} sim={null} perspective="watch" /> : null;
  return {
    title: ctl.curtainFor
      ? `Handoff to ${names.player[ctl.curtainFor]}`
      : view.battle
        ? battleTitle(g)
        : aiTurn
          ? `${names.hotseat ? names.player[view.turn.activePlayer] : opponent(names)}’s turn`
          : 'Your turn',
    tall,
    body: (
      <div>
        {battle}
        <p className="dec-status" aria-live="off">
          {ctl.thinking || ctl.considering ? <span className="bar" aria-hidden="true" /> : null}
          {status}
        </p>
        {/* Not while the AI is thinking: the status line above says so, and "Last: X is thinking…" echoed it (review M5b-13). */}
        {ctl.activity && !view.battle && !ctl.thinking && (
          <p className="subtle">Last: {ctl.activity}</p>
        )}
        {/* (On the mat, the menu has it.) */}
        {aiTurn && !names.hotseat && !ctl.friend && !(g.L.mat && view.battle) && (
          <SpeedPicker g={g} />
        )}
      </div>
    ),
    foot:
      aiTurn && !names.hotseat && !ctl.friend
        ? {
            ...(ctl.speed === 'step'
              ? { secondary: skipButton(g), primary: nextButton(g) }
              : {
                  secondary: pauseButton(g),
                  primary: { ...skipButton(g), sub: 'stops when you have a choice' },
                }),
          }
        : { secondary: rewind },
  };
}

export function SpeedPicker({ g: { ctl } }: { g: G }) {
  return (
    <div className="speed" role="radiogroup" aria-label="AI speed">
      {SPEEDS.map((s) => (
        <button
          key={String(s)}
          type="button"
          role="radio"
          aria-checked={ctl.speed === s}
          className="seg"
          onClick={() => ctl.setSpeed(s)}
        >
          {speedLabel(s)}
        </button>
      ))}
    </div>
  );
}

function waitingWords(kind: string, who: string): string {
  // "You are", not "You is" (M3 NVDA r4 F22).
  const is = who === 'You' ? 'are' : 'is';
  switch (kind) {
    case 'main':
      return `${who} ${is} in the Main Phase.`;
    case 'block':
      return `${who} ${is} choosing whether to block.`;
    case 'counter':
      return `${who} ${is} choosing Counters.`;
    case 'trigger':
      return `${who} ${is} taking damage.`;
    case 'mulligan':
      return `${who} ${is} deciding whether to redraw.`;
    case 'chooseFirst':
      return `${who} ${is} choosing who goes first.`;
    default:
      return `${who} ${is} deciding.`;
  }
}

function battleTitle(g: G): string {
  const b = g.view.battle!;
  const a = g.nameOf(b.attacker);
  const t = g.cardOf(b.target);
  const tname =
    t?.zone === 'leader' ? `${t.owner === g.me ? 'your' : 'their'} Leader` : g.nameOf(b.target);
  return `${a} attacks ${tname}`;
}

// ---------------------------------------------------------------------------------------------
// Main phase (flows F4, board.md §4.2)
// ---------------------------------------------------------------------------------------------

function mainContent(g: G, rewind: NonNullable<Foot['secondary']>): Content {
  const { view, legal, ui } = g;
  const me = g.me;
  const canAttack = [...legal.attacks.keys()];
  const playable = [...legal.play.keys()];
  const active = view.don[me].active;

  if (ui.kind === 'confirm') return confirmContent(g, ui.attacker, ui.target);

  if (ui.kind === 'target') {
    const targets = legal.attacks.get(ui.attacker) ?? [];
    return {
      title: `Attack with ${g.nameOf(ui.attacker)}`,
      tall: false,
      body: (
        <div>
          <p className="dec-lead">
            Choose a target. Only your opponent’s Leader and rested Characters can be attacked.
          </p>
          <div className="opts col">
            {targets.map((a, i) => (
              <button
                key={a.type === 'attack' ? a.target : i}
                type="button"
                className="opt"
                data-first={i === 0 ? '' : undefined}
                onClick={() =>
                  a.type === 'attack' &&
                  g.setUi({ kind: 'confirm', attacker: ui.attacker, target: a.target })
                }
              >
                ⌖ {a.type === 'attack' ? targetWords(g, a.target) : ''}
              </button>
            ))}
          </div>
        </div>
      ),
      foot: {
        secondary: cancelAim(g),
      },
    };
  }

  if (ui.kind === 'don' || ui.kind === 'count') {
    const recipients = [...legal.give.keys()];
    return {
      title: `Giving DON!! · ${active} active`,
      tall: false,
      body: (
        <div>
          <p className="dec-lead">
            Click a lit card (◆) to give it 1 DON!!. Each gives <b>+1000 on your turn only</b>.
          </p>
          <table className="tbl">
            <tbody>
              {recipients.map((h) => {
                const c = g.cardOf(h);
                return (
                  <tr key={h}>
                    <td>
                      <button type="button" className="linkbtn" onClick={() => giveOne(g, h)}>
                        {c?.zone === 'leader' ? 'Your Leader' : g.nameOf(h)}
                      </button>
                    </td>
                    <td className="num r">
                      <Arrows text={`${num(c?.power)} → ${num((c?.power ?? 0) + 1000)}`} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ),
      foot: {
        secondary: rewind,
        primary: donDone(g),
      },
    };
  }

  if (ui.kind === 'selected') {
    const c = g.cardOf(ui.handle);
    const play = legal.play.get(ui.handle);
    const attacks = legal.attacks.get(ui.handle);
    const give = legal.give.get(ui.handle);
    const why =
      c?.zone === 'hand' && !play
        ? g.ctl.session.whyNot(me, { type: 'playCard', card: ui.handle })
        : null;
    return {
      title: `${g.nameOf(ui.handle)} selected`,
      tall: false,
      body: (
        <div>
          <p className="subtle">
            {c?.card?.category}
            {c?.card?.cost !== null && c?.card?.cost !== undefined ? ` · cost ${c.card.cost}` : ''}
            {c?.power !== null && c?.power !== undefined ? ` · ${num(c.power)}` : ''}
          </p>
          <div className="opts col">
            {play && (
              <button
                type="button"
                className="opt"
                data-first=""
                onClick={() => confirmWaste(g, ui.handle, play, () => g.act(play))}
              >
                <span>
                  ▶ Play · rest {c?.playCost ?? c?.card?.cost ?? 0} DON!! <kbd>P</kbd>
                </span>
                {unpayable(g, ui.handle, play) && (
                  <span className="sub warnline" data-testid="unpayable">
                    <span aria-hidden="true">⚠</span> {UNPAYABLE_NOTE}
                  </span>
                )}
              </button>
            )}
            {attacks && (
              <button
                type="button"
                className="opt"
                onClick={() => g.setUi({ kind: 'target', attacker: ui.handle })}
              >
                ⚔ Attack… <kbd>A</kbd>
              </button>
            )}
            {give && (
              <button
                type="button"
                className="opt"
                onClick={() => g.setUi({ kind: 'count', target: ui.handle, n: 1 })}
              >
                ◆ Give DON!!… <kbd>+</kbd>
              </button>
            )}
            <button type="button" className="opt" onClick={() => g.openInspector(ui.handle)}>
              Inspect <kbd>I</kbd>
            </button>
          </div>
          {why && (
            <p className="why">
              {why.text}
              {why.rule ? ` (${why.rule})` : ''}
            </p>
          )}
        </div>
      ),
      foot: {
        secondary: { label: 'Cancel', key: 'Esc', onClick: () => g.setUi({ kind: 'idle' }) },
      },
    };
  }

  // Not in the tutorial: there a card may be unable to attack only because the step narrows the moves.
  const sick = g.ctl.config.tutorial
    ? []
    : view.zones[me].characters.filter(
        (c) => !c.rested && !legal.attacks.has(c.handle) && view.turn.number > 2,
      );
  return {
    title: 'Your Main phase',
    tall: false,
    body: (
      <div>
        <p className="dec-lead">Play a card, give DON!!, attack, or end your turn.</p>
        <ul className="dec-list">
          <li>
            <b>{canAttack.length} can attack</b>
            {canAttack.length
              ? `: ${canAttack.map((h) => (g.cardOf(h)?.zone === 'leader' ? 'your Leader' : g.nameOf(h))).join(', ')}`
              : ''}{' '}
            <span className="subtle">(⚔)</span>
          </li>
          <li>
            <b>{playable.length} cards playable</b> from hand <span className="subtle">(▶)</span>
          </li>
          <li>
            <b>{active} DON!! active</b>
            {legal.give.size ? ' · click your cost area to give' : ''}
          </li>
        </ul>
        {view.turn.number <= 2 && (
          <p className="subtle">No battles on your first turn (CR 6-5-6-1).</p>
        )}
        {sick.length > 0 && (
          <p className="subtle">
            {sick.map((c) => g.nameOf(c.handle)).join(', ')}: played this turn, no attack until next
            turn.
          </p>
        )}
      </div>
    ),
    foot: { secondary: rewind, primary: endTurnButton(g) },
  };
}

export function giveOne(g: G, target: string) {
  const a = g.legal.give.get(target);
  if (!a) return;
  g.act(a, donIntent(target));
}

/** Consecutive gives to the same card share one intentId (board.md §4.2: one log line, one rewind). */
let lastDon: { target: string; id: string; at: number } | null = null;
export function donIntent(target: string): string {
  const now = Date.now();
  if (!lastDon || lastDon.target !== target || now - lastDon.at > 15000)
    lastDon = { target, id: newIntentId(), at: now };
  lastDon.at = now;
  return lastDon.id;
}
/** Some DON!! were given since giving began: what ends it is Done, not Cancel. */
export const donGiven = (): boolean => lastDon !== null;
export function resetDonIntent() {
  lastDon = null;
}

function targetWords(g: G, handle: string): string {
  const c = g.cardOf(handle);
  if (!c) return '';
  if (c.zone === 'leader') return `${c.owner === g.me ? 'Your' : 'Their'} Leader · ${num(c.power)}`;
  return `${g.nameOf(handle)} (rested) · ${num(c.power)}`;
}

// ---------------------------------------------------------------------------------------------
// Battle panel (board.md §3.10)
// ---------------------------------------------------------------------------------------------

export function BattleNumbers({
  g,
  sim,
  perspective,
  attacker,
  target,
  breakdownDef,
}: {
  g: G;
  sim: Simulation | null;
  perspective: 'attack' | 'defend' | 'watch';
  attacker?: string;
  target?: string;
  breakdownDef?: string;
}) {
  const b = g.view.battle;
  const atk = attacker ?? b?.attacker ?? '';
  const tgt = target ?? sim?.view.battle?.target ?? b?.target ?? '';
  const a = g.cardOf(atk);
  const t = sim ? simCard(sim, tgt) : g.cardOf(tgt);
  const ap = sim?.damage?.attackerPower ?? a?.power ?? 0;
  const tp = sim?.damage?.targetPower ?? t?.power ?? 0;
  const aBase = a?.card?.power ?? 0;
  const aDon = (a ? findCard(g, atk)?.don : 0) ?? 0;
  const label = (h: string, c: ReturnType<G['cardOf']> | null) =>
    c?.zone === 'leader' ? `${c.owner === g.me ? 'Your' : 'Their'} Leader` : g.nameOf(h);
  return (
    <div className="battle" data-perspective={perspective}>
      <div className="bn">
        <span className="bn-role">Attacker</span>
        <span className="bn-name">
          {g.nameOf(atk)}
          {a?.zone === 'leader' && (
            <span className="subtle"> ({a.owner === g.me ? 'your' : 'their'} Leader)</span>
          )}
          <span className="bn-bd">
            {breakdown(aBase, aDon, ap, g.view.turn.activePlayer === a?.owner)}
          </span>
        </span>
        <span className="bn-num num" data-testid="attacker-power">
          {num(ap)}
        </span>
      </div>
      <div className="bn">
        <span className="bn-role">Defender</span>
        <span className="bn-name">
          {label(tgt, t)}
          <span className="bn-bd">
            {breakdownDef ??
              (() => {
                // The printed card, even when the simulation's card has no data (M4a-09).
                const base = (t?.card ?? g.cardOf(tgt)?.card)?.power;
                if (base === undefined || base === null || base === tp) return 'no change';
                return `${num(base)} ${tp > base ? '+' : MINUS} ${num(Math.abs(tp - base))}`;
              })()}
          </span>
        </span>
        <span className="bn-num num" data-testid="defender-power">
          {num(tp)}
        </span>
      </div>
    </div>
  );
}

function breakdown(base: number, don: number, now: number, ownersTurn: boolean): string {
  const parts = [num(base)];
  if (don && ownersTurn) parts.push(`${don * 1000} DON!!`);
  const rest = now - base - (ownersTurn ? don * 1000 : 0);
  if (rest) parts.push(`${rest > 0 ? '' : MINUS}${Math.abs(rest)} effects`);
  return parts.length > 1 ? parts.join(' + ').replace('+ −', '− ') : 'base';
}
const MINUS = '−';

export function findCard(g: G, handle: string) {
  for (const p of ['p1', 'p2'] as PlayerId[])
    for (const z of Object.values(g.view.zones[p])) {
      const c = z.find((x) => x.handle === handle);
      if (c) return c;
    }
  return null;
}

function simCard(
  sim: Simulation,
  handle: string,
): {
  card: undefined;
  counter: number | null;
  playCost: number | null;
  power: number | null;
  owner: PlayerId;
  zone: string;
} | null {
  for (const p of ['p1', 'p2'] as PlayerId[])
    for (const [zone, cards] of Object.entries(sim.view.zones[p])) {
      const c = cards.find((x) => x.handle === handle);
      if (c)
        return {
          card: undefined,
          counter: c.counter ?? null,
          playCost: c.playCost ?? c.cost,
          power: c.power,
          owner: p,
          zone,
        };
    }
  return null;
}

/**
 * What a screen reader says on "Confirm attack" (its accessible description, L-SR1 round 2): the
 * battle maths, the gap, what they need to survive, and the keys. Focus lands on that button when
 * the attack confirm opens and when `M` is pressed during it, so Enter is a native press.
 */
export function confirmSentence(
  ap: number,
  tp: number,
  attacker: string,
  target: string,
  undecided: boolean,
  result: string,
  extra?: { need: number; hand: number },
): string {
  const maths = `${attacker} ${num(ap)} against ${target} ${num(tp)}`;
  const keys = 'Enter to attack, Escape to go back.';
  const gap =
    ap === tp
      ? 'Level: ties go to the attacker.'
      : ap > tp
        ? `Gap: ahead by ${num(ap - tp)}.`
        : `Gap: behind by ${num(tp - ap)}.`;
  const need = !extra
    ? ''
    : extra.need > 0
      ? ` They need plus ${num(extra.need)} to survive, ${extra.hand} ${extra.hand === 1 ? 'card' : 'cards'} in hand.`
      : ' They cannot stop it with Counters alone.';
  // NVDA says the brackets of "[When Attacking]" as a stray pause before the full stop (L-SR23).
  if (undecided) return `${maths}. ${result.replace(/[[\]]/g, '')}. ${gap}${need} ${keys}`;
  return `${maths}: ${ap >= tp ? 'hits unless they counter' : 'fails unless you gain power'}. ${gap}${need} ${keys}`;
}

/** A friend game cannot always work a battle out: the server knows cards that this device does not. */
const UNKNOWN = 'The result can’t be worked out here';

function confirmContent(g: G, attacker: string, target: string): Content {
  const action = (g.legal.attacks.get(attacker) ?? []).find(
    (a) => a.type === 'attack' && a.target === target,
  );
  const preview = action ? g.ctl.session.preview(g.me, action) : null;
  const a = g.cardOf(attacker);
  const t = g.cardOf(target);
  const ap = a?.power ?? 0;
  const tp = t?.power ?? 0;
  const opp = other(g.me);
  const lifeNow = g.view.zones[opp].life.length;
  const lifeAfter = preview?.life[opp] ?? lifeNow;
  const ko = preview?.ko.includes(target) ?? false;
  const wins = preview?.gameOver ?? false;
  const ok = wins || ko || lifeAfter < lifeNow;
  // The preview stops at an attack effect the attacker owes first ([When Attacking]); its Life
  // and K.O. figures then say nothing about the battle (M3 pass F4).
  // A friend game's preview may not know, and then says nothing (friends/mirror.ts).
  const unknown = g.ctl.friend && (!preview || !!preview.battleUndecided);
  const undecided = unknown || (preview?.battleUndecided ?? false);
  const result = unknown
    ? UNKNOWN
    : undecided
      ? 'Result depends on [When Attacking]'
      : wins
        ? '✓ Wins the game if it is not stopped'
        : ko
          ? `✓ K.O.s ${g.nameOf(target)}`
          : lifeAfter < lifeNow
            ? `✓ Hit lands · their Life ${lifeNow} → ${lifeAfter}`
            : '✕ Attack fails';
  const need = ap >= tp ? ap - tp + 1000 : 0;
  const hand = g.view.zones[opp].hand.length;
  // The coach's additions (learning-ui §2.7) are for games against the AI, and only where the
  // tall body has room: a short window keeps one line, so a tall body never scrolls (board.md §3.9).
  const coachOn = !g.ctl.hotseat && !g.ctl.friend;
  const short = compact(g);
  return {
    title: `Attack · ${g.nameOf(attacker)} → ${t?.zone === 'leader' ? 'their Leader' : g.nameOf(target)}`,
    tall: true,
    body: (
      <div>
        <BattleNumbers g={g} sim={null} perspective="attack" attacker={attacker} target={target} />
        <p className="sr-only" id="confirm-spoken">
          {confirmSentence(
            ap,
            tp,
            g.nameOf(attacker),
            t?.zone === 'leader' ? 'their Leader' : g.nameOf(target),
            undecided,
            result,
            unknown ? undefined : { need: ap >= tp ? need : 0, hand },
          )}
        </p>
        <p className={`result ${undecided ? '' : ok ? 'good' : 'bad'}`} data-testid="battle-result">
          <span>
            <Arrows text={result} />
            {ap === tp && <span className="subtle"> · ties go to the attacker</span>}
          </span>
        </p>
        {need > 0 && !unknown && (
          <p>
            They need <b>+{num(need)}</b> to survive · {hand} cards in hand
          </p>
        )}
        {t?.zone === 'leader' && coachOn && (
          <WhatTheyCouldHave they={theyCouldHave(g.view, opp, g.cards)} compact={short} />
        )}
        {coachOn && ap === tp && <RuleNote kind="ties" compact={short} />}
        {coachOn && (findCard(g, attacker)?.don ?? 0) > 0 && (
          <RuleNote kind="don" compact={short} />
        )}
        {findCard(g, attacker)?.keywords.includes('Double Attack') && (
          <p>Double Attack: 2 damage.</p>
        )}
        {findCard(g, attacker)?.keywords.includes('Banish') && (
          <p>Banish: Life card is trashed, no Trigger.</p>
        )}
        {!g.L.mat && (
          <p className="subtle">Enter attacks (focus is on Confirm attack). Esc goes back.</p>
        )}
      </div>
    ),
    foot: {
      secondary: {
        label: 'Cancel',
        key: 'Esc',
        onClick: () => g.setUi({ kind: 'target', attacker }),
      },
      primary: {
        label: 'Confirm attack',
        key: 'Enter',
        sub: `${num(ap)} vs ${num(tp)}`,
        onClick: () => action && g.act(action),
        id: 'confirm-attack',
        describedBy: 'confirm-spoken',
        // L-SR23: the description has the maths; the name was "Confirm attack , 5000 vs 5000".
        subSilent: true,
      },
    },
  };
}

// ---------------------------------------------------------------------------------------------
// Defence planner (flows F6, accessibility §3.10): staged, chained previews, one commit
// ---------------------------------------------------------------------------------------------

export function stagedActions(g: G, s: Staging): Action[] {
  const me = g.me;
  const out: Action[] = [];
  if (g.view.decision?.kind === 'block')
    out.push({ type: 'block', blocker: s.blocker, player: me });
  for (const c of resolvedCounters(g, s))
    out.push({ type: 'counter', card: c.card, target: c.target, player: me });
  return out;
}

/**
 * Staged Counters aim at whoever is defending when they are sent: the Blocker if one is staged,
 * else the attack's target (flows F6.5: stage first, then pick a Blocker; review M3-05).
 */
function resolvedCounters(g: G, s: Staging): { card: string; target: string }[] {
  const target = defendingTarget(g, s);
  const opts = counterOptions(g, s);
  return s.counters.map((c) => {
    const a = opts.get(c.card)?.find((x) => x.type === 'counter' && x.target === target);
    return { card: c.card, target: a?.type === 'counter' ? a.target : target };
  });
}

/** The counter options once the block is settled (from the scratch view when still in the Block step). */
export function counterOptions(g: G, s: Staging): Map<string, Action[]> {
  if (g.view.decision?.kind === 'counter') return g.legal.counters;
  if (!g.ctl.revealed()) return new Map();
  const sim = g.ctl.session.simulate(g.me, [{ type: 'block', blocker: s.blocker, player: g.me }]);
  const m = new Map<string, Action[]>();
  for (const a of sim.view.actions) {
    if (a.type !== 'counter') continue;
    const l = m.get(a.card) ?? [];
    l.push(a);
    m.set(a.card, l);
  }
  return m;
}

export function defendingTarget(g: G, s: Staging): string {
  return s.blocker ?? g.view.battle?.target ?? '';
}

/** The defence numbers the panel shows, also spoken (flows F6.1, F6.3; review M3-08). */
export function defenceNumbers(g: G, s: Staging) {
  const me = g.me;
  // While the hand is veiled, staged Counters stay private: the numbers ignore them (M3-03).
  const shown = g.ctl.revealed() ? s : { ...s, counters: [] };
  const sim = cachedSim(g, shown);
  const target = defendingTarget(g, s);
  const t = g.cardOf(target);
  const total = shown.counters.reduce((n, c) => n + (g.cardOf(c.card)?.counter ?? 0), 0);
  // A friend game may not know how it ends. The powers on the board are known all the same.
  const known = !!sim.damage || !g.ctl.friend;
  const attacker = known ? null : g.cardOf(g.view.battle?.attacker ?? '');
  const ap = sim.damage?.attackerPower ?? attacker?.power ?? 0;
  const tp = sim.damage?.targetPower ?? (known ? 0 : (t?.power ?? 0) + total);
  const hits = sim.damage?.attackerWins ?? true;
  return {
    sim,
    known,
    ap,
    tp,
    hits,
    target,
    leader: t?.zone === 'leader',
    total,
    need: hits ? ap - tp + 1000 : 0,
    life: g.view.zones[me].life.length,
  };
}

/** "Your Leader 6000 against 7000: still hits. Need 1000 more." */
export function defenceSentence(g: G, s: Staging): string {
  const n = defenceNumbers(g, s);
  const who = n.leader ? 'Your Leader' : g.nameOf(n.target);
  if (!n.known) return `${who} ${n.tp} against ${n.ap}. ${UNKNOWN}.`;
  const verdict = !n.hits
    ? 'the attack fails'
    : n.ap === n.tp
      ? 'tied: the attacker wins ties'
      : 'still hits';
  return `${who} ${n.tp} against ${n.ap}: ${verdict}.${n.hits ? ` Need ${n.need} more.` : ''}`;
}

function defenceContent(g: G): Content {
  const { view, staging: s } = g;
  const me = g.me;
  const b = view.battle!;
  const inBlock = view.decision?.kind === 'block';
  const hidden = !g.ctl.revealed();
  const n = defenceNumbers(g, s);
  const { sim, known, ap, tp, hits, total, need } = n;
  const none = g.ctl.session.simulate(
    me,
    inBlock ? [{ type: 'block', blocker: null, player: me }] : [],
  );
  const targetH = n.target;
  const leaderTarget = n.leader;
  const lifeNow = n.life;
  const takeSub = !known
    ? ''
    : g.cardOf(b.target)?.zone === 'leader'
      ? `Life ${lifeNow} → ${none.lifeAfter[me]}${none.gameOver ? ' · you lose' : ''}`
      : `${g.nameOf(b.target)} K.O.’d`;
  const staged = s.counters.length > 0;
  const options = counterOptions(g, s);
  const take = () => commitDefence(g, { blocker: null, counters: [] });
  const commit = () => commitDefence(g, s);
  const blockOnly = () => commitDefence(g, { blocker: s.blocker, counters: [] });
  const blockers = [...g.legal.blocks.keys()];
  // The title names whoever defends now: the Blocker once one is chosen (M3-34).
  const targetWord = leaderTarget ? 'your Leader' : g.nameOf(targetH);
  const result = !known
    ? UNKNOWN
    : hits
      ? leaderTarget
        ? `✕ Hit lands · your Life ${lifeNow} → ${sim.lifeAfter[me]}${sim.gameOver ? ' · you lose' : ''}`
        : `✕ K.O. · ${g.nameOf(targetH)}`
      : '✓ Attack fails';

  let foot: Foot;
  const takeBtn = { label: takeLabel(g, known), sub: takeSub, onClick: take, id: 'take-hit' };
  if (!known) {
    foot =
      staged || s.blocker
        ? {
            secondary: takeBtn,
            primary: {
              label: s.blocker ? `Block with ${g.nameOf(s.blocker)}` : `Counter +${num(total)}`,
              onClick: commit,
              id: 'commit-defence',
            },
          }
        : { primary: takeBtn };
  } else if (hidden && staged) {
    // Veiled: no numbers for the staged cards, and nothing Enter can send blind.
    foot = {
      secondary: { ...takeBtn },
      primary: {
        label: s.blocker ? `Block with ${g.nameOf(s.blocker)}` : 'Commit defense',
        sub: `${s.counters.length} staged · hidden`,
        onClick: commit,
        id: 'commit-hidden',
      },
    };
  } else if (s.blocker) {
    const name = g.nameOf(s.blocker);
    // With a Blocker, staged Counters count only if they save it; wasted ones never go on Enter.
    foot =
      staged && hits
        ? {
            secondary: {
              label: 'Play anyway',
              sub: `${name} still K.O.’d`,
              tone: 'warn',
              onClick: commit,
              id: 'play-anyway',
            },
            primary: {
              label: `Block with ${name}`,
              key: 'Enter',
              sub: `${name} K.O.’d · Life stays ${lifeNow} · Counters kept`,
              onClick: blockOnly,
              id: 'commit-defence',
            },
          }
        : {
            secondary: { ...takeBtn, sub: `${takeSub} · no block` },
            primary: {
              label: `Block with ${name}${staged ? ` · +${num(total)}` : ''}`,
              key: 'Enter',
              sub: hits ? `${name} K.O.’d · Life stays ${lifeNow}` : `${name} survives`,
              onClick: commit,
              id: 'commit-defence',
            },
          };
  } else if (!staged) {
    foot = {
      secondary: {
        label: 'Counter',
        disabled: true,
        reason: hidden
          ? 'reveal your hand first'
          : g.L.mat && options.size === 0
            ? 'no Counter cards'
            : 'Stage a lit hand card',
        onClick: commit,
      },
      // After an Event [Counter] the attack may already fail: say so (M4a-09).
      primary: hits
        ? takeBtn
        : { ...takeBtn, label: 'Done · the attack fails', sub: 'no more Counters' },
    };
  } else if (hits) {
    foot = {
      secondary: {
        label: 'Play anyway',
        sub: 'still hits',
        tone: 'warn',
        onClick: commit,
        id: 'play-anyway',
      },
      primary: { ...takeBtn, sub: `${takeSub} · staging discarded` },
    };
  } else {
    foot = {
      secondary: { ...takeBtn },
      primary: {
        label: `Counter +${num(total)}`,
        key: 'Enter',
        sub: `survive · ${num(tp)} vs ${num(ap)}${tp - ap >= 2000 ? ` · ${num(tp - ap - 1000)} more than needed` : ''}`,
        onClick: commit,
        id: 'commit-defence',
      },
    };
  }
  const hand = view.zones[me].hand;
  const counterCards = hand.filter((c) => options.has(c.handle));
  // Event [Counter]s in hand, with their cost and effect (flows F6.2 lane 3, M4a-09). They are
  // activated one at a time in the Counter Step, after the block decision.
  const eventCounters = hand.flatMap((c) => {
    const ab = c.card ? eventCounterAbility(c.card) : undefined;
    if (!ab || !c.card) return [];
    const action = g.legal.activate.get(c.handle)?.[0] ?? null;
    const extra = scriptCostText(ab.cost);
    const r = action
      ? null
      : inBlock
        ? { text: 'available in the Counter Step, after the block decision' }
        : g.ctl.session.whyNot(me, { type: 'activate', card: c.handle, ability: ab.id });
    return [
      {
        handle: c.handle,
        action,
        cost: `cost ${c.cost ?? 0}${extra ? ` + ${extra} (optional)` : ''}`,
        effect: ab.label ?? '',
        why: r?.text ?? 'not now',
      },
    ];
  });
  // (The mat does not show the Events' rows: this line says what they are for.)
  const noCards =
    g.L.mat && eventCounters.length > 0
      ? `Event Counters: ${eventCounters.some((e) => e.action) ? 'tap a lit card' : inBlock ? 'after the block' : 'none you can use now'}`
      : 'No Counter cards in hand';
  const base = g.cardOf(targetH)?.power ?? 0;
  const tutor = !g.ctl.hotseat && !g.ctl.friend;
  return {
    title: `Defend ${targetWord} · ${g.nameOf(b.attacker)} attacks`,
    tall: true,
    body: (
      <div className="defend">
        {!hidden && eventCounters.length > 0 && (
          <div className="opts col" role="group" aria-label="Event Counters">
            {eventCounters.map((ec) => (
              <button
                key={ec.handle}
                type="button"
                className="opt"
                data-event-counter=""
                aria-disabled={ec.action ? undefined : true}
                onClick={() => {
                  const a = ec.action;
                  if (a) confirmWaste(g, ec.handle, a, () => g.act(a));
                }}
              >
                <span>
                  Activate [Counter]: {g.nameOf(ec.handle)} · {ec.cost}
                </span>
                {ec.action && unpayable(g, ec.handle, ec.action) ? (
                  <span className="sub warnline" data-testid="unpayable">
                    <span aria-hidden="true">⚠</span> {UNPAYABLE_NOTE}
                  </span>
                ) : (
                  <span className="sub">{ec.action ? ec.effect : ec.why}</span>
                )}
              </button>
            ))}
          </div>
        )}
        <BattleNumbers
          g={g}
          sim={sim}
          perspective="defend"
          target={targetH}
          breakdownDef={
            hidden && staged
              ? `${num(base)} · ${s.counters.length} staged (hidden)`
              : staged
                ? // On tablet rails the staged names stay in the Counter lane only (one line fewer each).
                  `${num(base)} + ${num(total)} staged${g.L.rail.decW < 320 ? '' : ` (${s.counters.map((c) => g.nameOf(c.card)).join(', ')})`}`
                : s.blocker
                  ? `${num(base)} · blocking for your Leader`
                  : undefined
          }
        />
        <p className={`result ${!known ? '' : hits ? 'bad' : 'good'}`} data-testid="battle-result">
          <span>{known && ap === tp && hits ? '✕ Ties go to the attacker' : result}</span>
          {known && hits && <span className="need">Need +{num(need)} more</span>}
        </p>
        {known && staged && hits && !hidden && (
          <p className="warnline">
            <span aria-hidden="true">⚠</span> {num(tp)} vs {num(ap)} still{' '}
            {s.blocker ? 'K.O.s the Blocker' : 'hits'}.{' '}
            {g.L.mat
              ? `+${num(need)} more stops it: tap another lit card.`
              : `Add ${num(need)} more, or keep your cards.`}
          </p>
        )}
        {!hidden && tutor && !compact(g) && (
          <WhatYouHave
            counters={counterCards.length}
            worth={counterCards.reduce((t, c) => t + (g.cardOf(c.handle)?.counter ?? 0), 0)}
            events={eventCounters.length}
            activeDon={view.don[me].active}
            staged={s.counters.length}
          />
        )}
        {tutor && ap === tp && <RuleNote kind="ties" compact={compact(g)} />}
        {tutor && staged && !hidden && <RuleNote kind="battle" compact={compact(g)} />}
        {g.ctl.hotseat && !hidden && (
          // F13b.3: the attacker looks away while the defender's hand shows. A table convention,
          // not security: the line is the same for any hand.
          <p className="lookaway" data-testid="look-away">
            {g.names.player[other(g.me)]}, look away.
          </p>
        )}
        <div className="lanes">
          <div className="lane">
            <span className="ln">Block</span>
            <div className="opts" role="group" aria-label="Block">
              {inBlock ? (
                <>
                  <button
                    type="button"
                    className="opt"
                    aria-pressed={s.blocker === null}
                    onClick={() => setBlocker(g, null)}
                  >
                    No block
                  </button>
                  {blockers.map((h) => {
                    const r = g.ctl.session.simulate(me, [
                      { type: 'block', blocker: h, player: me },
                    ]);
                    const dies = r.damage?.attackerWins;
                    return (
                      <button
                        key={h}
                        type="button"
                        className="opt"
                        aria-pressed={s.blocker === h}
                        onClick={() => setBlocker(g, s.blocker === h ? null : h)}
                      >
                        {g.nameOf(h)} {num(g.cardOf(h)?.power)}
                        {!r.damage && g.ctl.friend ? '' : ` · ${dies ? 'K.O.’d' : 'survives'}`}
                      </button>
                    );
                  })}
                  {blockers.length === 0 && <span className="subtle">none available</span>}
                </>
              ) : (
                <span className="subtle">
                  {b.blocker ? `Blocked by ${g.nameOf(b.blocker)}` : 'none'}
                </span>
              )}
            </div>
          </div>
          <div className="lane">
            <span className="ln">Counter</span>
            <div className="opts" role="group" aria-label="Counter">
              {hidden ? (
                <span className="subtle">
                  {staged ? `${s.counters.length} staged. ` : ''}
                  {g.names.player[me]}: tap your hand area
                  <span className="by-key">, or hold R,</span> to see it.
                </span>
              ) : !known && inBlock ? (
                <span className="subtle">after the block decision</span>
              ) : counterCards.length === 0 ? (
                <span className="subtle">{noCards}</span>
              ) : (
                counterCards.map((c) => {
                  const on = s.counters.some((x) => x.card === c.handle);
                  return (
                    <button
                      key={c.handle}
                      type="button"
                      className="opt"
                      aria-pressed={on}
                      onClick={() => toggleCounter(g, c.handle)}
                    >
                      {g.nameOf(c.handle)} +{num(g.cardOf(c.handle)?.counter)}
                      {on ? ' ✓' : ''}
                    </button>
                  );
                })
              )}
            </div>
          </div>
          <div className="lanehd">
            <span className="subtle">
              {g.L.mat ? 'Tap lit cards to use them' : 'Select lit hand cards to stage'}
              <span className="wide-only"> · ties go to the attacker</span>
            </span>
            {g.ctl.revealSticky && (
              <button
                type="button"
                className="btn small"
                id="hide-hand"
                onClick={() => g.ctl.endReveal()}
              >
                Hide my hand
              </button>
            )}
            <button
              type="button"
              className="btn small"
              aria-disabled={!staged && !s.blocker}
              onClick={() => g.setStaging({ blocker: null, counters: [] })}
            >
              Clear <kbd>Esc</kbd>
            </button>
          </div>
        </div>
      </div>
    ),
    foot,
  };
}

function cachedSim(g: G, s: Staging): Simulation {
  // Not a hook: a plain cached call keyed by the staging, so lanes and footer share it.
  const key = `${g.ctl.session.version}|${g.me}|${JSON.stringify(s)}`;
  if (simCache.key !== key)
    simCache = { key, sim: g.ctl.session.simulate(g.me, stagedActions(g, s)) };
  return simCache.sim!;
}
let simCache: { key: string; sim: Simulation | null } = { key: '', sim: null };

function setBlocker(g: G, blocker: string | null) {
  const next = { ...g.staging, blocker };
  g.setStaging(next);
  g.ctl.announce(
    `${blocker ? `Block with ${g.nameOf(blocker)}` : 'No block'}. ${defenceSentence(g, next)}`,
  );
}

export function toggleCounter(g: G, handle: string) {
  const s = g.staging;
  if (s.counters.some((c) => c.card === handle)) {
    const next = { ...s, counters: s.counters.filter((c) => c.card !== handle) };
    g.setStaging(next);
    g.ctl.announce(`Unstaged ${g.nameOf(handle)}. ${defenceSentence(g, next)}`);
    return;
  }
  if (!counterOptions(g, s).has(handle)) return;
  const next = { ...s, counters: [...s.counters, { card: handle, target: defendingTarget(g, s) }] };
  g.setStaging(next);
  // flows F6.3: one polite sentence after each change.
  g.ctl.announce(
    `Staged ${g.nameOf(handle)}, plus ${g.cardOf(handle)?.counter ?? 0}. ${defenceSentence(g, next)}`,
  );
}

/**
 * A block decision whose Counters are not known yet (a friend game's only) is answered by itself: the
 * Counters are asked for after it.
 */
export const takeLabel = (g: G, known: boolean): string =>
  !known && g.view.decision?.kind === 'block' ? 'No block' : 'Take the hit';

export function commitDefence(g: G, s: Staging) {
  const me = g.me;
  const seq: Action[] = [];
  if (g.view.decision?.kind === 'block' && !defenceNumbers(g, s).known) {
    g.act({ type: 'block', blocker: s.blocker, player: me });
    return;
  }
  if (g.view.decision?.kind === 'block')
    seq.push({ type: 'block', blocker: s.blocker, player: me });
  for (const c of resolvedCounters(g, s))
    seq.push({ type: 'counter', card: c.card, target: c.target, player: me });
  seq.push({ type: 'endCounter', player: me });
  g.ctl.actSequence(seq);
  // A friend game shows the staging until the server has answered; it ends with the decision.
  if (!g.ctl.friend) g.setStaging({ blocker: null, counters: [] });
}

// ---------------------------------------------------------------------------------------------
// Damage: the decision for each Life card (CR 4-6-3, 10-1-5; flows F6 step 8)
// ---------------------------------------------------------------------------------------------

function triggerContent(g: G): Content {
  const hidden = !g.ctl.revealed();
  const activate = g.legal.triggers.find((a) => a.type === 'trigger' && a.activate);
  const toHand = g.legal.triggers.find((a) => a.type === 'trigger' && !a.activate);
  const lifeId = g.ctl.pendingLifeCard();
  const card = lifeId ? g.cards.get(lifeId) : undefined;
  const why =
    hidden || activate ? null : g.ctl.session.whyNot(g.me, { type: 'trigger', activate: true });
  const life = g.view.zones[g.me].life.length;
  return {
    title: 'Damage · your top Life card',
    tall: true,
    body:
      hidden || !card ? (
        <p className="dec-lead">
          {g.names.player[g.me]}: tap your hand area
          <span className="by-key">, or hold R,</span> to see your Life card. Only you should look.
        </p>
      ) : (
        <div className="life-reveal">
          {/* The revealed card renders in the tall body (board.md §3.12), for its owner only. */}
          <div
            className="life-face"
            data-hold="life"
            style={{ ['--card-w' as string]: '96px', ['--card-h' as string]: '134px' }}
          >
            <CardFace card={card} />
          </div>
          <div>
            <p className="dec-lead" data-testid="life-card">
              Life card: <b>{card.name}</b>
            </p>
            <p className="subtle">
              Only you see this. <Arrows text={`Life ${life} → ${life - 1}.`} />
            </p>
            {g.ctl.revealSticky && (
              <button
                type="button"
                className="btn small"
                id="hide-hand"
                onClick={() => g.ctl.endReveal()}
              >
                Hide my hand
              </button>
            )}
            {card.triggerText && (
              <p>
                <b>[Trigger]</b> {card.triggerText}
              </p>
            )}
            <ul className="dec-list">
              <li>
                <b>Activate Trigger:</b>{' '}
                {activate ? 'reveal it and use its [Trigger].' : (why?.text ?? 'not available')}
              </li>
              <li>
                <b>Add to hand:</b> hand +1, kept hidden from your opponent.
              </li>
            </ul>
          </div>
        </div>
      ),
    foot: {
      equal: true,
      secondary: {
        label: 'Activate Trigger',
        disabled: !activate,
        reason: hidden ? 'reveal first' : 'not available',
        onClick: () => activate && g.act(activate),
        id: 'trigger-activate',
        // C9: focus starts on Activate. When it is unavailable, focus starts on the one button
        // that does something, so Enter is what its label says (owner's review, 2026-12-09).
        autoFocus: !!activate,
      },
      primary: {
        label: 'Add to hand',
        key: 'Enter',
        onClick: () => toHand && g.act(toHand),
        id: 'trigger-hand',
        autoFocus: !activate,
      },
    },
  };
}

// ---------------------------------------------------------------------------------------------
// Picks: multi-select with a running count and one commit (flows F8a, accessibility §3.8)
// ---------------------------------------------------------------------------------------------

export function optionLabel(g: G, a: Extract<Action, { type: 'pick' }>): string {
  const c = a.choice;
  if (typeof c === 'string') return g.nameOf(c);
  if ('option' in c)
    return g.view.decision?.options?.find((o) => o.id === c.option)?.label ?? c.option;
  const don = g.view.don[g.me];
  if (c.from === 'costActive') return `Active DON!! in your cost area (${don.active})`;
  if (c.from === 'costRested') return `Rested DON!! in your cost area (${don.rested})`;
  const holder = g.cardOf(c.card);
  const given = findCard(g, c.card)?.don ?? 0;
  const who = holder?.zone === 'leader' ? 'your Leader' : `your ${g.nameOf(c.card)}`;
  const warn =
    g.view.battle && (g.view.battle.attacker === c.card || g.view.battle.target === c.card)
      ? ` · lowers its power in this battle${g.view.turn.activePlayer === g.me ? '' : ' next turn'}`
      : '';
  return `DON!! given to ${who} (${given})${warn}`;
}

/** A choice whose candidates are not cards (modes, top or bottom, DON!! by location): one click each. */
function optionChoice(g: G): Content | null {
  const d = g.view.decision!;
  const picks = [...g.legal.picks.entries()];
  if (picks.length === 0 || picks.every(([, a]) => typeof a.choice === 'string')) return null;
  return {
    title: d.purpose === 'mode' ? 'Choose one' : 'Choose',
    tall: true,
    body: (
      <div>
        <p className="dec-lead">{d.prompt}</p>
        {d.max !== undefined && d.max > 1 && (
          <p className="count-line" role="status" aria-atomic="true">
            {d.max} more to choose
          </p>
        )}
        <div className="opts col" role="group" aria-label="Options">
          {picks.map(([k, a]) => (
            <button key={k} type="button" className="opt" onClick={() => g.act(a)}>
              {optionLabel(g, a)}
            </button>
          ))}
        </div>
      </div>
    ),
    foot: g.legal.done
      ? {
          primary: {
            label: 'Done',
            onClick: () => g.legal.done && g.act(g.legal.done),
            id: 'choose-done',
          },
        }
      : {},
  };
}

/**
 * Is a closing `done` owed after `picked` picks, with `max` still allowed? Yes while more could be
 * picked, and always when none can be (a look with no eligible card: "Choose none"), so the board
 * can never be stuck (review M4b-05).
 */
export function needsDone(picked: number, max: number): boolean {
  return picked < max || max === 0;
}

/** The picks made so far that are still legal, and whether they can be sent. */
export function pickState(g: G): { chosen: string[]; min: number; max: number; ready: boolean } {
  const min = g.view.decision?.min ?? 0;
  const max = g.view.decision?.max ?? 1;
  const chosen = g.picks.filter((h) => g.legal.picks.has(h));
  return { chosen, min, max, ready: chosen.length >= min && chosen.length <= max };
}

/** Send the picks (the panel's Done, the card bar's Confirm, a drop on the trash). */
export function commitPicks(g: G, picked?: string[]) {
  const { chosen: now, max } = pickState(g);
  const chosen = picked ?? now;
  // Picks go to the engine in canonical (candidate) order, then `done` if still owed.
  const order = [...g.legal.picks.entries()].filter(([h]) => chosen.includes(h)).map(([, a]) => a);
  const seq: Action[] = [...order];
  if (needsDone(chosen.length, max)) seq.push({ type: 'done', player: g.me });
  g.ctl.actSequence(seq);
  if (!g.ctl.friend) g.setPicks([]);
}

/** Nothing is chosen: what the button that says so says. Picks made before a reload are kept. */
export const noneLabel = (g: G, none: string): string => (g.ctl.picksKept ? 'Done' : none);

function chooseContent(g: G): Content {
  const options = optionChoice(g);
  if (options) return options;
  const d = g.view.decision!;
  const min = d.min ?? 0;
  const max = d.max ?? 1;
  // Board order, left to right, so the list matches the slots (M3-22).
  const slots = g.ctl.session.characterSlots(g.me);
  const order = new Map(g.view.zones[g.me].characters.map((c, i) => [c.handle, slots[i] ?? i]));
  const cands = [...g.legal.picks.keys()].sort((a, b) => (order.get(a) ?? 9) - (order.get(b) ?? 9));
  const chosen = g.picks.filter((h) => g.legal.picks.has(h));
  // Cards on the board in the candidates' zone that the effect does not allow are listed too, as
  // unavailable with the reason, so nothing is silently missing from the list (M3 pass F9).
  const zonesOf = new Set(
    cands
      .map((h) => g.cardOf(h))
      .filter((c) => c && (c.zone === 'characters' || c.zone === 'stage' || c.zone === 'leader'))
      .map((c) => `${c!.owner}|${c!.zone}`),
  );
  const ineligible = [...zonesOf].flatMap((k) => {
    const [owner, zone] = k.split('|') as [PlayerId, 'characters' | 'stage' | 'leader'];
    return g.view.zones[owner][zone]
      .filter((c) => c.card && !g.legal.picks.has(c.handle))
      .map((c) => c.handle);
  });
  // A look at the top of a deck: every card looked at is shown, the ones the effect does not allow
  // marked as not choosable (review M4b-11). Only this player sees them (`view.looking`).
  const looked = (g.view.looking ?? []).filter((c) => c.card && !g.legal.picks.has(c.handle));
  const notChoosable = [...ineligible, ...looked.map((c) => c.handle)];
  // The make-room title and note belong to the rule's own choice only (review M3-35).
  const makingRoom = d.purpose === 'characterLimit';
  const playing = g.ctl.pendingPlay;
  const ready = chosen.length >= min && chosen.length <= max;
  const commit = () => commitPicks(g);
  return {
    pickList: true,
    title: makingRoom ? `Make room for ${playing ?? 'the new Character'}` : 'Choose',
    tall: true,
    body: (
      <div>
        <p className="dec-lead">{d.prompt}</p>
        <p className="count-line" role="status">
          {chosen.length} of {min === max ? max : `up to ${max}`} chosen
        </p>
        <div className="opts col" role="group" aria-label="Candidates">
          {cands.map((h, i) => {
            const on = chosen.includes(h);
            return (
              <button
                key={h}
                type="button"
                className="opt"
                aria-pressed={on}
                data-first={i === 0 ? '' : undefined}
                onClick={() =>
                  g.setPicks(
                    on
                      ? chosen.filter((x) => x !== h)
                      : chosen.length < max
                        ? [...chosen, h]
                        : max === 1
                          ? [h]
                          : chosen,
                  )
                }
              >
                {d.purpose === 'cost' ? null : <span aria-hidden="true">⌖ </span>}
                {g.nameOf(h)}
                {g.cardOf(h)?.power !== null && g.cardOf(h)?.power !== undefined
                  ? ` · ${num(g.cardOf(h)?.power)}`
                  : ''}
                {on ? ` ✓ ${chosen.indexOf(h) + 1}` : ''}
              </button>
            );
          })}
          {notChoosable.map((h) => {
            const c = g.cardOf(h);
            return (
              <button key={h} type="button" className="opt" aria-disabled="true">
                <span>
                  {g.nameOf(h)}
                  {c?.card?.cost !== null && c?.card?.cost !== undefined
                    ? ` · cost ${c.card.cost}`
                    : ''}
                  {c?.power !== null && c?.power !== undefined ? ` · ${num(c.power)}` : ''}
                  <span className="mi-why">: can’t be chosen for this effect</span>
                </span>
              </button>
            );
          })}
        </div>
        {makingRoom && (
          <p className="subtle">
            Trashing to make room is not a K.O.: [On K.O.] effects don’t happen.
          </p>
        )}
      </div>
    ),
    foot: {
      secondary: makingRoom
        ? {
            // flows F4b step 3: Cancel drops the whole play (a rewind of it).
            label: g.ctl.friend ? 'Ask to rewind' : 'Cancel the play',
            onClick: () => g.requestRewind(() => g.ctl.rewindMove()),
            id: 'choose-cancel',
          }
        : { label: 'Reset', onClick: () => g.setPicks([]), disabled: chosen.length === 0 },
      primary: {
        label: chosen.length === 0 && min === 0 ? noneLabel(g, 'Choose none') : 'Done',
        key: 'Enter',
        sub: `${chosen.length} of ${max}`,
        onClick: commit,
        disabled: !ready,
        id: 'choose-done',
      },
    },
  };
}
