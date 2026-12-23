/**
 * Dialogs (accessibility.md §3.2 "Dialog" mode): the trash viewer (docked over the rail's log, rail
 * scrim only), the rewind list, the shortcut sheet, the game menu and the concede confirm. Opening
 * one moves focus into it; closing returns focus to the element that opened it.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { certaintyLabel } from '@optcg/ai';
import type { PlayerId } from '@optcg/engine';
import { opponent, type LogLine } from './text.ts';
import type { G } from './ui.ts';
import { TABLE_MODES, getHandsOn, setHandsOn, tableModeOf, withTableMode } from '../handsOn.ts';
import { getSections, setSections } from '../rail/sections.ts';
import { lessonName } from '../coach/ExplanationView.tsx';

export type DialogState =
  | null
  | { kind: 'trash'; player: PlayerId }
  | { kind: 'rewind' }
  | { kind: 'shortcuts' }
  | { kind: 'menu' }
  | { kind: 'concede' }
  /** "Why?" for the AI move that starts at this log index (flows F10). */
  | { kind: 'why'; index: number }
  /** Hotseat: a rewind changes the game for both players, so the other one agrees (flows F11.7). */
  | { kind: 'consent'; run: () => void };

export function Dialogs({
  g,
  dialog,
  lines,
  onClose,
  setDialog,
}: {
  g: G;
  dialog: DialogState;
  lines: LogLine[];
  onClose: () => void;
  setDialog: (d: DialogState) => void;
}) {
  if (!dialog) return null;
  switch (dialog.kind) {
    case 'trash':
      return <TrashViewer g={g} player={dialog.player} onClose={onClose} />;
    case 'rewind':
      return <RewindList g={g} lines={lines} onClose={onClose} />;
    case 'shortcuts':
      return <Shortcuts onClose={onClose} friend={g.ctl.friend} />;
    case 'why':
      return <WhyPanel g={g} index={dialog.index} lines={lines} onClose={onClose} />;
    case 'concede':
      return (
        <Modal title="Concede this game?" onClose={onClose}>
          <p>It counts as a loss. You can still read the log.</p>
          <div className="row end">
            <button
              type="button"
              className="btn"
              onClick={() => {
                onClose();
                g.ctl.concede();
              }}
            >
              Concede
            </button>
            <button type="button" className="btn primary" data-autofocus onClick={onClose}>
              Keep playing
            </button>
          </div>
        </Modal>
      );
    case 'menu':
      return <GameMenu g={g} onClose={onClose} setDialog={setDialog} />;
    case 'consent': {
      const run = dialog.run;
      return (
        <Modal title="Rewind for both players?" onClose={onClose}>
          <p>
            A rewind changes the game for both of you. The other player agrees by pressing Enter.
          </p>
          <div className="row end">
            <button type="button" className="btn" onClick={onClose}>
              Cancel
            </button>
            <button
              type="button"
              className="btn primary"
              data-autofocus
              onClick={() => {
                onClose();
                run();
              }}
            >
              Agree and rewind <kbd>Enter</kbd>
            </button>
          </div>
        </Modal>
      );
    }
  }
}

function Modal({
  title,
  children,
  onClose,
  wide = false,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
  wide?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    // showModal focuses the first control (the ✕); the dialog's intended button takes focus.
    d?.querySelector<HTMLElement>('[data-autofocus]')?.focus();
    return () => d?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className={`modal ${wide ? 'wide' : ''}`}
      aria-labelledby="modal-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <div className="modal-head">
        <h2 id="modal-title">{title}</h2>
        <button type="button" className="iconbtn" aria-label="Close (Escape)" onClick={onClose}>
          ✕
        </button>
      </div>
      <div className="modal-body">{children}</div>
    </dialog>
  );
}

