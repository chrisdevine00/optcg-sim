/**
 * What the menu and the dialogs need in playmat mode: the switch, the event log as a popover, the
 * settings over the game, and a place for the panels that otherwise dock in the rail. Loaded with
 * the dialogs (Dialogs.tsx).
 */
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { setPlaymatMode, usePlaymatMode } from '../../art/playmatMode.ts';
import type { MatRects } from '../board/matLayout.ts';
import { loadProfile, type CoachProfile } from '../coach/profile.ts';
import { LoadFailed, Modal } from '../game/Modal.tsx';
import type { LogLine } from '../game/text.ts';
import type { G } from '../game/ui.ts';
import { lazyPiece } from '../piece.tsx';
import { FootButton, pauseButton, SpeedPicker } from '../rail/Decision.tsx';
import { GameLog } from '../rail/Rail.tsx';
import './mat-dialogs.css';

/** Fetched as the menu opens on the mat, before it can be asked for. */
export const loadSettings = () => import('../../settings/SettingsRoute.tsx');
const SettingsBody = lazyPiece(loadSettings);

const GAP = 4;
/** All its lines, at a finger's height. */
const MENU_H = 690;

/** The menu: under its button, at the right; where that is too low for it, up from the foot of the screen. */
export function menuPlace({ menu, page }: MatRects): CSSProperties {
  const top = menu.y + menu.h + GAP;
  const right = page.x + page.w - 8;
  if (page.y + page.h - top < MENU_H)
    return {
      left: 'auto',
      right: `calc(100% - ${right}px)`,
      top: 'auto',
      bottom: `calc(100% - ${page.y + page.h - 8}px)`,
      maxHeight: page.h - 16,
    };
  return {
    left: 'auto',
    right: `calc(100% - ${right}px)`,
    top,
    maxHeight: page.y + page.h - 8 - top,
  };
}

/** "Why?": over the opponent's side. */
export function panelPlace({ page, bar }: MatRects): CSSProperties {
  const width = Math.min(380, page.w - 16);
  return {
    left: page.x + (page.w - width) / 2,
    top: page.y + 8,
    width,
    height: bar.y - GAP - page.y - 8,
  };
}

/** "Playmat mode", and why it is on but not showing. */
export function MatSwitch({ g, onClose }: { g: G; onClose: () => void }) {
  const on = usePlaymatMode();
  const mat = !!g.L.mat;
  const was = useRef(mat);
  const why = g.L.matFallback
    ? 'Playmat mode needs a bigger window'
    : g.matFailed
      ? 'Playmat mode did not load. Turn it off and on to try again.'
      : null;
  // The board was laid out again: the menu would now be somewhere else, so it goes.
  useEffect(() => {
    if (mat !== was.current) onClose();
  }, [mat, onClose]);
  return (
    <div className="mat-switch">
      <button
        type="button"
        role="switch"
        className="mi"
        aria-checked={on}
        aria-describedby={why ? 'mat-why' : undefined}
        onClick={() => {
          setPlaymatMode(!on);
          g.ctl.announce(`Playmat mode ${on ? 'off' : 'on'}.`);
        }}
      >
        Playmat mode
        <span className="mat-knob" aria-hidden="true">
          {on ? 'On' : 'Off'}
        </span>
      </button>
      {why && <p id="mat-why">{why}</p>}
    </div>
  );
}

/** The AI's pace, which the rail's panel has during its turn. */
export function MatPace({ g }: { g: G }) {
  return (
    <div className="mat-pace">
      <p>AI speed</p>
      <SpeedPicker g={g} />
      <FootButton b={{ ...pauseButton(g), id: undefined }} primary={false} />
    </div>
  );
}

/** The whole log, from the last move's line down over your side. */
export function MatLog({ g, lines, onClose }: { g: G; lines: LogLine[]; onClose: () => void }) {
  const mat = g.L.mat;
  useEffect(() => {
    // The rail is back, and its log with it.
    if (!mat) onClose();
  }, [mat, onClose]);
  useEffect(() => {
    const list = document.querySelector<HTMLElement>('.mat-log .log-list');
    if (!list) return;
    // It was filled before the dialog showed, when it had no height to scroll in.
    list.scrollTop = list.scrollHeight;
    list.focus();
  }, []);
  if (!mat) return null;
  const { page, bar } = mat;
  const width = Math.min(420, page.w - 16);
  const top = bar.y + bar.h + 6;
  const height = Math.min(page.y + page.h - 8 - top, 440);
  return (
    <Modal
      title="Event log"
      className="mat-log"
      style={{ left: page.x + (page.w - width) / 2, top, width, height }}
      tapAway
      onClose={onClose}
    >
      <GameLog
        top={0}
        height={height - HEAD}
        lines={lines}
        names={g.names}
        ticker={false}
        onLink={() => undefined}
        onRewindTo={(i) => {
          onClose();
          g.requestRewind(() => g.ctl.rewindTo(i));
        }}
        canRewind={!g.view.result && !g.ctl.friend && g.ctl.canRewind()}
      />
    </Modal>
  );
}
/** The popover's title row and its borders (mat-dialogs.css). */
const HEAD = 50;

/**
 * Settings over the game. A game that is left is gone (nothing resumes one yet), so the menu does
 * not go to the page.
 */
export function GameSettings({ g, onClose }: { g: G; onClose: () => void }) {
  const [before] = useState(loadProfile);
  const close = () => {
    // The game has its own copy of the coach's settings, and saves all of it when one changes: it
    // takes what was changed here (the blunder warning also applies on the mat).
    const now = loadProfile();
    const changed = Object.entries(now).filter(
      ([k, v]) => JSON.stringify(v) !== JSON.stringify(before[k as keyof CoachProfile]),
    );
    if (changed.length > 0) g.ctl.coach.setProfile(Object.fromEntries(changed));
    onClose();
  };
  return (
    <Modal title="Settings" className="game-settings" wide onClose={close}>
      <SettingsBody
        props={{ inGame: true }}
        failed={(again) => (
          <LoadFailed text="Settings did not load." onAgain={again} onClose={close} />
        )}
      />
    </Modal>
  );
}
