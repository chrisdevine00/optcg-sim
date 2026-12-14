/**
 * The versus intro (owner's slice 16): before a game, the two Leaders face each other
 * ("FRANKY VS LUFFY") with a few facts each, for about three seconds or until it is skipped.
 * The game starts when it ends. With Effects "Calm" or reduced motion it is the same screen,
 * still: nothing slides or pulses (its animations are all under `.fx`).
 */
import { useEffect, useRef } from 'react';
import type { Card } from '@optcg/cards';
import { CardFace } from '../../art/index.ts';
import './versus.css';

export interface VersusSide {
  /** Who plays it: "You", a player's name, "Pirate AI". */
  who: string;
  leader: Card | undefined;
  /** The deck's name ("Franky · Standard"). */
  deck: string;
  /** Short facts, two or three ("Control", "50 cards"). */
  facts: readonly string[];
}

/** How long the intro stays before the game starts on its own. */
export const INTRO_MS = 3200;

/**
 * The switch the browser tests use (playwright.config.ts sets it for every test but the intro's
 * own): with `off` stored here a game goes straight to the board. It has no control in the app.
 */
export const INTRO_KEY = 'optcg.intro.v1';

/** `intro=0` in the address also starts the game without the intro (a link straight to the board). */
export function introWanted(search: string = window.location.search): boolean {
  if (new URLSearchParams(search).get('intro') === '0') return false;
  try {
    return window.localStorage.getItem(INTRO_KEY) !== 'off';
  } catch {
    return true;
  }
}

export function leaderFacts(leader: Card | undefined): string[] {
  if (!leader) return [];
  return [leader.colors.join(' / '), `${leader.life} Life`, `${leader.power} power`];
}

export function VersusIntro({
  sides,
  onDone,
}: {
  sides: readonly [VersusSide, VersusSide];
  onDone: () => void;
}) {
  const skip = useRef<HTMLButtonElement>(null);
  const done = useRef(false);
  // The newest onDone, for the timer and the key handler set up once.
  const latest = useRef(onDone);
  useEffect(() => {
    latest.current = onDone;
  });
  const finish = () => {
    if (done.current) return;
    done.current = true;
    latest.current();
  };
  useEffect(() => {
    skip.current?.focus();
    const end = () => {
      if (done.current) return;
      done.current = true;
      latest.current();
    };
    const t = setTimeout(end, INTRO_MS);
    // Any key skips at once (the Skip button has the focus, so Enter and Space do already).
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.key === 'Tab' || e.key === 'Shift') return;
      e.preventDefault();
      end();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener('keydown', onKey);
    };
  }, []);
  const name = (s: VersusSide) => s.leader?.name ?? s.deck;
  return (
    <main
      className="vs"
      id="main"
      aria-labelledby="vs-title"
      data-testid="versus"
      // A click anywhere skips, like the button.
      onClick={finish}
    >
      <h1 id="vs-title" className="sr-only">
        {name(sides[0])} versus {name(sides[1])}
      </h1>
      {sides.map((s, k) => (
        <section key={k} className={`vs-side ${k ? 'b' : 'a'}`} aria-label={s.who}>
          <span className="vs-card">{s.leader && <CardFace card={s.leader} tile />}</span>
          <div className="vs-words">
            <p className="vs-who">{s.who}</p>
            <p className="vs-name" aria-hidden="true">
              {name(s)}
            </p>
            <p className="vs-deck">{s.deck}</p>
            <ul className="vs-facts">
              {s.facts.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </div>
        </section>
      ))}
      <span className="vs-mark" aria-hidden="true">
        VS
      </span>
      <button
        ref={skip}
        type="button"
        className="btn vs-skip"
        onClick={(e) => {
          e.stopPropagation();
          finish();
        }}
      >
        Skip <kbd>Enter</kbd>
      </button>
      <span className="vs-timer" aria-hidden="true" />
    </main>
  );
}
