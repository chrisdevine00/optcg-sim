/**
 * `/tutorial`: the guided tutorial (PROMPT.md "Guided tutorial"; flows F2). Eight steps, each one
 * scenario on the real engine with a scripted opponent; the board is the same board as a game, with
 * the coach hidden, a step card in the decision panel and the legal actions narrowed to the one
 * being taught. Lazy-loaded with the board.
 */
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import type { Card } from '@optcg/cards';
import type { ProjectedView } from '@optcg/engine';
import { Footer } from '../Footer.tsx';
import { Header } from '../Header.tsx';
import { useFaces } from '../learn/faces.ts';
import { Link, navigate } from '../router.tsx';
import { Finish, Stamp } from '../stage/Finish.tsx';
import { Menu, Spot } from '../stage/Stage.tsx';
import { Game } from '../play/game/Game.tsx';
import { loadCards } from '../play/setup/decks.ts';
import { loadProfile, saveProfile } from '../play/coach/profile.ts';
import { ST21_MAIN, ST22_MAIN, ST21_LEADER, ST22_LEADER } from './decks.ts';
import { defaultEnv, TutorialRunner } from './runner.ts';
import { SCENARIOS_T } from './steps.ts';
import { download, exportName, minutesWords, timingStore, toCsv, toJson } from './timing.ts';
import { loadProgress, STEP_COUNT, TUTORIAL_LESSONS } from './progress.ts';
import { TUTORIAL_ZONES, type TutorialZone } from './types.ts';
import { Step, useGuide, useKeyboard, useStepFocus } from '../guide/Guide.tsx';
import { RuleLink } from '../rules/RuleLink.tsx';
import '../play/play.css';
import { Confetti } from '../shell/Confetti.tsx';

/** Every card id the eight scenarios and the two decks name. */
function wantedIds(): string[] {
  const ids = new Set<string>([ST21_LEADER, ST22_LEADER, ...ST21_MAIN, ...ST22_MAIN]);
  const placed = (c: unknown): void => {
    if (typeof c === 'string') ids.add(c);
    else if (c && typeof c === 'object' && 'card' in c) ids.add((c as { card: string }).card);
  };
  for (const s of Object.values(SCENARIOS_T))
    for (const side of [s.p1, s.p2]) {
      placed(side.leader);
      for (const list of [side.hand, side.deck, side.life, side.characters, side.trash])
        for (const c of list ?? []) placed(c);
      if (side.stage) placed(side.stage);
    }
  return [...ids];
}

/** Which of the nine zones an element on the board belongs to (mine only), or null. */
export function zoneOf(el: Element | null): TutorialZone | null {
  if (!el) return null;
  const zid = el.closest<HTMLElement>('[data-zid]')?.dataset.zid as TutorialZone | undefined;
  if (zid && TUTORIAL_ZONES.includes(zid)) return zid;
  if (el.closest('.board [data-zone="my-row"] .bc-leader')) return 'leader';
  if (el.closest('.board [data-zone="my-chars"]')) return 'characters';
  if (el.closest('.board [data-zone="hand"]')) return 'hand';
  return null;
}

function reducedMotion(): boolean {
  try {
    return (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      document.documentElement.dataset.motion === 'reduced'
    );
  } catch {
    return false;
  }
}

export default function TutorialRoute() {
  const [runner, setRunner] = useState<TutorialRunner | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'Tutorial · OPTCG Sim';
  }, []);

  // Load the cards once, then start a new run (?restart=1) or continue the saved one.
  useEffect(() => {
    let live = true;
    let made: TutorialRunner | null = null;
    loadCards(wantedIds()).then(
      (cards: Map<string, Card>) => {
        if (!live) return;
        const q = new URLSearchParams(window.location.search);
        const resume = q.get('restart') === '1' ? null : loadProgress();
        made = new TutorialRunner({
          cards,
          clock: { now: () => performance.now() },
          store: timingStore(),
          env: defaultEnv({
            reducedMotion: reducedMotion(),
            aiPace: '2x',
            singleKeyShortcuts: true,
            cardAnnouncements: 'standard',
          }),
          resume,
        });
        setRunner(made);
      },
      (e: unknown) => live && setError(e instanceof Error ? e.message : String(e)),
    );
    return () => {
      live = false;
      made?.dispose();
    };
  }, []);

  if (error)
    return (
      <div className="shell">
        <Header />
        <main className="page" id="main">
          <h1>The tutorial could not start</h1>
          <p role="alert">Nothing changed. {error}</p>
        </main>
        <Footer />
      </div>
    );
  if (!runner)
    return (
      <div className="shell">
        <Header />
        <main className="page" id="main" aria-busy="true">
          <h1>Loading the tutorial…</h1>
        </main>
        <Footer />
      </div>
    );
  return <Run runner={runner} />;
}

