/**
 * What the menu and the dialogs need in playmat mode: the switch, the event log as a popover, the
 * settings over the game, and a place for the panels that otherwise dock in the rail. Loaded with
 * the dialogs (Dialogs.tsx).
 */
import { lazy, Suspense, useEffect, useRef, useState, type CSSProperties } from 'react';
import { setPlaymatMode, usePlaymatMode } from '../../art/playmatMode.ts';
import type { MatRects } from '../board/matLayout.ts';
import { loadProfile, type CoachProfile } from '../coach/profile.ts';
import { Modal } from '../game/Dialogs.tsx';
import type { LogLine } from '../game/text.ts';
import type { G } from '../game/ui.ts';
import { GameLog } from '../rail/Rail.tsx';
import './mat-dialogs.css';

const SettingsRoute = lazy(() => import('../../settings/SettingsRoute.tsx'));

const GAP = 4;

/** The menu: under its button, and no taller than the screen. */
export function menuPlace({ menu, hold }: MatRects): CSSProperties {
  const top = menu.y + menu.h + GAP;
  return { left: menu.x, top, maxHeight: hold.y + hold.h - top };
}

/**
 * The Trash viewer and "Why?": over the opponent's side, under the menu button. A card opened from
 * the Trash shows at the other end (`matDock` in Game.tsx).
 */
export function panelPlace({ menu, hold, plate }: MatRects): CSSProperties {
  const top = menu.y + menu.h + GAP;
  return { left: hold.x, top, width: 380, height: plate.y - GAP - top };
}

/** "Playmat mode", and why it is not showing when the window is too small for it. */
export function MatSwitch({ g, onClose }: { g: G; onClose: () => void }) {
  const on = usePlaymatMode();
  const mat = !!g.L.mat;
  const was = useRef(mat);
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
        aria-describedby={g.L.matFallback ? 'mat-small' : undefined}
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
      {g.L.matFallback && <p id="mat-small">Playmat mode needs a bigger window</p>}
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
  const { sheet, hold, last } = mat;
  const width = 420;
  const height = Math.min(hold.y + hold.h - sheet.y, 440);
  return (
    <Modal
      title="Event log"
      className="mat-log"
      style={{
        left: Math.max(hold.x, Math.min(last.x, hold.x + hold.w - width)),
        top: sheet.y,
        width,
        height,
      }}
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
        canRewind={!g.view.result && g.ctl.canRewind()}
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
      <Suspense fallback={null}>
        <SettingsRoute inGame />
      </Suspense>
    </Modal>
  );
}
