/**
 * The versus intro (owner's slice 16): before a game, the two Leaders face each other
 * ("FRANKY VS LUFFY") with a few facts each, for about three seconds or until it is skipped.
 * The game starts when it ends. With Effects "Calm" or reduced motion it is the same screen,
 * still: nothing slides or pulses (its animations are all under `.fx`).
 */
import { useEffect, useRef, type CSSProperties } from 'react';
import { CardFace } from '../../art/index.ts';
import './versus.css';

import type { VersusSide } from './wanted.ts';
import { playstyleTags } from '../../decks/insight.ts';
import { INTRO_MS } from './wanted.ts';

export type { VersusSide };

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
          <span className="vs-card">
            {s.leader && <CardFace card={s.leader} side={k ? 'p2' : 'p1'} tile />}
          </span>
          <div className="vs-words">
            <p className="vs-who">{s.who}</p>
            <p
              className="vs-name"
              aria-hidden="true"
              style={
                {
                  '--len': Math.max(
                    ...name(s)
                      .split(' ')
                      .map((w) => w.length),
                  ),
                } as CSSProperties
              }
            >
              {name(s)}
            </p>
            <p className="vs-deck">{s.deck}</p>
            <ul className="vs-facts">
              {[
                ...(s.list ? playstyleTags(s.list.main, s.list.lookup, s.list.id) : []),
                ...s.facts,
              ].map((f) => (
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

export default VersusIntro;