function Run({ runner }: { runner: TutorialRunner }) {
  useSyncExternalStore(runner.subscribe, runner.getVersion);

  // Timing: inputs (pointer or keyboard) and the tab's visibility (usability-plan §7.1).
  useEffect(() => {
    const down = () => runner.input('pointer');
    const key = () => runner.input('keyboard');
    const vis = () => runner.setVisible(document.visibilityState !== 'hidden');
    const hide = () => runner.tracker.save();
    document.addEventListener('pointerdown', down, true);
    document.addEventListener('keydown', key, true);
    document.addEventListener('visibilitychange', vis);
    window.addEventListener('pagehide', hide);
    vis();
    return () => {
      document.removeEventListener('pointerdown', down, true);
      document.removeEventListener('keydown', key, true);
      document.removeEventListener('visibilitychange', vis);
      window.removeEventListener('pagehide', hide);
    };
  }, [runner]);

  // Step 1 counts the zones the player focuses or clicks.
  useEffect(() => {
    const seen = (e: Event) => {
      const z = zoneOf(e.target instanceof Element ? e.target : null);
      if (z) runner.visitZone(z);
    };
    document.addEventListener('focusin', seen);
    document.addEventListener('click', seen);
    return () => {
      document.removeEventListener('focusin', seen);
      document.removeEventListener('click', seen);
    };
  }, [runner]);

  const leave = () => {
    runner.leave();
    navigate('/');
  };

  const guide = useGuide(() => <StepCard runner={runner} onLeave={leave} />);
  if (runner.phase === 'complete') return <Completion runner={runner} />;
  return (
    <Game
      key={`${runner.step.id}:${runner.attempt}`}
      ctl={runner.ctl}
      onNewGame={leave}
      onRematch={() => runner.again()}
      onHome={leave}
      guide={guide}
    />
  );
}

/** Light the cards and zones the step names; the visited zones of step 1 turn to a quiet tick. */
function useLit(runner: TutorialRunner, view: ProjectedView) {
  useEffect(() => {
    const board = document.querySelector('.board');
    if (!board || runner.phase !== 'playing') return;
    const lit: Element[] = [];
    const me = view.player;
    const opp = me === 'p1' ? 'p2' : 'p1';
    for (const l of runner.step.lit ?? []) {
      if ('zone' in l) {
        if (runner.visited.has(l.zone)) continue;
        const sel: Record<TutorialZone, string> = {
          leader: '[data-zone="my-row"].bc-leader',
          characters: '[data-zone="my-chars"][data-item]',
          stage: '[data-zid="stage"]',
          life: '[data-zid="life"]',
          deck: '[data-zid="deck"]',
          trash: '[data-zid="trash"]',
          donDeck: '[data-zid="donDeck"]',
          costArea: '[data-zid="costArea"] .rowbtn',
          hand: '[data-zone="hand"][data-item]',
        };
        lit.push(...board.querySelectorAll(sel[l.zone]));
      } else {
        const seat = l.side === 'me' ? me : opp;
        const handle = Object.values(view.zones[seat])
          .flat()
          .find((c) => c.card === l.card)?.handle;
        const el = handle ? board.querySelector(`[data-handle="${handle}"]`) : null;
        if (el) lit.push(el);
      }
    }
    for (const el of lit) el.setAttribute('data-tutorial-lit', '');
    return () => {
      for (const el of lit) el.removeAttribute('data-tutorial-lit');
    };
  });
}

/** The step's rule as a link to the reference, which opens in a new tab so the step is not lost. */
export function TutorialRule({ rule, onOpen }: { rule: string; onOpen?: () => void }) {
  const cr = /^CR (\d[\d-]*)$/.exec(rule)?.[1];
  if (!cr) return <>Rule: {rule}</>;
  return (
    <RuleLink cr={cr} onOpen={onOpen}>
      Rule: {rule}
    </RuleLink>
  );
}

