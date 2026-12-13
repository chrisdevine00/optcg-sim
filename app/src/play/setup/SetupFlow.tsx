/**
 * The one setup Play and Watch share (owner's slice 10, 2026-12-09): a quick start, an optional
 * step-by-step walk through the details, then a summary. The quick start and the summary are one
 * view: what the game will be, each line with its own "Change", and the start button. The page
 * that uses it keeps its own choices and hands over the lines and the steps.
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import './setup.css';

export interface SetupRow {
  /** The step that changes this line. */
  step: string;
  label: string;
  value: ReactNode;
  /** The chosen value as data, for tests and shared links. */
  data?: string;
}

export interface SetupStep {
  id: string;
  title: string;
  body: ReactNode;
}

export function SetupFlow({
  title,
  rows,
  steps,
  startLabel,
  busyLabel = 'Loading cards…',
  busy,
  canStart,
  onStart,
  notices,
  below,
}: {
  /** The summary's heading: "This game". */
  title: string;
  rows: SetupRow[];
  steps: SetupStep[];
  startLabel: string;
  busyLabel?: string;
  busy: boolean;
  canStart: boolean;
  onStart: () => void;
  /** Why the game cannot start, or that it failed to: shown above the start button. */
  notices?: ReactNode;
  /** Under the summary only: other ways to play, what plays automatically. */
  below?: ReactNode;
}) {
  /** The step on screen, or null for the summary. */
  const [at, setAt] = useState<number | null>(null);
  const head = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  // The focus follows a change of view, so a keyboard or screen-reader user lands on its heading.
  useEffect(() => {
    if (moved.current) head.current?.focus();
  }, [at]);
  const go = (n: number | null) => {
    moved.current = true;
    setAt(n);
  };
  const step = at === null ? null : steps[at]!;

  return (
    <form
      className="setup-flow"
      data-view={step ? step.id : 'summary'}
      onSubmit={(e) => {
        e.preventDefault();
        if (at === null) onStart();
        else go(at + 1 < steps.length ? at + 1 : null);
      }}
    >
      {step === null || at === null ? (
        <section className="setup-col setup-summary" aria-labelledby="setup-sum-h">
          <h2 id="setup-sum-h" ref={head} tabIndex={-1}>
            {title}
          </h2>
          <dl className="setup-rows">
            {rows.map((r) => (
              <div
                key={r.step}
                className="setup-row"
                data-testid={`setup-row-${r.step}`}
                data-value={r.data}
              >
                <dt>{r.label}</dt>
                <dd>
                  <span className="setup-row-value">{r.value}</span>
                  <button
                    type="button"
                    className="linklike"
                    aria-label={`Change: ${r.label}`}
                    onClick={() => go(steps.findIndex((s) => s.id === r.step))}
                  >
                    Change
                  </button>
                </dd>
              </div>
            ))}
          </dl>
          {notices}
          <div className="setup-actions">
            <button
              type="submit"
              className="btn primary big start"
              aria-busy={busy}
              disabled={!canStart}
            >
              {busy ? busyLabel : startLabel}
            </button>
            <button type="button" className="btn" onClick={() => go(0)}>
              Go through the details
            </button>
          </div>
          {below}
        </section>
      ) : (
        <>
          <nav aria-label="Setup steps">
            <ol className="setup-steps">
              {steps.map((s, i) => (
                <li key={s.id}>
                  <button
                    type="button"
                    className="setup-step-tab"
                    aria-current={i === at ? 'step' : undefined}
                    onClick={() => go(i)}
                  >
                    <span aria-hidden="true">{i + 1}</span> {s.title}
                  </button>
                </li>
              ))}
            </ol>
          </nav>
          <section className="setup-col setup-step" aria-labelledby="setup-step-h">
            <h2 id="setup-step-h" ref={head} tabIndex={-1}>
              {step.title}
            </h2>
            {step.body}
          </section>
          <div className="setup-actions">
            <button type="submit" className="btn primary">
              {at + 1 < steps.length ? `Next: ${steps[at + 1]!.title}` : 'See the summary'}
            </button>
            {at > 0 && (
              <button type="button" className="btn" onClick={() => go(at - 1)}>
                Back
              </button>
            )}
            <button type="button" className="linklike" onClick={() => go(null)}>
              Skip to the summary
            </button>
          </div>
        </>
      )}
    </form>
  );
}