function TrashViewer({ g, player, onClose }: { g: G; player: PlayerId; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const [filter, setFilter] = useState<'all' | 'Character' | 'Event' | 'Stage'>('all');
  useEffect(() => {
    ref.current?.querySelector<HTMLElement>('button')?.focus();
  }, []);
  // Escape closes it from anywhere, also after a click elsewhere moved focus out (M7-R4). An open
  // nested dialog (the card inspector) takes the key first.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      if (document.querySelector('dialog[open]')) return;
      e.preventDefault();
      e.stopPropagation();
      onClose();
    };
    document.addEventListener('keydown', onKey, true);
    return () => document.removeEventListener('keydown', onKey, true);
  }, [onClose]);
  const trash = g.view.zones[player].trash;
  const rail = g.L.rail;
  // The tutorial's step card lives in the tall decision panel: the viewer and its scrim stop above
  // it, so Next and the done words are never covered (M7-R4).
  // Stacked (board.md §6.4) the decision panel is beside the log: the viewer has the log's column.
  const floor = rail.stacked ? rail.h : g.ctl.config.tutorial ? rail.tall.top : rail.decision.top;
  const whose = g.names.hotseat
    ? `${g.names.player[player]}’s`
    : player === g.me
      ? 'Your'
      : `${opponent(g.names)}’s`;
  const list = trash
    .map((c) => ({ c, card: c.card ? g.cards.get(c.card) : undefined }))
    .filter((x) => filter === 'all' || x.card?.category === filter);
  return (
    <>
      <div
        className="rail-scrim"
        // The rail notice (the disclaimer) stays clear of the scrim (board.md §3.1, M3-21).
        style={{
          left: rail.x,
          width: rail.logW,
          top: rail.y + rail.head + rail.notice,
          ...(g.ctl.config.tutorial && !rail.stacked ? { bottom: g.L.H - floor } : {}),
        }}
        aria-hidden="true"
        onClick={onClose}
      />
      <div
        ref={ref}
        className="trash-viewer"
        role="dialog"
        aria-labelledby="trash-title"
        style={{
          left: rail.x + 8,
          width: rail.logW - 16,
          top: rail.y + rail.head + rail.notice + 4,
          height: floor - rail.head - rail.notice - 8,
        }}
        onKeyDown={(e) => {
          if (e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation();
            onClose();
          }
        }}
      >
        <div className="modal-head">
          <h2 id="trash-title">
            {whose} trash · {trash.length}
          </h2>
          <button
            type="button"
            className="iconbtn"
            aria-label="Close trash (Escape)"
            onClick={onClose}
          >
            ✕
          </button>
        </div>
        <div className="row filters-row" role="group" aria-label="Filter">
          {(['all', 'Character', 'Event', 'Stage'] as const).map((f) => (
            <button
              key={f}
              type="button"
              className="opt"
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
            >
              {f === 'all' ? 'All' : f}
            </button>
          ))}
        </div>
        <ol className="trash-list" aria-label="Newest first">
          {list.length === 0 && <li className="subtle">Nothing here.</li>}
          {list.map(({ c, card }) => (
            <li key={c.handle}>
              <button type="button" className="linkbtn" onClick={() => g.openInspector(c.handle)}>
                {card?.name ?? 'Card'}
              </button>{' '}
              <span className="subtle">
                {card?.category}
                {card?.cost !== null && card?.cost !== undefined ? ` · cost ${card.cost}` : ''}
                {card?.counter ? ` · Counter +${card.counter}` : ''}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </>
  );
}

function RewindList({ g, lines, onClose }: { g: G; lines: LogLine[]; onClose: () => void }) {
  const moves = lines.filter((l) => l.kind === 'move' && l.actor === g.me && !l.auto).reverse();
  const [sel, setSel] = useState<number | null>(null);
  return (
    <Modal title="Rewind to before a move" onClose={onClose} wide>
      <p className="subtle">
        Rewinding is deterministic: the same shuffle, so the same draws. Rewound games don’t count
        in your win rate.
      </p>
      {moves.length === 0 ? (
        <p>No moves of yours to rewind yet.</p>
      ) : (
        // One native radio group: NVDA switches to focus mode, the arrows move through the moves
        // in order and select as they go, and Tab reaches the buttons (M3 pass F12).
        <div className="rewind-list" role="radiogroup" aria-label="Your moves, newest first">
          {moves.map((m, i) => (
            <label key={`${m.index}-${i}`} className="opt rewind-opt">
              <input
                type="radio"
                name="rewind-move"
                checked={sel === m.index}
                onChange={() => setSel(m.index)}
                data-autofocus={i === 0 ? '' : undefined}
              />
              <span>{m.text}</span>
            </label>
          ))}
        </div>
      )}
      <div className="row end">
        <button type="button" className="btn" onClick={onClose}>
          Cancel
        </button>
        <button
          type="button"
          className="btn primary"
          aria-disabled={sel === null || undefined}
          onClick={() => {
            if (sel === null) return;
            onClose();
            g.requestRewind(() => {
              g.ctl.rewindTo(sel);
              // Once the dialog is gone and focus has landed, say it again (M3 re-run F21).
              window.setTimeout(() => g.ctl.repeatRewound(), 700);
            });
          }}
        >
          Rewind to before it
        </button>
      </div>
    </Modal>
  );
}

const KEYS: [string, string][] = [
  ['Tab / Shift+Tab', 'Next or previous zone'],
  ['← → Home End', 'Move within a zone'],
  ['↑ ↓', 'Zone above or below'],
  ['Enter, Space', 'Action menu, or choose'],
  ['Escape', 'Back out one level (never commits)'],
  ['P', 'Current decision'],
  [
    'G then a letter',
    'Go to a zone (h hand, c Characters, l Leader row, m midline, p decision, g log; Shift for the opponent)',
  ],
  ['Q', 'Status summary'],
  ['A', 'Attack with the focused card'],
  ['+ or =', 'Give DON!! to the focused card'],
  ['I', 'Inspect the focused card'],
  ['V', 'Spread your whole hand across the board, or put it back'],
  ['E', 'End turn'],
  ['U / Shift+U', 'Rewind one move / back to my last decision'],
  ['R', 'Rewind list'],
  ['S', 'Skip to my decision (opponent’s turn)'],
  ['K', 'Pause or resume the AI'],
  ['W', 'Why? for the AI’s last move'],
  ['.', 'Next AI move (Step pace)'],
  ['[ ]', 'Slower / faster'],
  ['?', 'This sheet'],
];

/** Keys for the AI and for a rewind of one's own: a friend game has neither. */
const NOT_WITH_FRIENDS = new Set(['S', 'K', 'W', '.', '[ ]', 'R']);

function Shortcuts({ onClose, friend }: { onClose: () => void; friend: boolean }) {
  return (
    <Modal title="Keyboard shortcuts" onClose={onClose} wide>
      <p className="subtle">
        Single-key shortcuts work while focus is on the board or the decision panel. In a defense,
        Enter commits only a Counter that stops the attack or a block; “Take the hit” needs focus,
        then Enter. With NVDA, the buttons at the foot of the decision panel are in focus mode, so
        these keys work there; in the panel’s text, press NVDA+Space first.
      </p>
      <table className="tbl keys-table">
        <tbody>
          {KEYS.filter(([k]) => !friend || !NOT_WITH_FRIENDS.has(k)).map(([k, d]) => (
            <tr key={k}>
              <th scope="row">
                <kbd>{k}</kbd>
              </th>
              <td>{friend && k.startsWith('U') ? 'Ask to rewind' : d}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h3>Glyphs</h3>
      <p>
        ▶ can be played · ⚔ can attack · ◆ can receive DON!! · ⌖ can be targeted · ⚡ ability ready
        · ⛨ Blocker · » Rush · »C Rush: Character · ×2 Double Attack · ⊘ Banish · ⤳ Unblockable · T
        Trigger
      </p>
    </Modal>
  );
}

function GameMenu({
  g,
  onClose,
  setDialog,
}: {
  g: G;
  onClose: () => void;
  setDialog: (d: DialogState) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
  }, []);
  const items: [string, () => void, boolean?][] = [
    ...(g.ctl.friend
      ? []
      : [
          ['Rewind list…', () => setDialog({ kind: 'rewind' }), !g.ctl.canRewind()] as [
            string,
            () => void,
            boolean,
          ],
        ]),
    [
      g.ctl.friend ? 'Ask to rewind' : 'Back to my last decision',
      () => (onClose(), g.requestRewind(() => g.ctl.backToMyLastDecision())),
      !g.ctl.canRewind(),
    ],
    ...(g.ctl.friend
      ? []
      : [
          [
            'Forward one move',
            () => (onClose(), g.requestRewind(() => g.ctl.forward())),
            !g.ctl.session.canForward || !g.ctl.canRewind(),
          ] as [string, () => void, boolean],
        ]),
    ...(g.ctl.config.mode === 'ai' && !g.ctl.config.tutorial && !g.ctl.readOnly
      ? (TABLE_MODES.map((m) => [
          `${tableModeOf(getHandsOn()) === m.v ? '✓ ' : ''}Table: ${m.label}`,
          () => {
            setHandsOn(withTableMode(getHandsOn(), m.v));
            g.ctl.handsOnChanged();
            onClose();
          },
        ]) as [string, () => void, boolean?][])
      : []),
    // What the side panel shows (rail/sections.ts). Study and Watch have no log or coach.
    ...((g.ctl.readOnly
      ? [['details', 'Card details']]
      : [
          ['details', 'Card details'],
          ['log', 'Event log'],
          ...(g.ctl.hotseat || g.ctl.friend || g.ctl.config.tutorial ? [] : [['coach', 'Coach']]),
        ]
    ).map(([k, label]) => {
      const off = getSections()[k as 'log'] === 'off';
      return [
        `${off ? '' : '✓ '}Show: ${label}`,
        () => (onClose(), setSections({ [k as 'log']: off ? 'open' : 'off' })),
      ];
    }) as [string, () => void][]),
    ['Keyboard shortcuts', () => setDialog({ kind: 'shortcuts' })],
    ['Concede…', () => setDialog({ kind: 'concede' }), !!g.view.result],
    [g.ctl.friend ? 'Leave' : 'New game', () => (onClose(), g.onNewGame())],
  ];
  return (
    <>
      <div className="click-away" onClick={onClose} aria-hidden="true" />
      <div
        ref={ref}
        className="popmenu game-menu"
        role="menu"
        aria-label="Game menu"
        style={
          g.L.rail.stacked
            ? // Below the board the menu opens upward from the rail header, over the board.
              { left: g.L.rail.x + g.L.rail.w - 252, bottom: g.L.pageH - g.L.rail.y }
            : { left: g.L.rail.x + g.L.rail.w - 252, top: g.L.rail.head }
        }
        onKeyDown={(e) => {
          const els = [...(ref.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])];
          const i = els.indexOf(document.activeElement as HTMLElement);
          if (e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation();
            onClose();
          } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault();
            els[(i + (e.key === 'ArrowDown' ? 1 : els.length - 1)) % els.length]?.focus();
          }
        }}
      >
        {items.map(([label, run, disabled]) => (
          <button
            key={label}
            type="button"
            role="menuitem"
            className="mi"
            aria-disabled={disabled || undefined}
            onClick={() => !disabled && run()}
          >
            {label}
          </button>
        ))}
      </div>
    </>
  );
}

/**
 * "Why did it do that" (flows F10, learning-ui §2.3, §2.5): the AI move's stored `Explanation`,
 * docked over the log like the trash viewer (the coach panel arrives with the learning slice).
 * Standard verbosity: claim, certainty, line and outcome; "More" opens the evidence, the rule of
 * thumb, the lesson and the sources. Everything in it is public information (flows D9).
 */
function WhyPanel({
  g,
  index,
  lines,
  onClose,
}: {
  g: G;
  index: number;
  lines: LogLine[];
  onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState(false);
  const close = useRef(onClose);
  useEffect(() => {
    close.current = onClose;
  });
  const e = g.ctl.whyAt(index);
  const said = useRef(false);
  useEffect(() => {
    // flows F10.1: the claim, then the evidence lines, politely (review M5a-13).
    if (said.current) return;
    said.current = true;
    g.ctl.announce(
      e
        ? `Why: ${e.claim} ${certaintyLabel(e.certainty, 'ai-why')}. ${e.evidence.map((x) => x.text).join(' ')}`
        : 'Why: no explanation was kept for this move.',
    );
  }, [e, g.ctl]);
  useEffect(() => {
    ref.current?.querySelector<HTMLElement>('button')?.focus();
    // Escape closes it wherever focus is (the board may move focus as the game updates).
    const esc = (ev: KeyboardEvent) => {
      if (ev.key !== 'Escape') return;
      ev.preventDefault();
      ev.stopPropagation();
      close.current();
    };
    document.addEventListener('keydown', esc);
    return () => document.removeEventListener('keydown', esc);
  }, []);
  const move = lines.find((l) => l.kind === 'move' && l.index === index);
  const rail = g.L.rail;
  return (
    <>
      <div
        className="rail-scrim"
        style={{ left: rail.x, width: rail.logW, top: rail.y + rail.head + rail.notice }}
        aria-hidden="true"
        onClick={onClose}
      />
      <div
        ref={ref}
        className="trash-viewer why-panel"
        role="dialog"
        aria-labelledby="why-title"
        aria-describedby={e ? 'why-claim' : undefined}
        style={{
          left: rail.x + 8,
          width: rail.logW - 16,
          top: rail.y + rail.head + rail.notice + 4,
          height: (rail.stacked ? rail.h : rail.decision.top) - rail.head - rail.notice - 8,
        }}
      >
        <div className="modal-head">
          <h2 id="why-title">Why?</h2>
          <button
            type="button"
            className="iconbtn"
            aria-label="Close Why (Escape)"
            onClick={onClose}
          >
            ✕
          </button>
        </div>
        <div className="why-body">
          {move && <p className="subtle why-move">{move.text}</p>}
          {!e ? (
            <p>No explanation was kept for this move.</p>
          ) : (
            <section aria-labelledby="why-claim">
              <h3 id="why-claim" className="why-claim">
                {e.claim}
              </h3>
              <p className="chip outline why-certainty">
                <span aria-hidden="true">◇ </span>
                {certaintyLabel(e.certainty, 'ai-why')}
              </p>
              {e.line && e.line.length > 0 && (
                <ol className="why-line" aria-label="What it did">
                  {e.line.map((m, i) => (
                    <li key={i}>{m.text}</li>
                  ))}
                </ol>
              )}
              {e.outcome && <p className="why-outcome">{e.outcome}</p>}
              {(e.evidence.length > 0 || e.nextTime) && (
                <button
                  type="button"
                  className="linkbtn"
                  aria-expanded={more}
                  onClick={() => setMore(!more)}
                >
                  {more ? 'Less' : 'More: why it works'}
                </button>
              )}
              {more && (
                <>
                  {e.evidence.length > 0 && (
                    <ul className="why-evidence" aria-label="Why it works">
                      {e.evidence.map((x, i) => (
                        <li key={i}>{x.text}</li>
                      ))}
                    </ul>
                  )}
                  {e.nextTime && (
                    <p className="why-next">
                      <b>Next time:</b> {e.nextTime}
                    </p>
                  )}
                  <p className="subtle">Lesson: {lessonName(e.lessonId)}</p>
                  {e.sources.length > 0 && (
                    <details>
                      <summary>Sources</summary>
                      <p className="subtle">{e.sources.join(' · ')}</p>
                    </details>
                  )}
                </>
              )}
            </section>
          )}
        </div>
      </div>
    </>
  );
}