function StepCard({ runner, onLeave }: { runner: TutorialRunner; onLeave: () => void }) {
  useSyncExternalStore(runner.subscribe, runner.getVersion);
  // The numbers in the words come from the board, so the card follows the game too.
  useSyncExternalStore(runner.ctl.subscribe, runner.ctl.getVersion);
  const view = runner.ctl.view();
  const step = runner.step;
  const textRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  useLit(runner, view);

  // The focus is on the step's words as it starts (and on "Read again"), then on "Next" (flows F2).
  const done = runner.phase === 'done';
  useStepFocus(textRef, nextRef, `${runner.focusSignal}:${runner.readSignal}`, done);

  // The "Not yet…" line clears when the player's next action is accepted.
  const actions = runner.ctl.session.actionCount;
  useEffect(() => {
    runner.settle(actions);
  });

  const keys = useKeyboard();
  return (
    <Step
      label="Tutorial"
      title={step.title}
      titleId="tut-title"
      textId="tutorial-text"
      textRef={textRef}
      pips={{ n: STEP_COUNT, at: runner.index, done }}
      attrs={{
        'data-testid': 'tutorial-card',
        'data-step': step.id,
        'data-done': done ? '' : undefined,
      }}
      told
      more={
        <>
          {!done && <p>{runner.text('intro')}</p>}
          {runner.rule() && (
            <p>
              <TutorialRule rule={runner.rule()} onOpen={() => runner.explained()} />
            </p>
          )}
        </>
      }
      prompt={
        <>
          {step.visit && runner.lastZone ? (
            <span data-testid="tutorial-zone-line">{runner.zoneLine()}</span>
          ) : (
            runner.text('prompt')
          )}
          {step.visit && (
            <span className="keys">
              {runner.visited.size} of {step.visit.length} found
            </span>
          )}
          {keys && <span className="keys">{runner.keys()}</span>}
        </>
      }
      notice={runner.notice}
      noticeId="tutorial-notice"
      verdict={
        done
          ? {
              ok: true,
              word: runner.isLast ? 'You won!' : 'Nice!',
              line: runner.text('done'),
              id: 'tutorial-done',
            }
          : null
      }
      next={
        done && (
          <button
            type="button"
            className="btn primary"
            ref={nextRef}
            data-testid="tutorial-next"
            onClick={() => runner.next()}
          >
            {runner.isLast ? 'Finish' : 'Next'}
          </button>
        )
      }
      ways={runner.index > 0 ? [{ label: 'Back', onClick: () => runner.back() }] : []}
      leave={{ label: 'Leave', onClick: onLeave }}
    />
  );
}

function Completion({ runner }: { runner: TutorialRunner }) {
  const log = useMemo(() => runner.tracker.snapshot(), [runner]);
  const cards = useFaces();
  useEffect(() => {
    document.title = 'Tutorial complete · OPTCG Sim';
  }, []);
  /** On the way out: whether the next game is the first one, explained in full. */
  const leave = (firstGame: boolean) => () => {
    runner.dispose();
    const p = loadProfile();
    if (firstGame || p.firstGame === undefined) saveProfile({ ...p, firstGame });
  };
  const minutes = minutesWords(log.totalActiveMs);
  return (
    <div className="shell">
      <Header />
      <Finish
        path="/tutorial"
        title={`Tutorial complete in ${minutes}`}
        cards={cards}
        spot={
          <Spot pic={ST21_LEADER} cards={cards}>
            <Stamp />
          </Spot>
        }
        name="Tutorial"
        line={`${minutes}. ${TUTORIAL_LESSONS.length} lessons done.`}
        next={{ pic: ST22_LEADER, who: 'Next up', name: 'Your first full game' }}
        way={{
          plate: 'Play',
          label: 'Play your first full game',
          to: '/play?preset=first',
          onClick: leave(true),
        }}
        left={
          <p className="fo-tab">
            <Link to="/" onClick={leave(false)}>
              Back to Home
            </Link>
          </p>
        }
        right={
          <Menu label="Your times">
            <li>
              <button
                type="button"
                onClick={() => download(exportName(log, 'json'), toJson(log), 'application/json')}
              >
                Export JSON
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => download(exportName(log, 'csv'), toCsv(log), 'text/csv')}
              >
                Export CSV
              </button>
            </li>
          </Menu>
        }
      >
        <Confetti pieces={110} />
      </Finish>
      <Footer />
    </div>
  );
}
