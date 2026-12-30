/**
 * The game screen: board, rail, preview dock and inspector, dialogs, hotseat curtain, live regions
 * and the keyboard model (board.md, flows.md, accessibility.md).
 */
import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type KeyboardEvent as RKeyboardEvent,
  type MouseEvent as RMouseEvent,
} from 'react';
import type { Action, PlayerId } from '@optcg/engine';
import {
  Board,
  PhaseStepper,
  ZONE_ORDER,
  type CardDeco,
  type Spread,
  type ZoneKey,
  type BoardProps,
} from '../board/Board.tsx';
import { FILL_ORDER } from '../../session/slots.ts';
import { computeLayout, type Rect } from '../board/layout.ts';
import {
  DecisionPanel,
  commitDefence,
  commitPicks,
  counterOptions,
  defenceNumbers,
  defendingTarget,
  donIntent,
  giveOne,
  isTall,
  noneLabel,
  pickState,
  type FloatAt,
  resetDonIntent,
  stagedActions,
  takeLabel,
  toggleCounter,
} from '../rail/Decision.tsx';
import { GameLog, RailHeader, SectionButton } from '../rail/Rail.tsx';
import { DEFAULT_SECTIONS, setSections, useSections } from '../rail/sections.ts';
import { BAR_H, railStack } from '../rail/stack.ts';
import '../mat/mat.css';
import './keyHints.ts';
import {
  useCloseCorner,
  useInputKind,
  useInsetProbe,
  usePreviewClears,
  useSafeInsets,
} from '../mat/viewport.ts';
import { usePlaymatMode } from '../../art/playmatMode.ts';
import { CoachPanel, STRIP_H, type CoachMode } from '../coach/Coach.tsx';
import { BLUNDER_NOTE_ID, BlunderNote, blunderCommitLabel } from '../coach/BlunderNote.tsx';
import { HintBody, StagedNote } from '../coach/HintSection.tsx';
import { stepRefs } from '../coach/hint.ts';
import { useHintOutlines } from '../../art/hintOutlines.ts';
import type { GameController } from './controller.ts';
import { useFocusRescue } from './focus.ts';
import { Arrows, spokenArrows } from '../arrows.tsx';
// The board and rail styles come with the board, wherever it is shown (a direct load of a review).
import '../play.css';
import '../fx.css';
import { legalOf } from './legal.ts';
import { cardName, num, opponent, other, statusSummary, winnerWords } from './text.ts';
import { NO_STAGING, type G, type Staging, type UiMode } from './ui.ts';
import { confirmWaste, unpayable, UNPAYABLE_NOTE } from './unpayable.ts';
import { CardDock, isLong, type DockState } from './Dock.tsx';
import { loadMoves, moves as dockMoves, toDock } from './dockPointer.ts';
import { BoardFx } from './Fx.tsx';
import type EndScreen from '../intro/EndScreen.tsx';
import { introWanted } from '../intro/wanted.ts';
import { endReason, useEnding } from './ending.ts';
import { useBoardDrag, type DragSource, type DropSpot } from './drag.tsx';
import { boundsOf, useBeside } from './beside.ts';
import { dragDist, dragged, inTime, LONG_PRESS } from './press.ts';
import { GameArt } from '../../art/index.ts';
import type { DialogState } from './Dialogs.tsx';
import { comboChip, combosFor, combosNow, ownTurn, turnPlan } from '../../train/combos.ts';
import { activateAbilities, mainMoves } from './moves.ts';
import { choreZones, clickDoes, describeRun, type Chore } from './chores.ts';
import { useHandsOn } from '../handsOn.ts';
import { lazyPiece, PieceBoundary } from '../piece.tsx';
import { guardLinks } from '../../router.tsx';
import { leaveWords, type LeaveWords } from './leave.ts';
import type { Guide } from '../../guide/types.ts';
import { loadMat, matFailed, useMatControls } from '../mat/loadMat.ts';
import { useGameSound } from '../../sound/index.ts';
import type { Tray } from '../mat/MatTray.tsx';
import type { Dialogs } from './Dialogs.tsx';
import type DiceView from '../dice/Dice.tsx';
import { loadDice } from '../dice/load.ts';
import { LoadFailed, Modal } from './Modal.tsx';
import { ChoreBar } from './ChoreBar.tsx';
import { SmallScreen } from './SmallScreen.tsx';
import type { WatchOnMat } from '../../watch/playback.ts';

/** The ending screen; when it does not load the game goes on to its result without it. */
const EndingPiece = lazyPiece<ComponentProps<typeof EndScreen>>(
  () => import('../intro/EndScreen.tsx'),
);
/** The opening dice. Where they do not load the game rolls without a picture of it. */
const DicePiece = lazyPiece<ComponentProps<typeof DiceView>>(loadDice);
function Gone({ onGone }: { onGone: () => void }) {
  useEffect(onGone, [onGone]);
  return null;
}

/**
 * A tablet in portrait narrower than the board (an 11-inch iPad is 834 px, a mini 744): while a
 * game is on screen the page is laid out 1024 px wide and the browser scales it to the screen, so
 * the whole board shows, smaller, instead of a "bigger screen" gate (board.md §6.4; WCAG 1.3.4 asks
 * for no orientation lock; owner, 2026-12-07). Phones are below the floor either way (PD-5).
 */
// The dialogs (trash viewer, rewind list, shortcuts, game menu, "Why?") open on request, so their
// code loads on the first request and is fetched ahead once the board is idle (bundle headroom,
// 2026-12-10). Nothing is loaded or rendered while no dialog is open.
const loadDialogs = () => import('./Dialogs.tsx');
const DialogsPiece = lazyPiece<ComponentProps<typeof Dialogs>>(() =>
  loadDialogs().then((m) => ({ default: m.Dialogs })),
);
function LazyDialogs(props: ComponentProps<typeof Dialogs>) {
  useEffect(() => {
    const t = window.setTimeout(() => void loadDialogs().catch(() => undefined), 2000);
    return () => window.clearTimeout(t);
  }, []);
  if (!props.dialog || props.dialog.kind === 'leave') return null;
  return (
    <DialogsPiece
      props={props}
      failed={(again) => (
        <Modal title="This did not load" onClose={props.onClose}>
          <LoadFailed text="Your game is still here." onAgain={again} onClose={props.onClose} />
        </Modal>
      )}
    />
  );
}

/**
 * "Leave this game?". Here, not with the other dialogs: leaving must not wait for a file, or fail
 * with it.
 */
function LeaveQuestion({
  words,
  go,
  onClose,
}: {
  words: LeaveWords;
  go: () => void;
  onClose: () => void;
}) {
  return (
    <Modal title={words.title} className="leave" onClose={onClose}>
      <p>{words.body}</p>
      <div className="row end">
        <button type="button" className="btn" onClick={go}>
          {words.go}
        </button>
        <button type="button" className="btn primary" data-autofocus onClick={onClose}>
          {words.stay}
        </button>
      </div>
    </Modal>
  );
}

/**
 * `cover`: playmat mode draws to the screen's edges and keeps its controls inside the insets. `mat`:
 * it is asked for, though it may not fit yet.
 */
function useTabletFit(cover: boolean, mat: boolean) {
  useEffect(() => {
    const meta = document.querySelector<HTMLMetaElement>('meta[name="viewport"]');
    if (!meta) return;
    const base = meta.content;
    const mq = window.matchMedia('(orientation: portrait)');
    // A touch screen (an iPad with a trackpad still has one; a phone is under 700 px).
    const touch = navigator.maxTouchPoints > 0;
    const apply = () => {
      const short = Math.min(window.screen.width, window.screen.height);
      const long = Math.max(window.screen.width, window.screen.height);
      let fit = base;
      if (touch && mq.matches && short >= 700 && short < 968) fit = 'width=1024';
      // Sideways, an iPad mini is a little too low for the mat under Safari's bar and its tabs (612 px
      // of the 625 it takes): laid out this much wider, the page is that much higher too.
      else if (touch && mat && !mq.matches && short >= 700 && short < 800)
        fit = `width=${Math.round(long * 1.06)}`;
      const next = cover ? `${fit}, viewport-fit=cover` : fit;
      if (meta.content !== next) meta.content = next;
    };
    apply();
    mq.addEventListener('change', apply);
    return () => {
      mq.removeEventListener('change', apply);
      meta.content = base;
    };
  }, [cover, mat]);
}

function useViewport() {
  const read = () => ({ w: window.innerWidth, h: window.innerHeight });
  const [vp, setVp] = useState(read);
  useEffect(() => {
    let t: ReturnType<typeof setTimeout> | undefined;
    const on = () => {
      clearTimeout(t);
      t = setTimeout(() => setVp(read()), 100);
    };
    window.addEventListener('resize', on);
    // Safari may change the layout width (the portrait fit above) without a resize event on the
    // window; the visual viewport reports it, and one read after mount catches the first change.
    window.visualViewport?.addEventListener('resize', on);
    on();
    return () => {
      window.removeEventListener('resize', on);
      window.visualViewport?.removeEventListener('resize', on);
      clearTimeout(t);
    };
  }, []);
  return vp;
}

/** Stacked rail: the log rows kept above the coach when it is open or tall (board.md §6.4). */
const STACKED_TICKER = 76;
/** What stays of the open coach, and of Study or Watch, while a card's details need the room. */
const COACH_MIN = 132;
const STUDY_MIN = 260;
/** Watch: its controls, and the latest decision with its reason. */
const WATCH_MIN = 400;

/** The battle whose attack line was last announced (flows F6.1), so it is said once. */
const lastBattleAnnounced: { key: string | null } = { key: null };
function markAnnounced(key: string) {
  lastBattleAnnounced.key = key;
}

/** The decisions whose prompt sits on the board (the Main phase's panel is End turn, in the rail). */
const FLOAT_KINDS = new Set([
  'mulligan',
  'chooseFirst',
  'block',
  'counter',
  'trigger',
  'choose',
  'order',
  'optional',
]);

/** Where focus returns when a dialog, menu or the inspector closes (accessibility §4.3). */
const focusMemory: { el: HTMLElement | null } = { el: null };
const veilFocus = { pending: false };
function markVeilFocus() {
  veilFocus.pending = true;
}
function takeVeilFocus(): boolean {
  const p = veilFocus.pending;
  veilFocus.pending = false;
  return p;
}
function rememberFocus(el: Element | null = document.activeElement) {
  focusMemory.el = el as HTMLElement | null;
}

const isTyping = (el: Element | null) =>
  !!el &&
  (el.tagName === 'INPUT' ||
    el.tagName === 'TEXTAREA' ||
    el.tagName === 'SELECT' ||
    (el as HTMLElement).isContentEditable);

export function Game({
  ctl,
  onNewGame,
  onRematch,
  onHome,
  onReview,
  reviewLabel,
  studyRail,
  midCaption,
  guide,
  practiceSlot,
  friendSlot,
  playmat = false,
  watch,
}: {
  ctl: GameController;
  onNewGame: () => void;
  onRematch: () => void;
  onHome: () => void;
  onReview?: () => void;
  reviewLabel?: string;
  /**
   * Study (learning-ui §4.1): the rail shows this (the explanation and its actions) instead of the
   * log, the coach and the decision panel, beside a read-only restored board.
   */
  studyRail?: React.ReactNode;
  /**
   * Watch the AI (slice 14): the latest move and its reason, shown on the board's midline in
   * place of the opponent's activity and the next-step words. Read on every render.
   */
  midCaption?: () => { move: string; why: string; mine: boolean } | null;
  /**
   * Training (owner, 2026-12-27): the board is always the mat, and what the lesson says is beside or
   * above it, in room taken from the window as a status bar takes it (guide/place.ts).
   */
  guide?: Guide;
  /** Practice from a review, on the side panel: its line above the decision. */
  practiceSlot?: React.ReactNode;
  /**
   * A friend game's banner (friends/FriendBanner.tsx), and its height: in the coach's place, or on the
   * mat at the midline (MatNotes). `text`: what it says now. `closed`: the server has nothing more of
   * this game, so leaving it loses nothing.
   */
  friendSlot?: { node: React.ReactNode; height: number; text: string; closed: boolean };
  /** This screen may use playmat mode (a game: not a lesson, a review or a drill). */
  playmat?: boolean;
  /** Watch the AI on the mat: its plate, and `studyRail` as a drawer that opens over it. */
  watch?: WatchOnMat;
}) {
  useSyncExternalStore(ctl.subscribe, ctl.getVersion);
  useGameSound(ctl);
  useFocusRescue();
  const vp = useViewport();
  const tutorialOn = !!ctl.config.tutorial;
  // Playmat mode: no rail. A panel that lives in the rail (a study panel) keeps it, and so does a window too small for the mat (`L.matFallback`). Watch's panel is a drawer there.
  const matMode = usePlaymatMode();
  /** A game the player plays for themselves: not a lesson, a review or a drill. Leaving it asks. */
  const ownGame = playmat && !studyRail && !tutorialOn;
  const canMat = ownGame || !!guide || (playmat && !!watch);
  // A window too small for the side panel (a phone) is always played on the mat.
  const roomy = useMemo(() => computeLayout(vp.w, vp.h).supported, [vp.w, vp.h]);
  const matSwitch = canMat && roomy && !guide;
  const matWanted = canMat && (matMode || !matSwitch);
  const matControls = useMatControls();
  const Mat = typeof matControls === 'object' ? matControls : null;
  const matMissing = matWanted && matControls === 'failed';
  useEffect(() => {
    if (matWanted) loadMat();
  }, [matWanted]);
  // Said when a load fails, not when the mode is turned on again after one: that tries once more.
  const controlsWere = useRef(matControls);
  useEffect(() => {
    const was = controlsWere.current;
    controlsWere.current = matControls;
    if (matMissing && was !== 'failed')
      ctl.announce('Playmat mode did not load. The normal layout stays.');
  }, [ctl, matMissing, matControls]);
  const { safe, store } = useSafeInsets(vp.w, vp.h);
  const corner = useCloseCorner(vp.w, vp.h);
  const place = guide?.place;
  const guideAt = useMemo(() => place?.(vp.w, vp.h, safe), [place, vp.w, vp.h, safe]);
  const L = useMemo(() => {
    const at =
      matWanted && Mat
        ? Mat.layoutOnMat(vp.w, vp.h, { ...(guideAt?.safe ?? safe), corner })
        : computeLayout(vp.w, vp.h);
    // (A lesson has no side panel to fall back on.)
    return place && !at.mat ? { ...at, supported: false } : at;
  }, [vp.w, vp.h, matWanted, Mat, safe, corner, place, guideAt]);
  const matOn = !!L.mat;
  useTabletFit(matOn, matWanted);
  useInsetProbe(matOn, store);
  const input = useInputKind(matOn);
  // (Off from the start: not until the mat's controls are here.)
  const coachOff = matOn || (matWanted && !Mat && !matMissing);
  useEffect(() => ctl.coach.setOff(coachOff), [ctl, coachOff]);
  const view = ctl.view();
  const me = ctl.me;
  const opp = other(me);
  /** A phone, or a guide with no room for a card: a card's details are a sheet. */
  const small = L.mat?.shape === 'phone';
  const mine = ctl.myDecision();
  const hintsOn = useHintOutlines();
  // Legal moves come from the seat's own actions, limited while veiled (ctl.actions).
  const legal = legalOf({ ...view, actions: ctl.actions() }, mine);
  const names = ctl.names();
  const cards = ctl.cards;
  const decisionKey = `${ctl.session.actionCount}|${view.decision?.kind ?? ''}|${view.decision?.player ?? ''}|${me}|${ctl.landing}`;
  // ---------------- Hands-on table (chores.ts; owner, 2026-12-07) ----------------
  // While steps by hand are pending the board shows the table as it was before them, offers no
  // decision, and the chore bar takes the decision panel's place.
  const handsOn = useHandsOn();
  useEffect(() => {
    ctl.handsOnChanged();
  }, [ctl, handsOn]);
  const choreRun: Chore[] = ctl.choreRun();
  const choring = choreRun.length > 0;
  /** Cards a step of the current run is done on, with the word their tag shows. */
  const choreCards = new Map<string, string>();
  for (const c of choreRun) {
    if (c.kind === 'stand') choreCards.set(c.handle, 'Stand up');
    else if (c.kind === 'turn') choreCards.set(c.handle, 'Turn sideways');
    else if (c.kind === 'donBack') choreCards.set(c.from, 'DON!! back');
    else if (c.kind === 'move' && c.was)
      choreCards.set(c.was.handle, c.to === 'trash' ? 'To trash' : `To ${c.to}`);
  }

  // Transient modes belong to one decision: when the decision changes they reset, except that
  // DON!! mode survives its own gives (board.md §4.2). Kept with their key, derived in render.
  const [ui0, setUi0] = useState<{ key: string; turn: number; ui: UiMode }>({
    key: decisionKey,
    turn: view.turn.number,
    ui: { kind: 'idle' },
  });
  const [st0, setSt0] = useState<{ key: string; s: Staging }>({ key: decisionKey, s: NO_STAGING });
  const [pk0, setPk0] = useState<{ key: string; p: string[] }>({ key: decisionKey, p: [] });
  const [roving, setRoving] = useState<Record<string, number>>({});
  const [dock, setDock] = useState<DockState>({ handle: null, pinned: false, how: 'hover' });
  // The spread (board.md §3.16): the whole hand pulled out, and a look put away to see the board.
  const [handOut0, setHandOut] = useState(false);
  const [lookAway, setLookAway] = useState<string | null>(null);
  // The preview that stays: the card that was clicked (`sel`: kept by its selection, so it goes
  // when the selection does) or asked for (I, Details, a card that cannot act). `dock` above is
  // the passing hover or focus preview, which shows over it and gives way to it again.
  const [kept0, setKept0] = useState<{ handle: string; sel: boolean } | null>(null);
  const [keptFocus, setKeptFocus] = useState(false);
  // The side panel's sections (rail/stack.ts): what the player minimized or removed, the height the
  // card details want. The mat has no side
  // panel: what was put away there is whole here, and nothing here changes it.
  const panelSections = useSections();
  const sections = matOn ? DEFAULT_SECTIONS : panelSections;
  const [detailsWant, setDetailsWant] = useState(0);
  const [dialog, setDialog] = useState<DialogState>(null);
  const leaving = ownGame && !friendSlot?.closed ? leaveWords(ctl.config.mode, view) : null;
  /** Every way out of the game: a running one asks first (leave.ts). */
  const leave = (go: () => void) => {
    if (!leaving) return go();
    if (!dialog) rememberFocus();
    setDialog({ kind: 'leave', go });
  };
  useEffect(() => (leaving ? guardLinks(leave) : undefined));
  // The game ended while it asked: there is nothing left to lose.
  if (dialog?.kind === 'leave' && !leaving) setDialog(null);
  const [why, setWhy] = useState<{ text: string; at: Rect | null } | null>(null);
  /** The mat: whose trash is laid out in the tray. */
  const [trashOf, setTrashOf] = useState<PlayerId | null>(null);
  const [goto, setGotoState] = useState(false);
  // The key handler is re-subscribed after a render, so a fast "G then H" can arrive before it sees the
  // new state: the chord reads the ref, which is set in the same task as the key (M9 WP8, the
  // tutorial-keyboard flake under load).
  const gotoRef = useRef(false);
  const setGoto = (v: boolean) => {
    gotoRef.current = v;
    setGotoState(v);
  };
  const ui: UiMode =
    ui0.key === decisionKey ||
    (ui0.ui.kind === 'don' && legal.give.size > 0 && ui0.turn === view.turn.number)
      ? ui0.ui
      : { kind: 'idle' };
  const staging = st0.key === decisionKey ? st0.s : NO_STAGING;
  const picks = pk0.key === decisionKey ? pk0.p : [];
  const setStaging = (s: Staging) => setSt0({ key: decisionKey, s });
  const setPicks = (p: string[]) => setPk0({ key: decisionKey, p });
  const setUi = (m: UiMode) => {
    setUi0({ key: decisionKey, turn: view.turn.number, ui: m });
    if (m.kind !== 'don') resetDonIntent();
  };

  // Card lookups by handle in the current view.
  const index = new Map<
    string,
    { view: (typeof view.zones)['p1']['hand'][number]; owner: PlayerId; zone: string }
  >();
  for (const p of ['p1', 'p2'] as PlayerId[])
    for (const [zone, list] of Object.entries(view.zones[p]))
      for (const c of list) index.set(c.handle, { view: c, owner: p, zone });
  // Cards this player is looking at through an effect (a deck search, M4a) are named too.
  for (const c of view.looking ?? [])
    index.set(c.handle, { view: c, owner: view.player, zone: 'looking' });
  const cardOf = (h: string) => {
    // The Life card a damage decision is about: it is on no pile yet.
    if (h === 'life') {
      const card = ctl.curtainFor ? undefined : cards.get(ctl.pendingLifeCard() ?? '');
      if (!card) return null;
      const { cost, counter, power } = card;
      return { card, counter, playCost: cost, power, owner: me, zone: 'life' as const };
    }
    const x = index.get(h);
    if (!x) return null;
    const card = x.view.card ? cards.get(x.view.card) : undefined;
    return {
      card,
      // The engine's current Counter (effects give one, e.g. OP18-021's Stages), else the printed one.
      counter: x.view.counter ?? card?.counter ?? null,
      // What playing it from hand costs now: the engine's play cost (OP18-097's discount), else its cost.
      playCost: x.view.playCost ?? x.view.cost ?? card?.cost ?? null,
      power: x.view.power,
      owner: x.owner,
      zone: x.zone,
    };
  };
  const nameOf = (h: string) => cardName(cards, index.get(h)?.view.card);
  const act = (a: Action, intentId?: string) => {
    ctl.act(a, intentId);
  };
  /** Choose or unchoose a card an effect asks for (a click on it, or the move in its preview). */
  const togglePick = (h: string) => {
    const max = view.decision?.max ?? 1;
    setPicks(
      picks.includes(h)
        ? picks.filter((x) => x !== h)
        : picks.length < max
          ? [...picks, h]
          : max === 1
            ? [h]
            : picks,
    );
  };
  /** Start aiming an attack from a card (its bar's Attack, or the move in its preview). */
  const startTarget = (h: string) => {
    setUi({ kind: 'target', attacker: h });
    const first = legal.attacks.get(h)?.[0];
    if (first?.type === 'attack')
      setTimeout(
        () => document.querySelector<HTMLElement>(`[data-handle="${first.target}"]`)?.focus(),
        30,
      );
  };
  const moveHooks = {
    onTarget: startTarget,
    onCount: (h: string) => setUi({ kind: 'count', target: h, n: 1 }),
    onPick: togglePick,
  };

  /** Keep a card's preview open and move focus into it (I, Details, a link in a dialog). */
  const openInspector = (h: string) => {
    if (!cardOf(h)?.card) return;
    if (guide) return guide.read(h);
    // Asked for: the section comes back if it was removed or minimized.
    if (sections.details !== 'open') setSections({ details: 'open' });
    rememberFocus();
    setKept0({ handle: h, sel: false });
    setKeptFocus(true);
  };

  /** Show a card's details under a finger that holds it, or put them away. */
  const showCard = (h: string | null): boolean => {
    if (h !== null && (ctl.curtainFor || !cardOf(h)?.card)) return false;
    if (guide) guide.read(h);
    else {
      if (h) rememberFocus();
      setKept0(h ? { handle: h, sel: false } : null);
      setDock({ handle: null, pinned: false, how: 'hover' });
    }
    return true;
  };

  // Cards an effect is showing this player (a search of the deck's top cards, a choice from a
  // trash).
  const offBoardPicks =
    mine && legal.kind === 'choose'
      ? [...legal.picks.keys()].filter((h) => {
          const z = index.get(h)?.zone;
          return z === 'trash' || z === 'deck';
        })
      : // The mat's bar has no list of names: cards to put in order are laid out, wherever they are.
        // (Effects waiting for their turn have a `#`, and are buttons.)
        mine && matOn && legal.kind === 'order'
        ? legal.order.flatMap((a) =>
            a.type === 'order' && !a.first.includes('#') && index.has(a.first) ? [a.first] : [],
          )
        : [];
  const lookCards = mine
    ? [
        ...(view.looking ?? []).filter((c) => c.card),
        ...offBoardPicks
          .filter((h) => !(view.looking ?? []).some((c) => c.handle === h))
          .map((h) => index.get(h)!.view),
      ]
    : [];
  const lookOn =
    lookCards.length > 0 &&
    !view.result &&
    // (The mat's tray also has the cards to put in order, or on the top or the bottom.)
    (matOn || !view.decision?.options?.length) &&
    (legal.kind === 'choose' || legal.kind === 'order' || legal.kind === 'optional');

  const g: G = {
    ctl,
    view,
    me,
    opp,
    L,
    legal,
    cards,
    names,
    mine,
    ui,
    setUi,
    staging,
    setStaging,
    picks,
    setPicks,
    looked: lookOn ? lookCards : [],
    act,
    cardOf,
    nameOf,
    whyText: (t) => setWhy(t ? { text: t, at: null } : null),
    openInspector,
    showCard,
    onNewGame: () => leave(onNewGame),
    onHome: () => leave(onHome),
    matSwitch,
    matFailed: matMissing,
    onRematch,
    onReview,
    reviewLabel,
    onRewind: () => requestRewind(() => ctl.rewindMove()),
    openRewindList: () => openRewindList(),
    requestRewind: (run) => requestRewind(run),
  };

  // Prompts are on the board, beside the card or zone they concern; the rail keeps the log and
  // End turn (owner, 2026-12-09; D2). A tablet in portrait keeps its panel beside the log.
  // On the mat nothing floats: the bar between the two sides asks everything (mat/MatBar.tsx).
  const floatDec =
    !matOn &&
    !L.rail.stacked &&
    !studyRail &&
    !view.result &&
    !choring &&
    // The new hand after a redraw floats where Keep and Redraw did (owner, 2026-12-14).
    // (The dice are on the board: who won chooses in the panel.)
    (ctl.newHand ||
      (g.mine &&
        (g.ui.kind === 'confirm' ||
          (FLOAT_KINDS.has(g.legal.kind ?? '') &&
            !(view.rolls && g.legal.kind === 'chooseFirst')))));
  g.floating = floatDec;
  // Only the stacked rail still has a tall panel.
  const tall = L.rail.stacked && isTall(g);
  // A decision is owed: the coach waits for it, as it did under the tall panel (board.md §3.13).
  const owed = isTall(g);

  // A pinned inspector whose card left the rendered view (a reveal ended) closes, and focus
  // returns to the hand veil, so the keyboard never dead-ends (review M3-27).
  const faceUp = (h: string) =>
    h === 'life' ? !!cardOf(h) : !ctl.curtainFor && !!index.get(h)?.view.card;
  if (dock.handle !== null && !faceUp(dock.handle))
    setDock({ handle: null, pinned: false, how: 'hover' });
  // The action bar's card: the selection, or the attacker while its attack is aimed and confirmed.
  const barHandle =
    ui.kind === 'selected'
      ? ui.handle
      : ui.kind === 'target' || ui.kind === 'confirm'
        ? ui.attacker
        : null;
  const keptLive = !!kept0 && faceUp(kept0.handle) && (!kept0.sel || barHandle === kept0.handle);
  // On the mat a selected card shows its actions only: with no rail, its preview would cover cards.
  const kept = keptLive && !(matOn && kept0.sel) ? kept0.handle : null;
  // The preview always follows the selection (owner, 2026-12-10): however a card comes to be
  // selected, the preview that stays becomes that card's, whatever was asked for before it, and
  // a passing preview of another card ends (one left by keyboard focus used to stay over it).
  // Closing it holds until the selection changes or Details is asked for.
  const selShown = barHandle !== null && faceUp(barHandle) ? barHandle : null;
  const [selWas, setSelWas] = useState<string | null>(selShown);
  const follow = selWas !== selShown && selShown !== null;
  if (selWas !== selShown) setSelWas(selShown);
  if (follow && dock.handle !== null && dock.handle !== selShown)
    setDock({ handle: null, pinned: false, how: 'hover' });
  if (follow && kept0?.handle !== selShown) setKept0({ handle: selShown, sel: true });
  else if (kept0 && !keptLive) {
    if (!kept0.sel && document.activeElement?.closest('.dock')) markVeilFocus();
    setKept0(null);
  }
  /** What the preview shows: the passing card if there is one, else the kept card. */
  const shown =
    sections.details === 'off'
      ? null
      : dock.handle !== null && faceUp(dock.handle)
        ? dock.handle
        : kept;
  const keptShown = shown !== null && shown === kept;
  /** The mat: Escape closes a card kept open, or shown by the focus, before what is under it. One
   *  under the mouse goes as the mouse does. */
  const closeCard =
    matOn && (kept !== null || (shown !== null && dock.how === 'focus'))
      ? () => {
          setDock({ handle: null, pinned: false, how: 'hover' });
          setKept0(null);
        }
      : null;
  useEffect(() => {
    if (takeVeilFocus()) document.querySelector<HTMLElement>('.hand-veil')?.focus();
  });

  /**
   * Rewind is off while a hotseat hand is veiled or curtained (review M3-04, M3-24), and in
   * hotseat it needs the other player's agreement (flows F11 step 7).
   */
  function requestRewind(run: () => void) {
    if (ctl.config.tutorial) {
      const text = 'Not in the tutorial: use Back to return to the start of the previous step.';
      setWhy({ text, at: null });
      ctl.announce(text);
      return;
    }
    if (!ctl.canRewind()) {
      const text =
        ctl.friend && view.result
          ? 'The game is over.'
          : 'Rewind is unavailable while a hand is hidden.';
      setWhy({ text, at: null });
      ctl.announce(text);
      return;
    }
    if (ctl.hotseat) {
      rememberFocus();
      setDialog({ kind: 'consent', run });
      return;
    }
    run();
  }
  const closeDialog = () => {
    setDialog(null);
    const back = focusMemory.el;
    // After the dialog unmounts: a native dialog's close() moves focus itself (M3-25).
    requestAnimationFrame(() => {
      // Changing the layout from the menu replaced its button.
      const to = back?.isConnected
        ? back
        : back?.title === 'Game menu' && document.querySelector<HTMLElement>('[title="Game menu"]');
      if (to) to.focus();
      else focusDecision();
    });
  };
  /** Watch's panel, over the mat. Closed, it gives the focus back first: a note is then saved. */
  const drawer = matOn && Mat ? watch : undefined;
  const MatHead = Mat?.DrawerHead;
  const openDrawer = (open: boolean, button?: HTMLElement) => {
    if (open) rememberFocus(button);
    else if (document.activeElement?.closest('.mat-drawer'))
      (focusMemory.el?.isConnected
        ? focusMemory.el
        : document.getElementById('reasons-btn')
      )?.focus();
    drawer?.setOpen(open);
  };
  function openDialog(kind: 'menu' | 'matlog', button: HTMLElement) {
    rememberFocus(button);
    // The menu has the switch: what it needs is fetched ahead.
    if (kind === 'menu' && matSwitch && !matWanted) loadMat();
    setDialog({ kind });
  }
  function openRewindList() {
    // A friend is asked to let you go back to your last decision: there is no list to choose from.
    if (ctl.friend) return requestRewind(() => ctl.rewindMove());
    if (!ctl.canRewind()) return requestRewind(() => undefined);
    rememberFocus();
    setDialog({ kind: 'rewind' });
  }

  // ---------------- Decorations (board.md §2.5) ----------------
  const kind = legal.kind;
  const battle = view.battle;
  const counterOpts =
    mine && (kind === 'block' || kind === 'counter') ? counterOptions(g, staging) : null;
  // Staged Counters show on the board at once (flows F6 step 3), from the scratch simulation.
  const stagedPowers = new Map<string, number | null>();
  if (counterOpts && staging.counters.length && ctl.revealed()) {
    const sim = ctl.session.simulate(me, stagedActions(g, staging));
    for (const c of [...sim.view.zones[me].leader, ...sim.view.zones[me].characters])
      stagedPowers.set(c.handle, c.power);
  }
  // Combos your deck can make (train/combos.ts): a deck with none written, hotseat and the
  // tutorial have nothing here. What is ready is read from the player's own view and the engine's
  // own legal actions.
  const myLeaderId = view.zones[me].leader[0]?.card ?? null;
  const comboList = ctl.coach.supported ? combosFor(myLeaderId, ctl.config.myDeck) : [];
  const comboNow = comboList.length > 0 && ctl.revealed() ? combosNow(view, comboList) : [];
  const comboPicked = comboNow.find((c) => c.combo.id === ctl.coach.combo) ?? null;
  // The coach's pick (owner, 2026-12-10): the cards of the hint's next step, and only once a hint
  // was asked for. Every other legal card keeps the quiet outline.
  const pickRefs = ((): string[] => {
    const hint = ctl.coach.hint;
    if (hint.status !== 'ready' || !hint.result || !mine) return [];
    const prog = ctl.coach.hintProgress();
    const step = hint.result.line[prog.done];
    return prog.stale || !step ? [] : stepRefs(step, view);
  })();
  // The card a prompt on the board asks about (an optional effect, a Trigger, an order, a choice).
  const subjectH =
    mine && !view.result && ['optional', 'trigger', 'order', 'choose'].includes(kind ?? '')
      ? (view.decision?.source?.handle ?? null)
      : null;
  if (comboList.length > 0)
    g.combos = {
      now: comboNow,
      plan: turnPlan(myLeaderId, ownTurn(view)),
      turn: ownTurn(view),
      mine: view.turn.activePlayer === me,
    };
  const donMathOn = !matOn && !ctl.hotseat && !ctl.friend && ctl.coach.profile.donMath;
  const donMathTag = (target: string): string | null => {
    const tp = cardOf(target)?.power ?? 0;
    const need = (attacker: string): number | null => {
      const atk = legal.attacks
        .get(attacker)
        ?.find((a) => a.type === 'attack' && a.target === target);
      if (!atk) return null;
      const ap = cardOf(attacker)?.power ?? 0;
      const pv = ctl.session.preview(me, atk);
      // A preview that stops at a [When Attacking] decision does not say how the battle ends.
      const lands =
        pv && !pv.battleUndecided
          ? pv.ko.includes(target) || pv.gameOver || pv.life[opp] < view.zones[opp].life.length
          : ap >= tp;
      return lands || ap >= tp ? Math.max(0, ap - tp) + 1000 : 0;
    };
    if (ui.kind === 'target' || ui.kind === 'confirm') {
      const n = need(ui.attacker);
      return n === null ? null : n > 0 ? `+${n} to stop` : 'fails alone';
    }
    if (ui.kind === 'don' || ui.kind === 'count') {
      const best = [...legal.attacks.keys()]
        .map(need)
        .filter((n): n is number => n !== null && n > 0)
        .sort((a, b) => b - a)[0];
      return best === undefined ? null : `+${best} to stop your best`;
    }
    return null;
  };
  /** The mat: the trash in the tray goes back, and the focus with it. */
  const closeTrash = () => {
    const p = trashOf;
    setTrashOf(null);
    requestAnimationFrame(() =>
      document
        .querySelector<HTMLElement>(`.z.trash[data-zone="${p === me ? 'my-row' : 'opp-row'}"]`)
        ?.focus(),
    );
  };
  /** An Event [Counter] that can be used now; on the mat also before the block, which it then sends. */
  const eventCounter = (h: string): boolean =>
    matOn && Mat ? !!Mat.counterEvent(g, h) : !!legal.activate.get(h)?.length;
  const hasCounterText = (h: string): boolean => {
    const def = cardOf(h)?.card;
    return def?.category === 'Event' && !!def.effectText?.includes('[Counter]');
  };
  const deco = (h: string): CardDeco => {
    const c = index.get(h);
    const out: CardDeco = { chips: [] };
    if (!c) return out;
    if (choring) {
      const word = choreCards.get(h);
      if (word) {
        out.legal = true;
        out.chips!.push({ text: word, tone: 'you' });
      }
      return out;
    }
    if (stagedPowers.has(h) && stagedPowers.get(h) !== c.view.power)
      out.power = stagedPowers.get(h)!;
    const owner = c.owner;
    if (ctl.highlight?.handle === h) out.acting = ctl.highlight.word;
    // A coach "Show" lights the cards of one step of the line (learning-ui §2.3).
    const lit = ctl.coach.shown;
    if (lit?.refs.includes(h)) {
      out.pick = true;
      out.chips!.push({ text: `Step ${lit.step + 1}`, tone: 'pick' });
    } else if (pickRefs.includes(h)) {
      out.pick = true;
      out.chips!.push({ text: pickRefs[0] === h ? 'Coach’s pick' : 'Target', tone: 'pick' });
    }
    if (subjectH === h) out.subject = true;
    if (kind === 'mulligan' && owner === me && c.zone === 'hand') out.legal = true;
    // A combo opened in the coach's Combos tab numbers its cards (D4: nothing is marked unasked).
    if (comboPicked) {
      const at = comboPicked.state.pieces.indexOf(h);
      if (at >= 0) {
        out.selected = true;
        out.chips!.push({
          text: `${at + 1} · ${comboChip(comboPicked.combo, c.view.card)}`,
          tone: 'you',
        });
      }
    }
    if (battle && (battle.attacker === h || battle.target === h || staging.blocker === h))
      out.battle = true;
    if (battle?.attacker === h && !view.result)
      out.chips!.push({ text: '⚔ attacking', tone: 'attack' });
    const isSick =
      !ctl.config.tutorial &&
      c.zone === 'characters' &&
      owner === me &&
      kind === 'main' &&
      !c.view.rested &&
      view.turn.number > 2 &&
      !legal.attacks.has(h);
    // "DON!! math on the board" (learning-ui §2.7, default off): while an attacker is chosen, each
    // legal target says what they need to stop it, from the engine's `preview`; while giving
    // DON!!, their Leader says what stops your strongest attacker.
    if (donMathOn && !view.battle && mine && kind === 'main' && c.owner === opp) {
      const tag = donMathTag(h);
      if (tag) out.chips!.push({ text: tag, tone: 'attack' });
    }
    if (kind === 'main') {
      if (ui.kind === 'target' || ui.kind === 'confirm') {
        const tgts = legal.attacks.get(ui.attacker) ?? [];
        const isT = tgts.some((a) => a.type === 'attack' && a.target === h);
        if (h === ui.attacker) {
          out.selected = true;
          out.chips!.push({ text: '✓ Selected', tone: 'you' });
        } else if (isT) {
          out.legal = true;
          out.glyph = 'target';
          if (ui.kind === 'confirm' && ui.target === h) out.selected = true;
        } else if (c.zone === 'leader' || c.zone === 'characters') out.dim = true;
      } else if (ui.kind === 'don' || ui.kind === 'count') {
        if (legal.give.has(h)) {
          out.legal = true;
          out.glyph = 'don';
        }
      } else {
        if (legal.play.has(h)) {
          out.legal = true;
          out.glyph = 'play';
        } else if (legal.attacks.has(h)) {
          out.legal = true;
          out.glyph = 'attack';
        } else if (legal.activate.has(h)) {
          out.legal = true;
          out.glyph = 'ability';
        }
        if (ui.kind === 'selected' && ui.handle === h) {
          out.selected = true;
          out.chips!.push({ text: '✓ Selected', tone: 'you' });
        }
      }
      if (isSick && !out.selected) out.chips!.push({ text: 'New' });
    }
    if (kind === 'block' && legal.blocks.has(h)) {
      out.legal = true;
      out.glyph = 'block';
      if (staging.blocker === h) {
        out.selected = true;
        out.chips!.push({ text: '✓ Blocking', tone: 'you' });
      }
    }
    if ((kind === 'block' || kind === 'counter') && counterOpts?.has(h) && !ctl.handHidden()) {
      const st = staging.counters.findIndex((x) => x.card === h);
      out.legal = true;
      out.glyph = st >= 0 ? 'pick' : 'play';
      if (st >= 0) {
        out.raised = true;
        out.chips!.push({
          text: `+${num(c.view.counter ?? (c.view.card ? cards.get(c.view.card)?.counter : 0))} ✓`,
          tone: 'you',
        });
        out.extraName = [`staged ${st + 1} of ${staging.counters.length}`];
      }
    }
    if (
      (kind === 'counter' || (matOn && kind === 'block')) &&
      c.owner === me &&
      c.zone === 'hand' &&
      !ctl.handHidden() &&
      eventCounter(h)
    ) {
      out.legal = true;
      out.glyph = 'play';
      if (ui.kind === 'selected' && ui.handle === h) out.selected = true;
    }
    if (kind === 'choose' && legal.picks.has(h)) {
      out.legal = true;
      out.glyph = 'target';
      const k = picks.indexOf(h);
      if (k >= 0) {
        out.selected = true;
        out.chips!.push({ text: `✓ ${k + 1}`, tone: 'you' });
      } else if (view.decision?.purpose === 'characterLimit') {
        // board.md §3.7: the candidates say what happens to them (M3-22).
        out.chips!.push({ text: 'Trash · not a K.O.', tone: 'warn' });
        out.extraName = ['trash to make room, not a K.O.'];
      }
    }
    if (
      kind === 'choose' &&
      !legal.picks.has(h) &&
      (c.zone === 'characters' || c.zone === 'leader')
    )
      out.dim = true;
    return out;
  };

  // ---------------- Card activation ----------------
  const flashWhy = (h: string, text: string) => {
    // (The mat lights what can be tapped, and says nothing about the rest.)
    if (matOn) return ctl.announce(text);
    const el = document.querySelector<HTMLElement>(`[data-handle="${h}"]`);
    const r = el?.getBoundingClientRect();
    setWhy({ text, at: r ? { x: r.x, y: r.y, w: r.width, h: r.height } : null });
    ctl.announce(text);
  };

  /** A lesson's refusal, at the card it was about: what was wrong and what comes first. */
  const showRefusal = (h: string | null) => {
    const text = ctl.config.tutorial?.refusal?.();
    if (!text) return;
    const el =
      (h ? document.querySelector<HTMLElement>(`[data-handle="${h}"]`) : null) ??
      document.getElementById('decision');
    const r = el?.getBoundingClientRect();
    setWhy({ text, at: r ? { x: r.x, y: r.y, w: r.width, h: r.height } : null });
  };
  const refusedN = ctl.refused?.n ?? 0;
  useEffect(() => {
    if (refusedN === 0) return;
    const t = setTimeout(() => showRefusal(ctl.refused?.handle ?? null), 0);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refusedN]);

  const activate = (h: string, viaKey: boolean) => {
    setWhy(null);
    const c = index.get(h);
    if (!c) return;
    // The tutorial teaches one thing at a time: a card that is not lit does nothing but say so
    // ("Not yet. First, …"), and counts as a blocked attempt (WP6, flows F2 step 2).
    if (ctl.config.tutorial && mine) {
      const d = deco(h);
      if (!d.legal && !d.selected) {
        ctl.config.tutorial.onStray?.(h);
        // (A phone's guide has no room for the card beside its words: the press shows the card.)
        if (guide && small) openMenu(h, viaKey);
        else showRefusal(h);
        return;
      }
    }
    if (!mine) {
      openMenu(h, viaKey);
      return;
    }
    if (kind === 'main') {
      if (ui.kind === 'target' || ui.kind === 'confirm') {
        const atk = legal.attacks
          .get(ui.attacker)
          ?.find((a) => a.type === 'attack' && a.target === h);
        if (atk) {
          if (ui.kind === 'confirm' && ui.target === h) act(atk);
          else setUi({ kind: 'confirm', attacker: ui.attacker, target: h });
          return;
        }
        if (h === ui.attacker) {
          setUi({ kind: 'idle' });
          return;
        }
        if (c.owner === opp && (c.zone === 'characters' || c.zone === 'leader')) {
          const r = ctl.session.whyNot(me, { type: 'attack', attacker: ui.attacker, target: h });
          if (r) flashWhy(h, r.text + (r.rule ? ` (${r.rule})` : ''));
          return;
        }
      }
      if (ui.kind === 'don') {
        if (legal.give.has(h)) {
          giveOne(g, h);
          return;
        }
        setUi({ kind: 'idle' });
      }
      // A click on a card that can act selects it and shows its action bar (PD-9): Attack is one
      // of its buttons, and a line drawn from the card to a target is the other way in.
      if (
        c.owner === me &&
        (c.zone === 'hand' ||
          legal.give.has(h) ||
          legal.attacks.has(h) ||
          legal.activate.has(h) ||
          activateAbilities(c.view.card).length > 0)
      ) {
        // Its actions appear on the card itself (the action bar); the detail view is one of them.
        rememberFocus();
        if (matOn) {
          // The bar asks at once: an attacker's target, or the card's own effect. A card that can do
          // neither is only shown; DON!! are given from their pile.
          if (c.zone !== 'hand' && legal.attacks.has(h)) setUi({ kind: 'target', attacker: h });
          else if (c.zone === 'hand' || legal.activate.has(h))
            setUi(
              ui.kind === 'selected' && ui.handle === h
                ? { kind: 'idle' }
                : { kind: 'selected', handle: h },
            );
          else openMenu(h, viaKey);
          return;
        }
        setUi({ kind: 'selected', handle: h });
        // Its preview stays while it is selected (owner, 2026-11-30).
        setKept0({ handle: h, sel: true });
        setKeptFocus(false);
        return;
      }
    }
    if (kind === 'block' && legal.blocks.has(h)) {
      setStaging({ ...staging, blocker: staging.blocker === h ? null : h });
      return;
    }
    if ((kind === 'block' || kind === 'counter') && counterOpts?.has(h) && !ctl.handHidden()) {
      toggleCounter(g, h);
      return;
    }
    // An Event [Counter] in hand during the Counter Step: select it; its bar activates it.
    if (
      (kind === 'counter' || (matOn && kind === 'block')) &&
      c.owner === me &&
      c.zone === 'hand' &&
      !ctl.handHidden() &&
      // (On the mat one that cannot be used is selected too: the bar says why.)
      (eventCounter(h) || (matOn && hasCounterText(h)))
    ) {
      setUi(
        ui.kind === 'selected' && ui.handle === h
          ? { kind: 'idle' }
          : { kind: 'selected', handle: h },
      );
      return;
    }
    if (kind === 'choose' && legal.picks.has(h)) {
      togglePick(h);
      return;
    }
    if (matOn && kind === 'order' && legal.order.some((a) => a.type === 'order' && a.first === h)) {
      setPicks(picks.includes(h) ? picks.filter((x) => x !== h) : [...picks, h]);
      return;
    }
    openMenu(h, viaKey);
  };

  const openMenu = (h: string, viaKey: boolean) => {
    // (A lesson's guide shows every card that is tapped, but for a phone's, which would cover the
    // cards at every move: there it is one that has nothing to do, as in a game.)
    if (guide) return small ? guide.read(h) : undefined;
    const c = index.get(h);
    if (!c) return;
    // Any face-up card: its detail view; a face-down card has nothing to show. (A card of yours
    // that could act in your Main phase gets the action bar instead, board.md §4.2.)
    if (!c.view.card) return;
    rememberFocus();
    setKept0({ handle: h, sel: false });
    // From the keyboard, focus moves into the preview so it is read; a click leaves focus alone.
    if (viaKey) setKeptFocus(true);
  };

  // ---------------- Keyboard (accessibility.md §3) ----------------
  const focusZone = (z: ZoneKey, near?: DOMRect) => {
    const items = [...document.querySelectorAll<HTMLElement>(`[data-zone="${z}"][data-item]`)];
    if (!items.length) return;
    let best = items[Math.min(roving[z] ?? 0, items.length - 1)]!;
    if (near) {
      const cx = near.x + near.width / 2;
      best = items.reduce((a, b) => {
        const ra = a.getBoundingClientRect();
        const rb = b.getBoundingClientRect();
        return Math.abs(rb.x + rb.width / 2 - cx) < Math.abs(ra.x + ra.width / 2 - cx) ? b : a;
      });
    }
    best.focus();
  };

  const focusDecision = () => {
    // During the attack confirm the battle maths is the Confirm button's description.
    // A lesson's words are the decision's text: P lands there (flows F2, WP6).
    (
      document.getElementById('confirm-attack') ??
      document.querySelector<HTMLElement>('.guide .g-text') ??
      document.getElementById('decision-title')
    )?.focus();
  };

  const onKey = (e: KeyboardEvent) => {
    const t = e.target as HTMLElement | null;
    if (isTyping(t)) return;
    if (dialog) return; // dialogs handle their own keys
    // Hands-on table: D does every step left; Enter (off a button) does the step in hand.
    if (ctl.pendingChores().length > 0 && !e.metaKey && !e.ctrlKey && !e.altKey) {
      if (e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        ctl.doAllChores();
        return;
      }
      if (e.key === 'Enter' && !t?.closest('button, a, [role="menuitem"]')) {
        e.preventDefault();
        ctl.doChore();
        return;
      }
    }
    if (t?.closest('.dock')) return; // so does the kept preview
    if (ctl.curtainFor) {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        ctl.liftCurtain();
      }
      return;
    }
    // Hold R to see your hand (hotseat defence) overrides R everywhere while it applies.
    if (ctl.hotseat && ctl.handVeil === 'click' && (e.key === 'r' || e.key === 'R')) {
      e.preventDefault();
      ctl.showHand();
      return;
    }
    if (ctl.hotseat && ctl.handVeil === 'hold' && (e.key === 'r' || e.key === 'R')) {
      e.preventDefault();
      ctl.setReveal(true);
      return;
    }
    if (ctl.hotseat && ctl.handVeil === 'click' && e.key === ' ' && !t?.closest('button')) {
      e.preventDefault();
      ctl.showHand();
      return;
    }
    const inBoard = !!t?.closest('.board');
    // (The mat's plate has some of the decision's buttons.)
    // (≡ is none of them, there as in the rail's header: a letter on it does nothing.)
    const inDecision =
      !!t?.closest('#decision, .rail-rest, .mat-drawer, .guide') && !t.closest('.mat-menu');
    const scoped = inBoard || inDecision || t === document.body || !t;
    const zoneEl = t?.closest<HTMLElement>('[data-zone]');
    const zone = (t?.dataset.zone ?? zoneEl?.dataset.zone) as ZoneKey | undefined;
    const key = e.key;

    if (gotoRef.current) {
      e.preventDefault();
      setGoto(false);
      const map: Record<string, ZoneKey | 'decision' | 'log'> = {
        h: 'hand',
        c: 'my-chars',
        l: 'my-row',
        s: 'my-row',
        d: 'my-row',
        n: 'my-row',
        k: 'my-row',
        t: 'my-row',
        f: 'my-row',
        C: 'opp-chars',
        L: 'opp-row',
        S: 'opp-row',
        D: 'opp-row',
        N: 'opp-row',
        K: 'opp-row',
        T: 'opp-row',
        F: 'opp-row',
        H: 'opp-id',
        m: 'mid',
        p: 'decision',
        b: 'decision',
        g: 'log',
      };
      const dest = map[key];
      if (dest === 'decision') focusDecision();
      else if (dest === 'log') document.querySelector<HTMLElement>('.log-list')?.focus();
      else if (dest) focusZone(dest);
      return;
    }

    // Arrows inside a board zone (roving tabindex).
    if (
      inBoard &&
      zone &&
      ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(key)
    ) {
      e.preventDefault();
      // Target mode cycles legal targets only (accessibility §3.5).
      if (
        (ui.kind === 'target' || ui.kind === 'confirm') &&
        (key === 'ArrowLeft' || key === 'ArrowRight')
      ) {
        const tg = (legal.attacks.get(ui.attacker) ?? []).map((a) =>
          a.type === 'attack' ? a.target : '',
        );
        const cur = tg.indexOf(t?.dataset.handle ?? '');
        const next =
          tg[
            (cur +
              (key === 'ArrowRight' ? 1 : tg.length - 1) +
              (cur < 0 && key === 'ArrowRight' ? 0 : 0)) %
              tg.length
          ];
        if (next) document.querySelector<HTMLElement>(`[data-handle="${next}"]`)?.focus();
        return;
      }
      const items = [
        ...document.querySelectorAll<HTMLElement>(`[data-zone="${zone}"][data-item]`),
      ].sort((a, b) => Number(a.dataset.item) - Number(b.dataset.item));
      const i = items.findIndex((x) => x === t);
      if (key === 'ArrowLeft' && i > 0) items[i - 1]!.focus();
      if (key === 'ArrowRight' && i < items.length - 1) items[i + 1]!.focus();
      if (key === 'Home') items[0]?.focus();
      if (key === 'End') items.at(-1)?.focus();
      if (key === 'ArrowUp' || key === 'ArrowDown') {
        const zi = ZONE_ORDER.indexOf(zone);
        const nz = ZONE_ORDER[zi + (key === 'ArrowUp' ? -1 : 1)];
        if (nz) focusZone(nz, t!.getBoundingClientRect());
      }
      return;
    }

    if (key === 'Escape') {
      // A hint that is thinking stops, and one the player is reading goes away (flows F9, WP4).
      const co = ctl.coach;
      if (
        co.hint.status !== 'idle' &&
        (co.hint.status !== 'ready' || !!t?.closest('[data-hint]')) &&
        !(mine && ui.kind !== 'idle')
      ) {
        e.preventDefault();
        co.discardHint();
        return;
      }
      e.preventDefault();
      if (trashOf) {
        if (closeCard) closeCard();
        else closeTrash();
        return;
      }
      if (why) setWhy(null);
      // On the mat the note and the preview lie over the board: one thing at a time, the topmost first.
      if (matOn && why) return;
      if (closeCard) {
        closeCard();
        return;
      }
      if (handOut0) {
        setHandOut(false);
        return;
      }
      if (
        mine &&
        (kind === 'block' || kind === 'counter') &&
        (staging.counters.length || staging.blocker)
      )
        setStaging(NO_STAGING);
      else if (mine && (kind === 'choose' || kind === 'order') && picks.length) setPicks([]);
      else if (ui.kind === 'confirm') {
        setUi({ kind: 'target', attacker: ui.attacker });
        document.querySelector<HTMLElement>(`[data-handle="${ui.target}"]`)?.focus();
      } else if (ui.kind !== 'idle') {
        const back = ui.kind === 'target' ? ui.attacker : ui.kind === 'selected' ? ui.handle : null;
        setUi({ kind: 'idle' });
        if (back) document.querySelector<HTMLElement>(`[data-handle="${back}"]`)?.focus();
      } else if (dock.handle || kept0) {
        setDock({ handle: null, pinned: false, how: 'hover' });
        setKept0(null);
      }
      return;
    }

    // The coach keys (accessibility §3.12): L reveals the next lethal tier, C opens or closes the
    // coach. They work wherever focus is, except in a text field (handled above). Playmat mode has no
    // coach, nor has the moment before its controls are here.
    if (
      !coachOff &&
      !e.altKey &&
      !e.ctrlKey &&
      !e.metaKey &&
      !ctl.hotseat &&
      !ctl.friend &&
      !ctl.readOnly &&
      !ctl.config.tutorial &&
      (key === 'l' || key === 'L' || key === 'c' || key === 'C' || key === 'h' || key === 'H')
    ) {
      e.preventDefault();
      if (key === 'h' || key === 'H') ctl.coach.askHint();
      else if (key === 'l' || key === 'L') ctl.coach.press(owed);
      else if (owed && ctl.coach.supported)
        // L-SR2: say why nothing opened (the tall decision panel owns the rail).
        ctl.announce(
          'The coach opens when this decision is done. Finish or cancel it, then press C.',
        );
      else if (sections.coach === 'off') {
        setSections({ coach: 'open' });
        ctl.coach.setProfile({ expanded: true });
      } else ctl.coach.toggle();
      return;
    }

    if (!scoped || e.altKey || e.ctrlKey || e.metaKey) {
      // Ctrl/Cmd+Z: alias for Rewind where the browser lets the page receive it.
      if ((e.ctrlKey || e.metaKey) && (key === 'z' || key === 'Z') && scoped && !e.shiftKey) {
        e.preventDefault();
        requestRewind(() => ctl.rewindMove());
      }
      return;
    }

    const focusedHandle = t?.dataset.handle ?? null;

    // V: pull the whole hand out into the middle, or put it back (board.md §3.16).
    if ((key === 'v' || key === 'V') && !matOn && !ctl.readOnly && !ctl.handHidden()) {
      e.preventDefault();
      setHandOut(!handOut0);
      return;
    }

    // Decision-scoped letters (accessibility §3.15 item 7) override board letters.
    if (mine && kind === 'mulligan' && (key === 'k' || key === 'K' || key === 'r' || key === 'R')) {
      e.preventDefault();
      const a = legal.mulligan.find(
        (x) => x.type === 'mulligan' && x.redraw === (key.toLowerCase() === 'r'),
      );
      if (a) act(a);
      return;
    }
    if (mine && kind === 'chooseFirst' && (key === '1' || key === '2')) {
      e.preventDefault();
      const a = legal.chooseFirst.find(
        (x) => x.type === 'chooseFirst' && x.goFirst === (key === '1'),
      );
      if (a) act(a);
      return;
    }

    // Enter on a card you have already chosen confirms a complete choice, as "Done Enter" says:
    // after a click the focus is on that card, and Enter used to take it back. Space still does.
    if (key === 'Enter' && inBoard && focusedHandle && mine && kind === 'choose') {
      const done = picks.includes(focusedHandle) ? document.getElementById('choose-done') : null;
      if (done && done.getAttribute('aria-disabled') !== 'true') {
        e.preventDefault();
        done.click();
        return;
      }
    }
    if ((key === 'Enter' || key === ' ') && inBoard && focusedHandle) {
      e.preventDefault();
      activate(focusedHandle, true);
      return;
    }
    if (key === 'Enter' && !inBoard && !t?.closest('button')) {
      // Enter commits the primary only when it is a safe commit (never "Take the hit", C8).
      const id = primaryEnterId(g);
      if (id) {
        e.preventDefault();
        document.getElementById(id)?.click();
      }
      return;
    }
    if (key === 'Enter' && inBoard && !focusedHandle) return;

    // A letter shown on the selected card's bar ("Play P") works wherever the focus is: the bar's
    // own handler only hears keys while focus is inside it, and P then went to the panel instead.
    // Not E: off the bar it is End turn, and the bar's "Activate E" must not take that over.
    if (/^[a-df-z]$/i.test(key)) {
      const item = document.querySelector<HTMLElement>(
        `.actionbar [role="menuitem"][aria-keyshortcuts="${key.toUpperCase()}"]:not([aria-disabled="true"])`,
      );
      if (item && !item.contains(t)) {
        e.preventDefault();
        item.click();
        return;
      }
    }

    // The mat's bar has "Play" for the card that is picked up.
    if (matOn && (key === 'p' || key === 'P')) {
      const play = document.querySelector<HTMLElement>('.bar-btns [aria-keyshortcuts="P"]');
      if (play) {
        e.preventDefault();
        play.click();
        return;
      }
    }

    // A friend game has no AI to skip, pause, pace or explain.
    if (ctl.friend && 'sSkK.[]wW'.includes(key)) return;
    switch (key) {
      case 'p':
      case 'P':
        e.preventDefault();
        focusDecision();
        return;
      case 'g':
      case 'G':
        e.preventDefault();
        setGoto(true);
        return;
      case 'e':
      case 'E':
        // The key waits when the mat's button does.
        if (matOn && Mat && Mat.endTurnWaits(g, choring)) return;
        if (mine && kind === 'main' && legal.endTurn) {
          e.preventDefault();
          act(legal.endTurn);
        } else if (mine && kind === 'main') ctl.config.tutorial?.onStray?.(null);
        return;
      case 'a':
      case 'A':
        if (focusedHandle && mine && kind === 'main') {
          e.preventDefault();
          if (legal.attacks.has(focusedHandle)) {
            setUi({ kind: 'target', attacker: focusedHandle });
            const first = legal.attacks.get(focusedHandle)![0];
            if (first?.type === 'attack')
              setTimeout(
                () =>
                  document.querySelector<HTMLElement>(`[data-handle="${first.target}"]`)?.focus(),
                30,
              );
          } else {
            const r = ctl.session.whyNot(me, {
              type: 'attack',
              attacker: focusedHandle,
              target: view.zones[opp].leader[0]!.handle,
            });
            if (r) flashWhy(focusedHandle, `${nameOf(focusedHandle)} can’t attack: ${r.text}`);
          }
        }
        return;
      case '+':
      case '=':
        if (focusedHandle && mine && kind === 'main') {
          e.preventDefault();
          if (legal.give.has(focusedHandle)) {
            rememberFocus(t);
            setUi({ kind: 'count', target: focusedHandle, n: 1 });
          } else {
            const r = ctl.session.whyNot(me, { type: 'giveDon', target: focusedHandle });
            if (r) flashWhy(focusedHandle, r.text);
          }
        }
        return;
      case 'i':
      case 'I':
        if (focusedHandle && index.get(focusedHandle)?.view.card) {
          e.preventDefault();
          openInspector(focusedHandle);
        }
        return;
      case 'u':
        e.preventDefault();
        requestRewind(() => ctl.rewindMove());
        return;
      case 'U':
        e.preventDefault();
        requestRewind(() => ctl.backToMyLastDecision());
        return;
      case 'r':
      case 'R':
        e.preventDefault();
        openRewindList();
        return;
      case 's':
      case 'S':
        if (ctl.held()) ctl.dice!.hurry();
        else if (!ctl.hotseat && (ctl.watching || view.turn.activePlayer !== me)) {
          e.preventDefault();
          ctl.skip();
        }
        return;
      case 'k':
      case 'K':
        e.preventDefault();
        ctl.togglePause();
        return;
      case '.':
        e.preventDefault();
        // Watch the AI: the key works at any pace, like its button (it stops the game at each move).
        if (drawer) Mat!.watchNext(ctl, drawer.playback);
        else if (ctl.config.mode === 'watch' && ctl.speed !== 'step') ctl.setSpeed('step');
        else ctl.nextMove();
        return;
      case '[':
      case ']': {
        e.preventDefault();
        const order = ['step', 0.5, 1, 2, 4] as const;
        const i = order.indexOf(ctl.speed);
        const n = order[Math.max(0, Math.min(order.length - 1, i + (key === ']' ? 1 : -1)))]!;
        ctl.setSpeed(n);
        ctl.announce(`Speed ${n === 'step' ? 'Step' : `${n}×`}.`);
        return;
      }
      case 'q':
      case 'Q': {
        e.preventDefault();
        const phase = view.battle
          ? `battle, ${view.turn.battleStep ?? ''} step`
          : `${view.turn.activePlayer === me ? 'your' : 'opponent’s'} ${view.turn.phase} phase${ctl.readOnly ? ', read-only' : ''}`;
        ctl.announce(
          statusSummary(view, names, phase) +
            (ctl.readOnly ? ' Read-only: nothing here is played.' : ''),
        );
        return;
      }
      case '?':
        e.preventDefault();
        rememberFocus(t);
        setDialog({ kind: 'shortcuts' });
        return;
      case 'w':
      case 'W': {
        // "Why?" for the AI's last move with a choice (flows F10).
        if (matOn || ctl.hotseat) return;
        e.preventDefault();
        const i = ctl.lastWhy();
        if (i === null) ctl.announce('No AI move to explain yet.');
        else {
          rememberFocus(t);
          setDialog({ kind: 'why', index: i });
        }
        return;
      }
      case 'M':
      case 'm':
        e.preventDefault();
        focusDecision();
        return;
      default:
        return;
    }
  };
  // Re-subscribed every render, so the handler always sees the current state.
  useEffect(() => {
    const down = (e: KeyboardEvent) => onKey(e);
    const up = (e: KeyboardEvent) => {
      if (e.key === 'r' || e.key === 'R') ctl.setReveal(false);
    };
    // A reveal never sticks: losing the window ends it (review M3-13).
    const hide = () => ctl.endReveal();
    const vis = () => document.visibilityState !== 'visible' && hide();
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    window.addEventListener('blur', hide);
    document.addEventListener('visibilitychange', vis);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
      window.removeEventListener('blur', hide);
      document.removeEventListener('visibilitychange', vis);
    };
  });

  // Focus moves to the decision when one arrives (accessibility §3.2).
  const focusSignal = ctl.focusDecision;

  // flows F6.1: when you are attacked, say the attack and the maths once, assertively (M3-08).
  const battleKey =
    mine && (kind === 'block' || kind === 'counter') && view.battle
      ? `${view.turn.number}|${view.battle.attacker}|${view.battle.target}`
      : null;
  useEffect(() => {
    if (!battleKey || battleKey === lastBattleAnnounced.key) return;
    markAnnounced(battleKey);
    const b = view.battle!;
    const n = defenceNumbers(g, NO_STAGING);
    const target = n.leader ? 'your Leader' : nameOf(b.target);
    const opts = ctl.revealed() ? counterOptions(g, NO_STAGING) : new Map();
    const worth = [...opts.keys()].reduce((t, h) => t + (cardOf(h)?.counter ?? 0), 0);
    const hand = ctl.revealed()
      ? opts.size === 0
        ? ' You have no Counter cards.'
        : ` You have ${opts.size} Counter ${opts.size === 1 ? 'card' : 'cards'} worth ${worth}.`
      : '';
    ctl.alert(
      `${nameOf(b.attacker)} attacks ${target}. ${nameOf(b.attacker)} ${n.ap}, ${target} ${n.tp}. ${!n.known ? 'The result can’t be worked out here.' : n.hits ? `You need ${n.need} to stop it.` : 'It fails as things stand.'}${n.known || kind === 'counter' ? hand : ''} Plan your defense.`,
    );
  });

  // The attack confirm opens with focus on "Confirm attack" (L-SR1 round 2): a native button, so
  // Enter attacks in browse and focus mode alike, and its description speaks the battle maths
  // (M3 pass F4). It never depends on how a screen reader clicks a heading.
  const confirmKey = ui.kind === 'confirm' ? `${ui.attacker}>${ui.target}` : null;
  useEffect(() => {
    if (!confirmKey) return;
    const t = setTimeout(() => document.getElementById('confirm-attack')?.focus(), 30);
    return () => clearTimeout(t);
  }, [confirmKey]);

  // Why-not popovers fade after 4 s (flows G4).
  useEffect(() => {
    if (!why) return;
    // A lesson's refusal says what comes first: longer to read, so it stays longer.
    const t = setTimeout(() => setWhy(null), Math.max(4000, why.text.length * 70));
    return () => clearTimeout(t);
  }, [why]);
  useEffect(() => {
    if (!ctl.toast) return;
    const t = setTimeout(() => ctl.clearToast(), 5000);
    return () => clearTimeout(t);
  }, [ctl, ctl.toast]);

  // ---------------- Drag and drop (board.md §4.3, M11) ----------------
  // An accelerator over the click flow: the same legal actions, the same confirm steps.
  const [boardEl, setBoardEl] = useState<HTMLDivElement | null>(null);
  const choreDrag = (t: HTMLElement): DragSource | null => {
    const c = choreRun[0];
    if (!c || !boardEl) return null;
    const zoneRect = (z: string): Rect | null =>
      z === 'trash'
        ? L.me.trash
        : z === 'hand'
          ? L.hand
          : z === 'deck'
            ? L.me.deck
            : z === 'life'
              ? L.me.life
              : z === 'costArea'
                ? L.me.cost
                : z === 'donDeck'
                  ? L.me.donDeck
                  : null;
    const label: Record<string, string> = {
      trash: 'Trash',
      hand: 'To hand',
      deck: 'To deck',
      life: 'To Life',
      costArea: c.kind === 'donBack' ? 'DON!! back' : 'Place DON!!',
      donDeck: 'DON!! deck',
    };
    const zones = choreZones(c);
    const spotFor = (id: number): DropSpot | null => {
      const rect = zoneRect(zones.to);
      if (!rect) return null;
      return {
        key: `chore-${id}`,
        rect,
        ...(zones.to === 'trash' ? { land: rect } : {}),
        label: label[zones.to] ?? 'Here',
        tone: zones.to === 'costArea' ? 'don' : 'play',
        // A drag carries every DON!! the step has left; a card is one card.
        drop: () => {
          const k = choreRun.find((x) => x.id === id)?.kind;
          ctl.doChore(id, k === 'placeDon' || k === 'donBack');
        },
      };
    };
    // A card of the run (to stand up, to move, or the card whose DON!! comes back).
    const cardEl = t.closest<HTMLElement>('.bc[data-handle]');
    const h = cardEl?.dataset.handle ?? null;
    const zid = t.closest<HTMLElement>('[data-zid]')?.dataset.zid ?? null;
    for (const x of choreRun) {
      if (x.kind === 'stand' || x.kind === 'turn' || x.kind === 'restDon' || x.kind === 'standDon')
        return null; // clicks and sweeps, not drags
      if (x.kind === 'donBack' && h === x.from) {
        const spot = spotFor(x.id);
        return spot ? { kind: 'don', el: null, spots: [spot] } : null;
      }
      if (x.kind === 'move' && x.was && h === x.was.handle && cardEl) {
        const spot = spotFor(x.id);
        return spot ? { kind: 'play', el: cardEl, spots: [spot] } : null;
      }
      const from = choreZones(x).from;
      if (from && zid === from) {
        const spot = spotFor(x.id);
        if (!spot) return null;
        if (from === 'donDeck') return { kind: 'don', el: null, spots: [spot] };
        const pile = t.closest<HTMLElement>(`[data-zid="${from}"]`);
        return { kind: 'play', el: pile, spots: [spot] };
      }
    }
    return null;
  };
  /** Why this card has nowhere to go now, in a line (slice 6: a refused drag says why). */
  const whyCant = (h: string): string => {
    const c = index.get(h);
    if (!c) return 'Not there';
    const name = c.zone === 'leader' && c.owner === me ? 'Your Leader' : nameOf(h);
    if (c.owner !== me) return 'That is the opponent’s card: it stays on their side.';
    if (choring) return 'Finish the step by hand first.';
    if (!mine) return 'Not your move yet: the opponent is deciding.';
    if (kind === 'main') {
      if (c.zone === 'hand') {
        const r = ctl.session.whyNot(me, { type: 'playCard', card: h });
        if (r) return `Can’t play ${name}: ${r.text}`;
      }
      if (c.zone === 'characters' || c.zone === 'leader') {
        const target = view.zones[opp].leader[0]?.handle;
        const r = target ? ctl.session.whyNot(me, { type: 'attack', attacker: h, target }) : null;
        if (r) return `${name} can’t attack: ${r.text}`;
      }
      if (c.zone === 'stage') return `${name} is a Stage: it stays in its place.`;
    }
    return `${name} has nowhere to go now.`;
  };
  /** Any face-up card can be picked up; with nowhere to go it springs back and says why. */
  const liftOnly = (t: HTMLElement): DragSource | null => {
    if (dialog || ctl.config.tutorial) return null;
    const el = t.closest<HTMLElement>('.bc[data-handle]');
    const h = el?.dataset.handle;
    if (!el || !h || !index.get(h)?.view.card) return null;
    if (el.closest('.spread') || el.classList.contains('veiled')) return null;
    return { kind: 'play', el, spots: [], onRefused: () => flashWhy(h, whyCant(h)) };
  };
  const dragSourceOf = (t: HTMLElement, at: { x: number; y: number }): DragSource | null =>
    legalDragOf(t, at) ?? liftOnly(t);
  const legalDragOf = (t: HTMLElement, at: { x: number; y: number }): DragSource | null => {
    if (choring) return dialog ? null : choreDrag(t);
    if (!mine || dialog) return null;
    // Two more drags move your own card on your own side (PD-9, slice 2). A card an effect has
    // you trash goes to your trash pile; a Life card you may keep goes to your hand.
    if (kind === 'choose' && ctl.revealed()) {
      const el = t.closest<HTMLElement>('.bc[data-handle]');
      const h = el?.dataset.handle;
      const c = h ? index.get(h) : undefined;
      const d = view.decision;
      // The engine's prompt names where the cards go; only "trash" has a pile to drop on.
      if (
        !el ||
        !h ||
        !c ||
        c.owner !== me ||
        !legal.picks.has(h) ||
        !(d?.purpose === 'characterLimit' || /\btrash/i.test(d?.prompt ?? ''))
      )
        return null;
      const max = d?.max ?? 1;
      return {
        kind: 'play',
        el,
        spots: [
          {
            key: 'trash',
            rect: L.me.trash,
            land: L.me.trash,
            label: 'Trash',
            sub: max === 1 ? 'drop to confirm' : `${picks.length} of ${max} chosen`,
            tone: 'play',
            drop: () => {
              if (max === 1) commitPicks(g, [h]);
              else if (!picks.includes(h) && picks.length < max) {
                const next = [...picks, h];
                // The last card dropped completes the choice, so the drop is the confirm.
                if (next.length === max) commitPicks(g, next);
                else setPicks(next);
              }
            },
          },
        ],
      };
    }
    if (kind === 'trigger' && ctl.revealed()) {
      const el = t.closest<HTMLElement>('[data-zid="life"]');
      const toHand = legal.triggers.find((a) => a.type === 'trigger' && !a.activate);
      if (!el || !toHand) return null;
      return {
        kind: 'play',
        el,
        spots: [
          {
            key: 'hand',
            rect: L.hand,
            label: 'Add to hand',
            tone: 'play',
            drop: () => act(toHand),
          },
        ],
      };
    }
    // A Counter card dragged onto the card being defended is added to the defence (staged, like a
    // tap): any number of them, one drop each. Nothing is played until the defence is confirmed.
    if ((kind === 'block' || kind === 'counter') && counterOpts && !ctl.handHidden()) {
      const el = t.closest<HTMLElement>('.bc[data-handle]');
      const h = el?.dataset.handle;
      const defended = defendingTarget(g, staging);
      const box = boardEl?.getBoundingClientRect();
      const r = boardEl?.querySelector(`[data-handle="${defended}"]`)?.getBoundingClientRect();
      if (!el || !h || !box || !r || !counterOpts.has(h)) return null;
      if (staging.counters.some((c) => c.card === h)) return null;
      return {
        kind: 'play',
        el,
        spots: [
          {
            key: 'defend',
            rect: { x: r.x - box.x, y: r.y - box.y, w: r.width, h: r.height },
            label: `Counter +${num(cardOf(h)?.counter ?? 0)}`,
            sub: 'drop to add',
            tone: 'play',
            handle: defended,
            drop: () => toggleCounter(g, h),
          },
        ],
      };
    }
    if (kind !== 'main') return null;
    if (ui.kind === 'count') return null;
    const board = boardEl;
    if (!board) return null;
    const o = board.getBoundingClientRect();
    const rectOf = (h: string): Rect | null => {
      const r = board.querySelector(`[data-handle="${h}"]`)?.getBoundingClientRect();
      return r && r.width ? { x: r.x - o.x, y: r.y - o.y, w: r.width, h: r.height } : null;
    };
    const cardEl = t.closest<HTMLElement>('.bc[data-handle]');
    if (cardEl) {
      const h = cardEl.dataset.handle!;
      const c = index.get(h);
      const play = legal.play.get(h);
      if (c && play && c.zone === 'hand') {
        const def = c.view.card ? cards.get(c.view.card) : undefined;
        const cost = c.view.cost ?? def?.cost ?? 0;
        // Rows arrangement: the span of the five Character slots.
        const first = L.me.chars[0]!;
        const last = L.me.chars[4]!;
        const span = { x: first.x, y: first.y, w: last.x + last.w - first.x, h: first.h };
        const area = def?.category === 'Stage' ? L.me.stage : (L.me.charArea ?? span);
        // Where the card will really go: the Stage slot, or the empty Character slot nearest the
        // centre (board.md §3.7), at the size of a card on the field. An Event has no place.
        const taken = ctl.characterSlots(me);
        const free = FILL_ORDER.find((i) => !taken.includes(i));
        const slot =
          def?.category === 'Stage'
            ? L.me.stage
            : def?.category === 'Character' && free !== undefined
              ? L.me.chars[free]
              : undefined;
        // (The Leader's rect gives the size; a rested Leader is turned, so its sides swap.)
        const lr = rectOf(view.zones[me].leader[0]?.handle ?? '');
        const fw = lr ? Math.min(lr.w, lr.h) : 0;
        const fh = lr ? Math.max(lr.w, lr.h) : 0;
        const mine = view.zones[me].characters.map((x) => x.rested);
        const land = matOn
          ? def?.category === 'Character' && mine.length < 5
            ? Mat?.charRow(L.me.charArea!, L.card, [...mine, false]).at(-1)
            : def?.category === 'Stage'
              ? L.me.stage
              : undefined
          : slot && lr
            ? { x: slot.x + slot.w / 2 - fw / 2, y: slot.y + slot.h / 2 - fh / 2, w: fw, h: fh }
            : undefined;
        return {
          kind: 'play',
          el: cardEl,
          spots: [
            {
              // (Your Characters make room for it.)
              key: def?.category === 'Character' ? 'chars' : 'play',
              rect: area,
              land,
              into: land ? 'card' : undefined,
              label: def?.category === 'Character' ? 'Play here' : `Play ${def?.category ?? ''}`,
              sub: `rest ${Math.max(0, cost)} DON!!`,
              tone: 'play',
              drop: () => confirmWaste(g, h, play, () => act(play)),
            },
          ],
        };
      }
      const attacks = legal.attacks.get(h);
      if (c && attacks?.length && ui.kind !== 'don') {
        const spots: DropSpot[] = [];
        for (const a of attacks) {
          if (a.type !== 'attack') continue;
          const r = rectOf(a.target);
          const tv = index.get(a.target)?.view;
          if (!r) continue;
          spots.push({
            key: a.target,
            rect: r,
            handle: a.target,
            label: 'Attack',
            sub:
              c.view.power !== null && tv && tv.power !== null
                ? `${num(c.view.power)} vs ${num(tv.power)}`
                : undefined,
            tone: 'attack',
            // A drag aims the attack; it still stops at the confirm step (PD-3).
            drop: () => {
              setUi({ kind: 'confirm', attacker: h, target: a.target });
              setTimeout(() => document.getElementById('confirm-attack')?.focus(), 30);
            },
          });
        }
        return spots.length ? { kind: 'attack', el: cardEl, spots, from: h } : null;
      }
      return null;
    }
    // An active DON!! from your cost area onto a card.
    const inCost = t.closest('[data-zid="costArea"]');
    if (inCost && legal.give.size > 0 && t.closest('.rowbtn, .tok:not(.r), .dl.act')) {
      // Several at once (slice 5): the DON!! pressed comes with every one lying on top of it, as
      // when a fanned pile is picked up; the top one alone is one DON!!.
      const toks = [...inCost.querySelectorAll<HTMLElement>('.tok:not(.r)')];
      let under = -1;
      toks.forEach((el, k) => {
        const r = el.getBoundingClientRect();
        if (at.x >= r.left && at.x <= r.right && at.y >= r.top && at.y <= r.bottom) under = k;
      });
      const n = under < 0 ? 1 : Math.max(1, toks.length - under);
      const spots: DropSpot[] = [];
      for (const h of legal.give.keys()) {
        const r = rectOf(h);
        const v = index.get(h)?.view;
        if (!r) continue;
        spots.push({
          key: h,
          rect: r,
          handle: h,
          label: `+${n}000`,
          sub: v && v.power !== null ? `${num(v.power)} → ${num(v.power + n * 1000)}` : undefined,
          tone: 'don',
          drop: () => {
            const a = legal.give.get(h);
            if (n === 1 || !a) return giveOne(g, h);
            ctl.actSequence(
              Array.from({ length: n }, () => a),
              donIntent(h),
            );
            resetDonIntent();
          },
        });
      }
      return spots.length ? { kind: 'don', el: null, count: n, spots } : null;
    }
    return null;
  };
  const drag = useBoardDrag(
    boardEl,
    dragSourceOf,
    !ctl.readOnly,
    `${decisionKey}|${ctl.handHidden()}|${matOn}`,
  );

  // ---------------- Hands-on table: clicks, sweeps and the lit zones ----------------
  const [choreNudge, setChoreNudge] = useState(0);
  useEffect(() => {
    const board = boardEl;
    if (!board) return;
    const target = (t: HTMLElement) => ({
      handle: t.closest<HTMLElement>('.bc[data-handle]')?.dataset.handle ?? null,
      zid: t.closest<HTMLElement>('[data-zid]')?.dataset.zid ?? null,
    });
    // A sweep across the cost area rests (or stands up) one DON!! per stretch of travel, by mouse,
    // pen or finger. A press without travel is a click (one DON!!).
    let sweep: { x: number; y: number; id: number; did: number } | null = null;
    const STRETCH = 22;
    const sweeping = () => {
      const k = ctl.choreRun()[0]?.kind;
      return k === 'restDon' || k === 'standDon' || k === 'returnDon';
    };
    const down = (e: PointerEvent) => {
      if (!ctl.pendingChores().length || !sweeping()) return;
      if (target(e.target as HTMLElement).zid !== 'costArea') return;
      // (No pointer capture: a press without travel must stay a click on the cost area.)
      sweep = { x: e.clientX, y: e.clientY, id: e.pointerId, did: 0 };
    };
    const move = (e: PointerEvent) => {
      if (!sweep || e.pointerId !== sweep.id) return;
      const d = Math.hypot(e.clientX - sweep.x, e.clientY - sweep.y);
      if (d < STRETCH) return;
      sweep.x = e.clientX;
      sweep.y = e.clientY;
      // One sweep does the step whole (slice 5: paying four is one gesture).
      if (sweep.did > 0) return;
      if (!sweeping() || !ctl.doChore(undefined, true)) sweep = null;
      else sweep.did++;
    };
    let swallowNext = false;
    const up = (e: PointerEvent) => {
      if (!sweep || e.pointerId !== sweep.id) return;
      // A sweep that did something is not also a click.
      if (sweep.did > 0) swallowNext = true;
      sweep = null;
    };
    const click = (e: MouseEvent) => {
      if (!ctl.pendingChores().length) return;
      if (swallowNext) {
        swallowNext = false;
        e.stopPropagation();
        e.preventDefault();
        return;
      }
      const t = e.target as HTMLElement;
      const { handle, zid } = target(t);
      const run = ctl.choreRun();
      const c = run.find((x) => clickDoes(x, handle, zid));
      if (c) {
        e.stopPropagation();
        e.preventDefault();
        ctl.doChore(c.id);
        return;
      }
      // Your own piles and cost area answer only the step in hand: anything else says what it is.
      if (zid) {
        e.stopPropagation();
        e.preventDefault();
        setChoreNudge((n) => n + 1);
      }
    };
    board.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    board.addEventListener('click', click, true);
    return () => {
      board.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      board.removeEventListener('click', click, true);
    };
  }, [boardEl, ctl]);
  // The zones the current step starts from (or is done in) are lit, as legal cards are.
  const choreZoneKey = choring
    ? choreRun
        .map((c) => {
          const z = choreZones(c);
          return c.kind === 'restDon' || c.kind === 'standDon' || c.kind === 'returnDon'
            ? 'costArea'
            : (z.from ?? '');
        })
        .filter(Boolean)
        .join(' ')
    : '';
  useEffect(() => {
    const board = boardEl;
    if (!board) return;
    board.querySelectorAll<HTMLElement>('[data-chore]').forEach((el) => delete el.dataset.chore);
    for (const z of new Set(choreZoneKey.split(' ').filter(Boolean)))
      board.querySelector<HTMLElement>(`[data-zid="${z}"]`)?.setAttribute('data-chore', '1');
  });

  // ---------------- Long press by finger (board.md §3.12) ----------------
  // A finger held still on a face-up card for 450 ms opens its preview and keeps it, without
  // selecting the card (a tap selects and shows the action bar; a move of 8 px is a drag instead).
  // On the mat the card shows full size for as long as it is held (mat/MatHold.tsx).
  const openMenuRef = useRef(openMenu);
  useEffect(() => {
    openMenuRef.current = openMenu;
  });
  useEffect(() => {
    const board = boardEl;
    if (!board || matOn) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let press: { x: number; y: number; t: number; id: number } | null = null;
    let fired = false;
    const stop = () => {
      clearTimeout(timer);
      press = null;
    };
    const down = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') return;
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>('.bc[data-handle]');
      const h = el?.dataset.handle;
      if (!h || el.closest('.drag-layer')) return;
      stop();
      fired = false;
      press = { x: e.clientX, y: e.clientY, t: e.timeStamp, id: e.pointerId };
      timer = setTimeout(() => {
        fired = true;
        openMenuRef.current(h, false);
      }, LONG_PRESS);
    };
    const move = (e: PointerEvent) => {
      if (!press || e.pointerId !== press.id) return;
      // The page was busy: this was a drag before the timer rang.
      if (fired && dragged(e, press)) {
        fired = false;
        setKept0(null);
        stop();
      } else if (
        !fired &&
        Math.hypot(e.clientX - press.x, e.clientY - press.y) > dragDist(e.pointerType)
      )
        stop();
    };
    const up = (e: PointerEvent) => {
      // (Or a tap.)
      const tap = press?.id === e.pointerId && inTime(e, press.t);
      stop();
      if (!fired) return;
      fired = false;
      if (tap) return;
      // The lift after a long press is not also a tap on the card.
      const swallow = (e: MouseEvent) => {
        e.stopPropagation();
        e.preventDefault();
      };
      window.addEventListener('click', swallow, { capture: true, once: true });
      // (No click comes when the finger moved: the next press is a tap of its own.)
      const off = () => window.removeEventListener('click', swallow, { capture: true });
      window.addEventListener('pointerdown', off, { capture: true, once: true });
      setTimeout(off, 500);
    };
    const menu = (e: Event) => {
      if (fired || press) e.preventDefault();
    };
    board.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', stop);
    board.addEventListener('contextmenu', menu);
    return () => {
      stop();
      board.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', stop);
      board.removeEventListener('contextmenu', menu);
    };
  }, [boardEl, matOn]);

  // ---------------- Preview dock timing (board.md §3.12) ----------------
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  /** What the timer does, while it runs. */
  const hoverNext = useRef<(() => void) | null>(null);
  const hoverStop = () => {
    clearTimeout(hoverTimer.current);
    hoverNext.current = null;
  };
  const hoverIn = (run: () => void, ms: number) => {
    hoverStop();
    hoverNext.current = run;
    hoverTimer.current = setTimeout(() => {
      hoverNext.current = null;
      run();
    }, ms);
  };
  const onPreview = (h: string | null, how: 'hover' | 'focus') => {
    hoverStop();
    if (drag.dragging) return;
    if (h === null) {
      hoverIn(
        () =>
          setDock((d) =>
            d.pinned || d.how !== 'hover' ? d : { handle: null, pinned: false, how },
          ),
        150,
      );
      return;
    }
    if (!index.get(h)?.view.card) return;
    // On the mat a tap (which hovers and focuses the card) must not open a preview over the board.
    if (matOn && (how === 'hover' ? input.touch.current : !input.keys)) return;
    hoverIn(
      () => {
        // (A pen that hovered for a moment is on the glass by now: that is a press.)
        if (matOn && how === 'hover' && input.touch.current) return;
        // (A card that was just let go under the pointer is not being looked at.)
        if (performance.now() - Number(boardEl?.dataset.dropped ?? -9999) < 1200) return;
        setDock((d) => (d.pinned ? d : { handle: h, pinned: false, how }));
      },
      how === 'hover' ? 250 : 400,
    );
  };

  // ---------------- Midline ----------------
  const turnWords =
    view.turn.phase === 'setup'
      ? 'Setup'
      : `Turn ${view.turn.number} · ${names.hotseat ? `${names.player[view.turn.activePlayer]}’s turn` : view.turn.activePlayer === me ? 'Your turn' : `${opponent(names)}’s turn`}${view.turn.extra ? ' (extra turn)' : ''}`;
  const midline = (
    <button
      type="button"
      className={`mid-turn ${view.turn.activePlayer === me ? 'you' : 'opp'}`}
      data-zone="mid"
      data-item={0}
      // (The mat's midline has this one item.)
      tabIndex={matOn || (roving['mid'] ?? 0) === 0 ? 0 : -1}
      onFocus={() => setRoving((r) => ({ ...r, mid: 0 }))}
    >
      <span className="sr-only">{`${turnWords}, ${view.battle ? `battle, ${view.turn.battleStep} step` : `${view.turn.phase} phase`}`}</span>
      <span
        className={`turn-words ${view.turn.activePlayer === me ? 'you' : 'opp'}`}
        aria-hidden="true"
      >
        <span className="turn-plate">
          {view.turn.phase === 'setup'
            ? 'Setup'
            : names.hotseat
              ? `${names.player[view.turn.activePlayer]}’s turn`
              : view.turn.activePlayer === me
                ? 'Your turn'
                : `${opponent(names)}’s turn`}
        </span>
        {view.turn.phase !== 'setup' && <span className="turn-no">Turn {view.turn.number}</span>}
      </span>
      {view.turn.phase !== 'setup' && (
        <span className="vis-inline" aria-hidden="true">
          <PhaseStepper view={view} battle={!!view.battle} />
        </span>
      )}
    </button>
  );

  // What the game waits on, in a few words (slice 4: "what next"), right of the phases.
  const NEXT: Record<string, string> = {
    mulligan: 'keep or redraw',
    chooseFirst: 'first or second',
    main: 'play, attack or end turn',
    block: 'block or take the hit',
    counter: 'counter or take the hit',
    trigger: 'use the Trigger or not',
    optional: 'use the effect or skip',
    order: 'order the effects',
    choose: 'choose for the effect',
  };
  const nextWords =
    view.result || ctl.readOnly
      ? ''
      : choring
        ? 'Your move: the step by hand'
        : ctl.newHand
          ? 'Your move: press Play to start'
          : mine
            ? `Your move: ${NEXT[kind ?? ''] ?? 'decide'}`
            : names.hotseat
              ? ''
              : 'Waiting for the opponent';

  const thinkingWords = `${names.player[opp]} is thinking…${ctl.tierOf(opp) === 'emperor' ? ' The Emperor thinks longer.' : ''}`;

  // ---------------- Arrow ----------------
  let arrow: { from: string; to: string; dashed: boolean; label?: string } | null = null;
  if (ui.kind === 'confirm') arrow = { from: ui.attacker, to: ui.target, dashed: true };
  else if (view.battle && !view.result) {
    const target =
      mine && kind === 'block' && staging.blocker ? staging.blocker : view.battle.target;
    arrow = { from: view.battle.attacker, to: target, dashed: false };
    // A target changed after the block (EB01-038, owner 2026-12-21) is no longer the blocker.
    const blocked = view.battle.blocker && view.battle.blocker === view.battle.target;
    if (blocked || (mine && staging.blocker))
      arrow.label = `Blocked by ${nameOf(blocked ? view.battle.blocker! : staging.blocker!)}`;
  }

  const result = view.result;
  const endScreen = (ownGame || !!watch) && introWanted() && !!result && 'winner' in result;
  const [ending, closeEnding] = useEnding(!!result, endScreen);
  /** Your own Leader large, whoever won; with nobody's side to take, the winner's. */
  const endingOf = (winner: PlayerId) => {
    const taken = names.hotseat || !!watch;
    const main = taken ? winner : me;
    const side = (p: PlayerId) => {
      const leader = cards.get(view.zones[p].leader[0]?.card ?? '');
      return { leader, name: leader?.name ?? names.player[p], side: p };
    };
    return {
      tone: main === winner ? ('win' as const) : ('loss' as const),
      words: taken ? winnerWords(names, winner) : winner === me ? 'You win' : 'You lose',
      why: `${endReason(result!)} · Turn ${view.turn.number}`,
      main: side(main),
      other: side(other(main)),
    };
  };
  const banner = result
    ? 'winner' in result
      ? `${result.winner === me && !names.hotseat ? 'You win' : `${names.player[result.winner]} wins`} · Turn ${view.turn.number}`
      : `${ctl.ended ? 'Game ended' : 'Draw'} · Turn ${view.turn.number}`
    : null;
  const cap = midCaption?.() ?? null;
  const boardLabel = `Game board, turn ${view.turn.number}, ${view.turn.activePlayer === me ? 'your' : 'opponent’s'} ${view.turn.phase === 'main' && view.battle ? 'battle' : view.turn.phase} phase${ctl.readOnly ? ', read-only' : ''}`;

  const slots = { p1: ctl.characterSlots('p1'), p2: ctl.characterSlots('p2') };

  const rail = L.rail;
  const decTop0 = tall ? rail.tall.top : rail.decision.top;
  const parts0 = tall ? rail.tall.parts : rail.decision.parts;
  const logTop = rail.head + rail.notice;

  // The coach (board.md §3.13): a strip between the log and the decision panel, taking its height
  // from the log; open (244 / 368 px) or tall (468 / 796 px) when the player asked. An owed
  // decision wins: while the decision panel is tall the coach is its strip. Where the rail is too
  // narrow or short (tablet, hand peek) there is no coach and the L key speaks its answer only.
  const coach = ctl.coach;
  const coachFits =
    !coachOff &&
    L.supported &&
    rail.logW >= 320 &&
    !L.short &&
    !ctl.hotseat &&
    !ctl.friend &&
    !ctl.readOnly;
  const coachRoom = coachFits && sections.coach === 'open';
  const idleMain =
    mine && kind === 'main' && ui.kind === 'idle' && !view.battle && !view.result && !owed;
  const cmode: CoachMode =
    coachRoom && !owed && coach.profile.expanded
      ? coach.wantTall && idleMain
        ? 'tall'
        : 'open'
      : 'strip';
  const tickerH = Math.max(0, rail.ticker - STRIP_H);
  const colH = rail.h - logTop;
  // The coach is tall: the decision is its header and footer.
  const parts1: [number, number, number] =
    !rail.stacked && cmode === 'tall' ? [parts0[0], 0, parts0[2]] : parts0;
  const mainMinimized = !!studyRail && sections.main === 'min';
  const mainH = studyRail
    ? mainMinimized
      ? BAR_H
      : colH
    : // Below the board (board.md §6.4) the decision has its own column.
      rail.stacked
      ? 0
      : parts1[0] + parts1[1] + parts1[2];
  const coachH0 =
    !coachRoom || studyRail
      ? 0
      : cmode === 'tall'
        ? colH - mainH - (rail.stacked ? STACKED_TICKER : tickerH)
        : cmode === 'open'
          ? rail.stacked
            ? Math.min(244, colH - STACKED_TICKER)
            : L.density === 'roomy'
              ? 368
              : 244
          : STRIP_H;
  // Study and Watch below the board move beside the details, so they give up no height.
  const studyBeside = !!studyRail && rail.stacked && shown !== null;
  // A friend game has no coach: its banner has the coach's place, between the log and the decision, and
  // like the decision it never gives way.
  const friendH = friendSlot?.height ?? 0;
  // Every section's place, one under the other: none covers another (owner, 2026-12-22).
  // (The mat has no side panel to share out.)
  const stack = matOn
    ? null
    : railStack({
        top: logTop,
        end: rail.h,
        details: shown === null ? null : sections.details === 'min' ? BAR_H : detailsWant,
        detailsMax: rail.stacked ? L.dock.h : Math.max(L.dock.h, L.density === 'roomy' ? 644 : 384),
        log: studyRail ? 'off' : sections.log,
        coach: friendSlot ? friendH : coachH0,
        coachMin: friendSlot ? friendH : cmode === 'strip' ? STRIP_H : COACH_MIN,
        main: studyBeside ? 0 : mainH,
        mainMin: studyRail
          ? mainMinimized
            ? BAR_H
            : ctl.config.mode === 'watch'
              ? WATCH_MIN
              : STUDY_MIN
          : mainH,
      });
  const decTop = rail.stacked || !stack ? decTop0 : stack.main.top;
  const parts: [number, number, number] =
    rail.stacked || !stack ? parts1 : [parts1[0], stack.main.h - parts1[0] - parts1[2], parts1[2]];
  const coachTop = stack?.coach.top ?? 0;
  const coachH = stack?.coach.h ?? 0;
  // On the mat the hidden log is above the hidden decision, for the keyboard.
  const logTop1 = stack?.log.top ?? logTop;
  const logH = stack?.log.h ?? decTop0 - logTop;
  const logTicker = rail.stacked ? cmode === 'tall' : tall || cmode === 'tall';

  // The dock avoids the focused element, the battle's cards and every lit card (UX-V11).
  // ---------------- The spread ----------------
  // The looked-at cards: every one, large, in the middle of the board, so each can be read before
  // choosing.
  const handOut =
    handOut0 && !lookOn && !ctl.handHidden() && !view.result && view.zones[me].hand.length > 0;
  const lookPick = lookOn && kind === 'choose' ? pickState(g) : null;
  // The opening hand, and the new hand after a redraw, as a spread over the dimmed board, like a
  // searcher's cards (owner, 2026-12-14). "See the board" puts it away; the prompt then floats.
  const openingOn =
    !lookOn &&
    !view.result &&
    !ctl.readOnly &&
    !ctl.handHidden() &&
    (ctl.newHand || (mine && kind === 'mulligan')) &&
    view.zones[me].hand.length > 0;
  const openKey = `${ctl.newHand ? 'new' : 'open'}|${decisionKey}`;
  const openingShown = openingOn && !matOn && lookAway !== openKey;
  const mullBy = (redraw: boolean) => {
    const a = legal.mulligan.find((x) => x.type === 'mulligan' && x.redraw === redraw);
    if (a) g.act(a);
  };
  const spread: Spread | null =
    // (The mat has them in its tray.)
    lookOn && !matOn && lookAway !== decisionKey
      ? {
          kind: 'look',
          title: lookPick ? 'Choose from these cards' : 'The cards you are looking at',
          prompt: view.decision?.prompt,
          count: lookPick
            ? `${lookPick.chosen.length} of ${lookPick.min === lookPick.max ? lookPick.max : `up to ${lookPick.max}`} chosen · point at a card to read it, click to choose`
            : 'Point at a card to read it. Answer in the prompt beside the cards.',
          cards: lookCards,
          off: new Set(
            lookPick
              ? lookCards.filter((c) => !legal.picks.has(c.handle)).map((c) => c.handle)
              : [],
          ),
          buttons: [
            { label: 'See the board', onClick: () => setLookAway(decisionKey) },
            ...(lookPick
              ? [
                  {
                    label: 'Clear',
                    onClick: () => setPicks([]),
                    disabled: lookPick.chosen.length === 0,
                  },
                  {
                    label:
                      lookPick.chosen.length === 0 && lookPick.min === 0
                        ? noneLabel(g, 'Take none')
                        : 'Confirm choice',
                    onClick: () => commitPicks(g),
                    disabled: !lookPick.ready,
                    primary: true,
                    id: 'spread-confirm',
                  },
                ]
              : []),
          ],
        }
      : openingShown
        ? {
            kind: 'opening',
            title: ctl.newHand ? 'Your new hand' : 'Your opening hand',
            prompt: ctl.newHand
              ? 'These are the five cards you start with. The game starts when you press Play.'
              : 'Keep this hand, or redraw all five? Redrawing shuffles these back; Life is placed after both players decide.',
            count: 'Point at a card to read it.',
            cards: view.zones[me].hand,
            off: new Set(),
            buttons: [
              { label: 'See the board', onClick: () => setLookAway(openKey) },
              ...(ctl.newHand
                ? [
                    {
                      label: 'Play',
                      onClick: () => ctl.playNewHand(),
                      primary: true,
                      id: 'play-hand-btn',
                      keys: 'Enter',
                      focus: true,
                    },
                  ]
                : [
                    {
                      label: 'Redraw',
                      onClick: () => mullBy(true),
                      id: 'redraw-btn',
                      keys: 'R',
                    },
                    {
                      label: 'Keep',
                      onClick: () => mullBy(false),
                      primary: true,
                      id: 'keep-btn',
                      keys: 'K',
                      focus: true,
                    },
                  ]),
            ],
          }
        : handOut
          ? {
              kind: 'hand',
              title: `${names.hotseat ? `${names.player[me]}’s` : 'Your'} hand`,
              count: 'Point at a card to read it. Click one to pick it up.',
              cards: view.zones[me].hand,
              off: new Set(),
              buttons: [
                { label: 'Put the hand back', onClick: () => setHandOut(false), keys: 'V' },
              ],
              onScrim: () => setHandOut(false),
            }
          : null;

  // The preview's one place is in the rail, never over the board (layout.ts `dock`). `h` is the most
  // it may take; it is as tall as the card's text needs up to that (rail/stack.ts). With no rail it
  // is over the opponent's side, at the end away from its card.
  const clears = usePreviewClears(boardEl, matOn ? shown : null);
  const dockRect = !shown
    ? null
    : stack
      ? { ...L.dock, h: stack.detailsMax }
      : Mat!.matDock(L.mat!, clears.card, { drawer: drawer?.open, long: isLong(g, shown) });

  // WCAG 1.4.13 hoverable (M10 W5-1): a hover preview stays open while the pointer is inside its box, so
  // the pointer can travel from the card onto it: while it comes nearer, nothing closes the preview or
  // puts another card's in its place. The dock itself takes no pointer events (it sits over the log and
  // must not eat a click meant for a button under it), so the box is tested here, on the pointer's
  // position; leaving the box starts the usual 150 ms close.
  const pointerInDock = useRef(false);
  const dockAway = useRef(Infinity);
  // (The pointer is after a card on the board: the preview gives way.)
  const aiming = ['target', 'confirm', 'don', 'count'].includes(ui.kind);
  useEffect(() => void loadMoves(), [shown]);
  // Re-subscribed on every render, so the handler always sees the current box and preview timer.
  useEffect(() => {
    const move = (e: PointerEvent) => {
      const away = shown && !keptShown ? toDock(e) : Infinity;
      if (away === 0) hoverStop();
      else if (pointerInDock.current) onPreview(null, 'hover');
      else if (
        away < dockAway.current &&
        hoverNext.current &&
        !aiming &&
        !dockMoves?.dockCovers(legal.picks)
      )
        hoverIn(hoverNext.current, 300);
      dockAway.current = away;
      pointerInDock.current = away === 0;
    };
    const wheel = (e: WheelEvent) => shown && dockMoves?.wheelDock(e, shown, toDock(e));
    window.addEventListener('pointermove', move);
    window.addEventListener('wheel', wheel, { passive: false });
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('wheel', wheel);
    };
  });

  const lines = ctl.logLines();

  const style = {
    ['--card-w' as string]: `${L.card.w}px`,
    ['--card-h' as string]: `${L.card.h}px`,
    ['--rail-w' as string]: `${rail.w}px`,
  };

  // Count mode popover anchor.
  const countTarget = ui.kind === 'count' ? ui.target : null;
  // The card bar (board.md §4.2, PD-9): on the selected card in your Main phase; in a defence on
  // the card that defends (the staged Blocker, else the attacked card); for an effect's choice on
  // the card whose effect it is, when that card is yours and on the board; for a Life card with a
  // decision on your Life. Elsewhere the decision panel is the only place, as before.
  const onMyBoard = (h: string | undefined): h is string => {
    const c = h ? index.get(h) : undefined;
    return !!c && c.owner === me && ['leader', 'characters', 'stage'].includes(c.zone);
  };
  // (The mat's own bar has the answers.)
  const barOpen = mine && !dialog && !ctl.readOnly && !matOn;
  const bar: { mode: BarMode; handle: string; anchor?: string; label: string } | null = !barOpen
    ? null
    : kind === 'main'
      ? barHandle && index.has(barHandle)
        ? { mode: 'main', handle: barHandle, label: `Actions for ${nameOf(barHandle)}` }
        : null
      : !ctl.revealed()
        ? null
        : kind === 'counter' && ui.kind === 'selected' && index.has(ui.handle)
          ? { mode: 'event', handle: ui.handle, label: `Actions for ${nameOf(ui.handle)}` }
          : (kind === 'block' || kind === 'counter') && view.battle
            ? (() => {
                const h = staging.blocker ?? view.battle.target;
                return index.has(h)
                  ? { mode: 'defence' as const, handle: h, label: `Defense for ${nameOf(h)}` }
                  : null;
              })()
            : kind === 'choose' &&
                !view.decision?.options?.length &&
                legal.picks.size > 0 &&
                onMyBoard(view.decision?.source?.handle)
              ? {
                  mode: 'choose',
                  handle: view.decision.source.handle,
                  label: `Choice for ${nameOf(view.decision.source.handle)}`,
                }
              : kind === 'trigger'
                ? {
                    mode: 'trigger',
                    handle: '',
                    anchor: '[data-zid="life"]',
                    label: 'Your Life card',
                  }
                : null;

  // A by-hand step's prompt is beside the pile or the card it concerns (owner, 2026-12-09).
  const choreFloat = choring && !matOn && !L.rail.stacked && !studyRail;
  const choreAnchor = (() => {
    const c = choreRun[0];
    if (!choreFloat || !c) return '';
    const h =
      c.kind === 'stand' || c.kind === 'turn'
        ? c.handle
        : c.kind === 'donBack'
          ? c.from
          : c.kind === 'move' && c.was
            ? c.was.handle
            : null;
    const zid = choreZoneKey.split(' ')[0];
    return h ? `[data-handle="${h}"]` : zid ? `[data-zid="${zid}"]` : '.zone.midline';
  })();
  const choreBar = (float: ComponentProps<typeof ChoreBar>['float']) => (
    <ChoreBar
      float={float}
      bounds={boundsOf(L)}
      run={choreRun}
      left={ctl.pendingChores().length}
      name={nameOf}
      top={decTop}
      height={parts[0] + parts[1] + parts[2]}
      nudge={choreNudge}
      onOne={() => ctl.doChore()}
      onAll={() => ctl.doAllChores()}
    />
  );
  // Where the prompt sits on the board: beside the card or zone it concerns.
  const onBoardSel = (h: string | undefined | null): string | null =>
    h && index.has(h) && ['leader', 'characters', 'stage'].includes(index.get(h)!.zone)
      ? `[data-handle="${h}"]`
      : null;
  const floatAnchor = !floatDec
    ? ''
    : ui.kind === 'confirm'
      ? (onBoardSel(ui.target) ?? '.zone.midline')
      : (kind === 'block' || kind === 'counter') && view.battle
        ? (onBoardSel(staging.blocker ?? view.battle.target) ?? '.zone.midline')
        : kind === 'trigger'
          ? '[data-zid="life"]'
          : (onBoardSel(view.decision?.source?.handle) ?? '.zone.midline');
  const noted = !tutorialOn && !ctl.hotseat && !ctl.friend && !ctl.readOnly;
  const commitLabel = noted ? blunderCommitLabel(g) : undefined;
  const commitDescribedBy = noted && ctl.blunder.note ? BLUNDER_NOTE_ID : undefined;
  const onCommitIntent = noted ? () => ctl.blunder.prime() : undefined;
  const puzzleChip = ctl.puzzle
    ? ctl.puzzleState() === 'solved'
      ? 'Practice · solved'
      : ctl.puzzleState() === 'failed'
        ? 'Practice · not this time'
        : 'Practice'
    : ctl.config.restore && !ctl.readOnly
      ? 'From review'
      : null;
  const lastMove = lines.filter((l) => l.kind === 'move').at(-1);
  // ---------------- The mat's tray, and what its bar needs ----------------
  // (What is asked, or the end of the game, comes before looking through a trash.)
  if (trashOf && (!matOn || lookOn || view.result || view.zones[trashOf].trash.length === 0))
    setTrashOf(null);
  const lifeCard =
    matOn && mine && kind === 'trigger' && ctl.revealed() ? ctl.pendingLifeCard() : null;
  const tray = ((): Tray | null => {
    if (!matOn) return null;
    if (trashOf) {
      // One of each, in the order they came, and how many lie there.
      const copies = new Map<string, number>();
      const first = new Map<string, (typeof view.zones)['p1']['trash'][number]>();
      for (const c of view.zones[trashOf].trash) {
        const of = first.get(c.card ?? c.handle) ?? c;
        first.set(c.card ?? c.handle, of);
        copies.set(of.handle, (copies.get(of.handle) ?? 0) + 1);
      }
      return { key: `trash ${trashOf}`, label: 'Trash', cards: [...first.values()], copies };
    }
    if (lifeCard) {
      const def = cards.get(lifeCard);
      return {
        key: 'life',
        label: 'Your Life card',
        cards: [
          {
            handle: 'life',
            card: lifeCard,
            rested: false,
            faceUp: true,
            don: 0,
            power: def?.power ?? null,
            cost: def?.cost ?? null,
            keywords: [],
          },
        ],
      };
    }
    if (lookOn) {
      const byCard = [...legal.picks.values()].some((a) => typeof a.choice === 'string');
      return {
        key: decisionKey,
        label: 'The cards you are looking at',
        cards: lookCards,
        off: new Set(
          kind === 'choose' && byCard
            ? lookCards.filter((c) => !legal.picks.has(c.handle)).map((c) => c.handle)
            : [],
        ),
        ...(kind === 'order' ? { step: new Map(picks.map((h, i) => [h, i + 1])) } : {}),
      };
    }
    if (openingOn) return { key: openKey, label: 'Your opening hand', cards: view.zones[me].hand };
    return null;
  })();
  const chosenInHand =
    mine && kind === 'choose' && [...legal.picks.keys()].some((h) => index.get(h)?.zone === 'hand');
  const handUp =
    matOn && !ctl.handHidden() && !tray && ((counterOpts?.size ?? 0) > 0 || chosenInHand);
  const decisionPanel = (float: FloatAt | undefined, rest?: { title?: string; text?: string }) => (
    <DecisionPanel
      float={float}
      rest={rest}
      g={openingShown ? { ...g, openingSpread: true } : g}
      top={decTop}
      parts={parts}
      focusSignal={focusSignal}
      bodyHidden={cmode === 'tall' && !rail.stacked}
      practiceSlot={float ? undefined : practiceSlot}
      {...(noted
        ? {
            ...(commitLabel !== undefined ? { commitLabel } : {}),
            ...(commitDescribedBy !== undefined ? { commitDescribedBy } : {}),
            onCommitIntent: onCommitIntent!,
            noteSlot: (
              <>
                <BlunderNote g={g} />
                <StagedNote g={g} />
                {/* The decision panel owns the rail (a defence, a choice): the hint shows here. */}
                {coachRoom && cmode === 'strip' && owed && coach.hint.status !== 'idle' && (
                  <div className="hint-in-decision">
                    <HintBody g={g} />
                  </div>
                )}
              </>
            ),
          }
        : {})}
    />
  );

  const boardProps: BoardProps = {
    view,
    L,
    cards,
    names,
    legal,
    slots,
    deco,
    roving,
    onRove: (z, i) => setRoving((r) => (r[z] === i ? r : { ...r, [z]: i })),
    onCard: (h, e: RMouseEvent<HTMLElement>) => {
      e.stopPropagation();
      // A card picked from the spread-out hand goes back with the hand, selected.
      if (handOut) {
        setHandOut(false);
        setTimeout(() => document.querySelector<HTMLElement>(`[data-handle="${h}"]`)?.focus(), 30);
      }
      activate(h, e.detail === 0);
    },
    spread,
    spreadBack:
      lookOn && lookAway === decisionKey
        ? {
            label: `Show the ${lookCards.length <= 1 ? 'card' : `${lookCards.length} cards`}`,
            onClick: () => setLookAway(null),
          }
        : openingOn && !openingShown
          ? { label: 'Show my hand', onClick: () => setLookAway(null) }
          : null,
    onHandOut: ctl.readOnly ? undefined : () => setHandOut(true),
    onCardKey: (_h, _e: RKeyboardEvent<HTMLElement>) => undefined,
    onPreview,
    onCostArea: () => {
      if (!mine || kind !== 'main') return;
      if (legal.give.size === 0) {
        const r = ctl.session.whyNot(me, {
          type: 'giveDon',
          target: view.zones[me].leader[0]!.handle,
        });
        if (r) setWhy({ text: r.text, at: null });
        return;
      }
      setUi(ui.kind === 'don' ? { kind: 'idle' } : { kind: 'don' });
    },
    onTrash: (p) => {
      if (matOn) {
        if (view.zones[p].trash.length > 0) setTrashOf(trashOf === p ? null : p);
        return;
      }
      rememberFocus();
      setDialog({ kind: 'trash', player: p });
    },
    costLegal:
      mine &&
      kind === 'main' &&
      legal.give.size > 0 &&
      ui.kind !== 'target' &&
      ui.kind !== 'confirm',
    donMode: ui.kind === 'don',
    handHidden: ctl.hotseat ? (ctl.handHidden() ? ctl.handVeil : 'none') : 'none',
    onShowHand: () => ctl.showHand(),
    onRevealSticky: () => ctl.setReveal(true, true),
    onRevealStart: (id) => {
      ctl.setReveal(true);
      const end = (e: PointerEvent) => {
        if (e.pointerId !== id) return;
        ctl.setReveal(false);
        window.removeEventListener('pointerup', end);
        window.removeEventListener('pointercancel', end);
      };
      window.addEventListener('pointerup', end);
      window.addEventListener('pointercancel', end);
    },
    mulligan: openingShown
      ? false
      : ctl.newHand
        ? 'new'
        : view.turn.phase === 'setup' &&
          view.zones[me].hand.length > 0 &&
          view.zones[me].life.length === 0,
    midline,
    next: cap ? cap.why : nextWords,
    nextMine: cap ? cap.mine : mine || choring,
    oppActivity: cap
      ? cap.move
      : view.turn.activePlayer !== me
        ? ctl.thinking
          ? thinkingWords
          : ctl.activity
        : '',
    oppThinking: ctl.thinking,
    oppTier: ctl.tierOf(opp)[0]!.toUpperCase() + ctl.tierOf(opp).slice(1),
    arrow,
    // (Over a watched mat's plate it would hide the way back to the reasons.)
    banner: drawer ? null : banner,
    label: boardLabel,
    rootRef: setBoardEl,
    overlay: drag.overlay,
  };

  return (
    <GameArt art={ctl.config.art}>
      <main
        className={`play ${L.density} ${!matOn && L.rail.decW < 320 ? 'narrow-rail' : ''}${hintsOn ? '' : ' no-hints'}`}
        style={style}
        data-me={me}
        // Measured AI turns (flows F21), for the pacing check: "turn:ms@speed/moves/thinkMs", then (M10
        // WP3) the wait's parts "/transferMs/queueMs/setupMs/searchMs"; a reader of the first four
        // fields is unchanged.
        data-ai-turns={ctl.aiTurns
          .filter((t) => !t.skipped)
          .map(
            (t) =>
              `${t.turn}:${t.ms}@${t.speed}/${t.moves}/${t.thinkMs}/${t.transferMs}/${t.queueMs}/${t.setupMs}/${t.searchMs}`,
          )
          .join(' ')}
      >
        {!L.supported && matWanted && !Mat && !matMissing ? null : !L.supported ? (
          <SmallScreen
            onHome={g.onHome}
            onAgain={matMissing ? loadMat : undefined}
            w={vp.w}
            h={vp.h}
          />
        ) : (
          <>
            {/* Under the hotseat curtain nothing behind it is reachable or read (review M3-01, M3-07). */}
            <div className="stage-wrap" inert={ctl.curtainFor || ending ? true : undefined}>
              {studyRail ? (
                // Study and watch mode have no decision panel: the rail's own panel is the target.
                <a
                  className="skip-link"
                  href="#study-rail"
                  onClick={(e) => {
                    e.preventDefault();
                    if (drawer) openDrawer(true);
                    else document.getElementById('study-rail')?.focus();
                  }}
                >
                  Skip to the side panel
                </a>
              ) : (
                <a
                  className="skip-link"
                  href="#decision"
                  onClick={(e) => {
                    e.preventDefault();
                    focusDecision();
                  }}
                >
                  Skip to decision
                </a>
              )}
              <h1 className="sr-only">
                OPTCG Sim game: {names.player.p1} vs {names.player.p2}
              </h1>
              {Mat && L.mat ? (
                // (Broken, it is as if it had not loaded: the normal layout.)
                <PieceBoundary failed={() => null} onFail={matFailed}>
                  <Mat.MatBoard
                    {...boardProps}
                    tray={tray}
                    handUp={handUp}
                    makeRoom={drag.over === 'chars'}
                    counterOf={(h) => (counterOpts?.has(h) ? (cardOf(h)?.counter ?? null) : null)}
                    onAway={() => {
                      if (trashOf) closeTrash();
                      else if (mine && ui.kind !== 'idle') setUi({ kind: 'idle' });
                    }}
                  />
                </PieceBoundary>
              ) : (
                <Board {...boardProps} />
              )}
              {Mat && L.mat && (
                // (Broken, it is as if it had not loaded: the normal layout.)
                <PieceBoundary failed={() => null} onFail={matFailed}>
                  <Mat.MatBar
                    g={g}
                    last={
                      cap
                        ? cap.move
                        : lastMove
                          ? `${lastMove.actor ? `${names.player[lastMove.actor]}: ` : ''}${lastMove.text}`
                          : null
                    }
                    aim={
                      drag.kind === 'attack' && drag.from && drag.over
                        ? { attacker: drag.from, target: drag.over }
                        : null
                    }
                    trash={
                      trashOf && {
                        player: trashOf,
                        onSwitch:
                          view.zones[other(trashOf)].trash.length > 0
                            ? () => setTrashOf(other(trashOf))
                            : null,
                        onClose: closeTrash,
                      }
                    }
                    chores={
                      choring
                        ? {
                            ...describeRun(choreRun, nameOf),
                            left: ctl.pendingChores().length,
                            one: () => ctl.doChore(),
                            all: () => ctl.doAllChores(),
                          }
                        : null
                    }
                    commitLabel={commitLabel}
                    commitDescribedBy={commitDescribedBy}
                    watch={
                      drawer
                        ? {
                            ...drawer,
                            why: cap?.why ?? '',
                            toggle: (b) => openDrawer(!drawer.open, b),
                          }
                        : null
                    }
                    focusSignal={focusSignal}
                    onCommitIntent={onCommitIntent}
                    menuOpen={dialog?.kind === 'menu'}
                    onMenu={(b) => openDialog('menu', b)}
                    onLog={(b) => openDialog('matlog', b)}
                    note={noted ? <BlunderNote g={g} /> : null}
                  />
                  <Mat.MatNotes g={g} why={why?.text ?? null} friend={friendSlot} />
                  <Mat.MatHold g={g} />
                </PieceBoundary>
              )}
              <div
                className={
                  drawer
                    ? 'rail mat-drawer'
                    : matOn
                      ? `rail mat-rail${input.keys ? ' keys' : ''}`
                      : rail.stacked
                        ? 'rail stacked'
                        : 'rail'
                }
                {...(drawer
                  ? { role: 'dialog', 'aria-label': 'Reasons and notes', inert: !drawer.open }
                  : {})}
                style={
                  drawer
                    ? Mat!.drawerPlace(L)
                    : matOn
                      ? undefined
                      : {
                          left: rail.x,
                          top: rail.y,
                          width: rail.w,
                          height: rail.h,
                          ['--dec-w' as string]: `${rail.decW}px`,
                        }
                }
              >
                {/* (Before the panel, which stays mounted as it moves between the two places.) */}
                {drawer && MatHead && (
                  <PieceBoundary failed={() => null} onFail={matFailed}>
                    <MatHead
                      open={drawer.open}
                      over={!!view.result}
                      busy={!!dialog}
                      closeCard={closeCard}
                      onClose={() => openDrawer(false)}
                    />
                  </PieceBoundary>
                )}
                {studyRail ? (
                  <div
                    className="study-rail"
                    id="study-rail"
                    tabIndex={-1}
                    style={
                      !stack
                        ? undefined
                        : studyBeside
                          ? { top: logTop, height: mainH, left: L.dock.x + L.dock.w + 8 }
                          : { top: stack.main.top, height: stack.main.h }
                    }
                  >
                    {/* (The drawer has its own title and ✕.) */}
                    {stack && (
                      <div
                        className={`rail-sec-head ${ctl.config.mode === 'watch' && !mainMinimized ? 'over' : ''}`}
                      >
                        <h2>{ctl.config.mode === 'watch' ? 'Watch' : 'Study'}</h2>
                        <SectionButton
                          name="side panel"
                          open={!mainMinimized}
                          onClick={() => setSections({ main: mainMinimized ? 'open' : 'min' })}
                        />
                      </div>
                    )}
                    <div className="rail-sec-body" hidden={mainMinimized}>
                      {studyRail}
                    </div>
                  </div>
                ) : (
                  <>
                    {/* (On the mat this is the hidden log only: the bar has the decision.) */}
                    {matOn
                      ? null
                      : choring
                        ? choreFloat
                          ? decisionPanel(undefined, { title: 'By hand' })
                          : choreBar(undefined)
                        : floatDec && !openingShown
                          ? decisionPanel(undefined, {})
                          : decisionPanel(undefined)}
                    {/* (On the mat, at the midline: MatNotes.) */}
                    {ctl.toast && !matOn && (
                      <p
                        className="toast"
                        style={{
                          top:
                            (rail.stacked ? (coachH ? coachTop : rail.h) : decTop - friendH) - 34,
                        }}
                        role="status"
                      >
                        {ctl.toast}
                        {ctl.session.canForward && (
                          <button type="button" className="linkbtn" onClick={() => ctl.forward()}>
                            ⟳ Forward
                          </button>
                        )}
                      </p>
                    )}
                    <div
                      inert={dialog?.kind === 'trash' || dialog?.kind === 'why' ? true : undefined}
                    >
                      <GameLog
                        top={logTop1}
                        height={logH}
                        section={
                          stack && {
                            minimized: sections.log === 'min',
                            onMinimize: () =>
                              setSections({ log: sections.log === 'min' ? 'open' : 'min' }),
                            onRemove: () => setSections({ log: 'off' }),
                          }
                        }
                        lines={lines}
                        names={names}
                        ticker={logTicker}
                        onLink={() => undefined}
                        onRewindTo={(i) => requestRewind(() => ctl.rewindTo(i))}
                        canRewind={!view.result && !ctl.friend && ctl.canRewind()}
                        hasWhy={(i) => !matOn && ctl.whyAt(i) !== null}
                        onWhy={(i) => {
                          rememberFocus();
                          setDialog({ kind: 'why', index: i });
                        }}
                      />
                    </div>
                    {friendSlot && !matOn && (
                      <div
                        className="friend-slot"
                        style={{ top: coachTop + coachH, width: rail.logW }}
                      >
                        {friendSlot.node}
                      </div>
                    )}
                    {coachRoom && (
                      <div
                        inert={
                          dialog?.kind === 'trash' || dialog?.kind === 'why' ? true : undefined
                        }
                      >
                        <CoachPanel
                          g={g}
                          top={coachTop}
                          height={coachH}
                          mode={cmode}
                          decisionTall={owed}
                          onWhy={() => {
                            const i = ctl.lastWhy();
                            if (i !== null) {
                              rememberFocus();
                              setDialog({ kind: 'why', index: i });
                            }
                          }}
                        />
                      </div>
                    )}
                  </>
                )}
                {/* (On the mat, the menu has all of it.) */}
                {!matOn && (
                  <RailHeader
                    top={0}
                    height={rail.head}
                    noticeH={rail.notice}
                    turnChip={
                      view.turn.phase === 'setup'
                        ? 'Setup'
                        : result
                          ? 'Game over'
                          : names.hotseat
                            ? `${names.player[view.turn.activePlayer]}’s turn`
                            : view.turn.activePlayer === me
                              ? 'Your turn'
                              : `${opponent(names)}’s turn`
                    }
                    myTurn={view.turn.activePlayer === me}
                    menuOpen={dialog?.kind === 'menu'}
                    onMenu={(b) => openDialog('menu', b)}
                    onHome={g.onHome}
                    rewound={ctl.session.rewound}
                    puzzle={puzzleChip}
                  />
                )}
              </div>
              {guideAt &&
                L.mat &&
                guide!.node({ g, at: guideAt, passing: drag.dragging ? null : shown })}
              {!guide && shown && dockRect && (keptShown || !drag.dragging) && (
                <CardDock
                  g={g}
                  handle={shown}
                  pinned={keptShown}
                  sheet={small ? 56 : null}
                  long={isLong(g, shown)}
                  wantFocus={keptFocus}
                  onFocused={() => setKeptFocus(false)}
                  rect={dockRect}
                  corners={!aiming}
                  onKeep={() => {
                    hoverStop();
                    setKept0({ handle: shown, sel: false });
                    setKeptFocus(false);
                    setDock({ handle: null, pinned: false, how: 'hover' });
                  }}
                  section={
                    stack && {
                      minimized: sections.details === 'min' || stack.detailsMax <= BAR_H,
                      onMinimize: () =>
                        setSections({ details: sections.details === 'min' ? 'open' : 'min' }),
                      onWant: setDetailsWant,
                    }
                  }
                  onClose={() => {
                    // Focus goes back to where it was only if it was inside the preview.
                    const inside = !!document.activeElement?.closest('.dock');
                    setDock({ handle: null, pinned: false, how: 'hover' });
                    setKept0(null);
                    if (!inside) return;
                    const back = focusMemory.el;
                    if (back?.isConnected) back.focus();
                    else document.querySelector<HTMLElement>(`[data-handle="${shown}"]`)?.focus();
                  }}
                />
              )}
              {view.rolls && !ctl.readOnly && (
                <DicePiece props={{ ctl, L, me }} failed={() => null} />
              )}
              {countTarget && ui.kind === 'count' && (
                <CountDialog
                  g={g}
                  target={countTarget}
                  n={ui.n}
                  setN={(n) => setUi({ kind: 'count', target: countTarget, n })}
                  onClose={() => {
                    setUi({ kind: 'idle' });
                    document.querySelector<HTMLElement>(`[data-handle="${countTarget}"]`)?.focus();
                  }}
                />
              )}
              {/* (The mat shows its own hits, and has no turn banner: mat/hits.ts.) */}
              {!matOn && (
                <BoardFx
                  view={view}
                  me={me}
                  board={boardEl}
                  turnWords={turnWords.split(' · ')[1] ?? turnWords}
                  resultWords={
                    !view.result || endScreen
                      ? null
                      : !('winner' in view.result)
                        ? ctl.ended
                          ? 'Game ended'
                          : 'Draw'
                        : !names.hotseat && view.result.winner === me
                          ? 'Victory!'
                          : winnerWords(names, view.result.winner)
                  }
                  won={
                    !!view.result &&
                    'winner' in view.result &&
                    (names.hotseat || view.result.winner === me)
                  }
                />
              )}
              {choreFloat &&
                choreBar({
                  board: boardEl,
                  anchor: choreAnchor,
                })}
              {floatDec &&
                !openingShown &&
                decisionPanel({
                  board: boardEl,
                  anchor: floatAnchor,
                  // A battle's prompt covers neither of its two cards.
                  ...(view.battle && !view.result
                    ? {
                        avoid: `[data-handle="${view.battle.attacker}"], [data-handle="${view.battle.target}"]`,
                      }
                    : ui.kind === 'confirm'
                      ? { avoid: `[data-handle="${ui.attacker}"]` }
                      : {}),
                })}
              {bar && (
                <ActionBar
                  g={g}
                  mode={bar.mode}
                  handle={bar.handle}
                  anchor={bar.anchor}
                  label={bar.label}
                  board={boardEl}
                  onTarget={moveHooks.onTarget}
                  onCount={moveHooks.onCount}
                  onDetails={(h) => openInspector(h)}
                />
              )}
              {why && !matOn && (
                <div
                  className="whynot"
                  role="status"
                  style={
                    why.at
                      ? why.at.y > 110
                        ? {
                            left: Math.min(why.at.x, L.boardW - 300),
                            // Above the card, growing upward, so the card stays readable.
                            bottom: Math.max(4, L.H - why.at.y + 6),
                          }
                        : {
                            left: Math.min(why.at.x, L.boardW - 300),
                            top: why.at.y + why.at.h + 6,
                          }
                      : { left: L.axis - 150, top: L.mid.y - 44 }
                  }
                >
                  {why.text}
                </div>
              )}
              {goto && (
                <div
                  className="goto"
                  role="status"
                  style={{ left: L.axis - 160, top: L.mid.y - 70 }}
                >
                  Go to: <kbd>h</kbd> hand · <kbd>c</kbd> Characters · <kbd>l</kbd> Leader row ·{' '}
                  <kbd>m</kbd> midline · <kbd>p</kbd> decision · <kbd>g</kbd> log · Shift for the
                  opponent
                </div>
              )}
              <LazyDialogs
                g={g}
                dialog={dialog}
                lines={lines}
                onClose={closeDialog}
                setDialog={setDialog}
              />
            </div>
            {ending && result && 'winner' in result && (
              <EndingPiece
                failed={() => <Gone onGone={closeEnding} />}
                props={{
                  ...endingOf(result.winner),
                  onDone: () => {
                    closeEnding();
                    // (Once the board can be reached again.)
                    setTimeout(() => document.getElementById('rematch-btn')?.focus(), 0);
                  },
                }}
              />
            )}
            {ctl.curtainFor && (
              <div
                className="curtain"
                role="dialog"
                aria-modal="true"
                aria-labelledby="curtain-title"
              >
                <div className="curtain-card">
                  <h2 id="curtain-title">Pass to {names.player[ctl.curtainFor]}</h2>
                  <p>
                    Both hands are hidden.{' '}
                    <span className="by-key">
                      {names.player[ctl.curtainFor]}: press Space when you are ready.
                    </span>
                  </p>
                  <button
                    type="button"
                    className="btn primary big"
                    autoFocus
                    onClick={() => ctl.liftCurtain()}
                  >
                    I’m {names.player[ctl.curtainFor]} · show my side <kbd>Space</kbd>
                  </button>
                </div>
              </div>
            )}
          </>
        )}
        {/* (Not in the stage: a window too small for it asks too.) */}
        {dialog?.kind === 'leave' && leaving && (
          <LeaveQuestion words={leaving} go={dialog.go} onClose={closeDialog} />
        )}
        <Announcer polite={ctl.polite} assertive={ctl.assertive} />
      </main>
    </GameArt>
  );
}

/** Which footer button Enter may press: only a safe commit (accessibility §3.10, C8). */
function primaryEnterId(g: G): string | null {
  if (g.ctl.newHand) return 'play-hand-btn';
  if (document.getElementById('roll-btn')) return 'roll-btn';
  if (!g.mine) return g.view.result ? 'rematch-btn' : null;
  const k = g.view.decision?.kind;
  if (k === 'block' || k === 'counter')
    return document.getElementById('commit-defence') ? 'commit-defence' : null;
  if (k === 'trigger') return 'trigger-hand';
  // Enter never commits "choose none" on a paid effect's target choice (M4a-09): with nothing
  // picked and none required, the player must click it.
  if (k === 'choose')
    return g.picks.length === 0 && (g.view.decision?.min ?? 0) === 0 ? null : 'choose-done';
  if (k === 'optional') {
    const use = document.getElementById('use-btn');
    return use && use.getAttribute('aria-disabled') !== 'true' ? 'use-btn' : null;
  }
  if (k === 'order') return document.getElementById('order-keep') ? 'order-keep' : 'order-0';
  if (k === 'main' && g.ui.kind === 'confirm') return 'confirm-attack';
  return null;
}

// ---------------------------------------------------------------------------------------------
// The action menu (accessibility §3.4) and the Count dialog (§3.6)
// ---------------------------------------------------------------------------------------------

function anchorOf(handle: string): DOMRect | null {
  return document.querySelector(`[data-handle="${handle}"]`)?.getBoundingClientRect() ?? null;
}

function placeBeside(
  r: DOMRect | null,
  w: number,
  h: number,
  boardW: number,
): { left: number; top: number } {
  if (!r) return { left: 16, top: 40 };
  const right = r.right + 12;
  const left = right + w <= boardW ? right : Math.max(4, r.left - 12 - w);
  const top = Math.max(4, Math.min(r.top, window.innerHeight - h - 8));
  return { left, top };
}

/**
 * The action bar (board.md §4.2, owner 2026-11-30): the selected card's actions as buttons attached
 * to the card, on the board. An attack walks it through three states: the actions (Attack), "Choose
 * a target" while the legal targets are lit, then Confirm once one is chosen. It replaces the
 * action menu the detail view carried; the right panel lists the same actions.
 */
/** What the card bar is for (board.md §4.2): the action differs, the shape does not. */
type BarMode = 'main' | 'defence' | 'event' | 'choose' | 'trigger';

function ActionBar({
  g,
  mode,
  handle,
  anchor,
  label,
  board,
  onTarget,
  onCount,
  onDetails,
}: {
  g: G;
  mode: BarMode;
  handle: string;
  /** Where the bar sits when it is not on a card (your Life, for a Life card's decision). */
  anchor?: string | undefined;
  /** The bar's accessible name. */
  label: string;
  board: HTMLElement | null;
  onTarget: (h: string) => void;
  onCount: (h: string) => void;
  onDetails: (h: string) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const ui = g.ui;
  const c = g.cardOf(handle);
  const items: {
    label: string;
    name?: string;
    key?: string;
    run?: () => void;
    disabled?: string;
    primary?: boolean;
    id?: string;
  }[] = [];
  const back = () => {
    g.setUi({ kind: 'idle' });
    document.querySelector<HTMLElement>(`[data-handle="${handle}"]`)?.focus();
  };
  /** One line above the buttons: what is being decided, in numbers where there are any. */
  let note: string | null = null;
  if (mode === 'defence') {
    // The card that defends carries the running total and the two commits (owner, 2026-11-30).
    const s = g.staging;
    const n = defenceNumbers(g, s);
    const staged = !!s.blocker || s.counters.length > 0;
    const verdict = !n.known
      ? 'the result can’t be worked out here'
      : !n.hits
        ? 'the attack fails'
        : n.ap === n.tp
          ? 'tied: the attacker wins'
          : 'still hits';
    // Counters that do not stop the attack yet: say how much more it takes and that more cards can
    // be added (owner, 2026-12-05: "Confirm Counter" after one card read as the only way on, and
    // sent a defence that saved nothing). The commit is then last, and says "anyway".
    const short = n.known && staged && n.hits && s.counters.length > 0 && !s.blocker;
    note = short
      ? `${num(n.tp)} vs ${num(n.ap)}: ${verdict} · +${num(n.need)} more stops it: tap another lit card`
      : `${num(n.tp)} vs ${num(n.ap)}: ${verdict}${staged ? '' : ' · tap a lit Blocker or Counter card'}`;
    const confirm = {
      label: short
        ? `Play +${num(n.total)} anyway`
        : s.blocker && s.counters.length
          ? `Confirm block and Counter +${num(n.total)}`
          : s.blocker
            ? 'Confirm block'
            : `Confirm Counter +${num(n.total)}`,
      primary: !n.hits || !n.known,
      id: 'bar-defend',
      run: () => commitDefence(g, s),
    };
    if (staged && !short) items.push(confirm);
    items.push({
      label: takeLabel(g, n.known),
      id: 'bar-take-hit',
      run: () => commitDefence(g, NO_STAGING),
    });
    if (short) items.push(confirm);
    if (staged) items.push({ label: 'Clear', run: () => g.setStaging(NO_STAGING) });
  } else if (mode === 'event') {
    // An Event [Counter] in hand: select it, then activate it from its own bar.
    const a = g.legal.activate.get(handle)?.[0];
    note = `[Counter] · rest ${c?.playCost ?? c?.card?.cost ?? 0} DON!!`;
    // (On the mat the panel's row, which says this, is not shown.)
    if (g.L.mat && unpayable(g, handle, a)) note += ` · ⚠ ${UNPAYABLE_NOTE}`;
    if (a)
      items.push({
        label: 'Activate Counter',
        primary: true,
        id: 'bar-event',
        run: () => {
          g.setUi({ kind: 'idle' });
          confirmWaste(g, handle, a, () => g.act(a));
        },
      });
    items.push({ label: 'Cancel', run: back });
  } else if (mode === 'choose') {
    // An effect of this card asks for cards: tap lit ones, then confirm here.
    const p = pickState(g);
    note = `${g.view.decision?.prompt ?? 'Choose'} · ${p.chosen.length} of ${p.max}`;
    items.push({
      label: p.chosen.length === 0 && p.min === 0 ? noneLabel(g, 'Choose none') : 'Confirm choice',
      primary: true,
      id: 'bar-choose',
      ...(p.ready ? { run: () => commitPicks(g) } : { disabled: 'tap a lit card first' }),
    });
    if (p.chosen.length > 0) items.push({ label: 'Reset', run: () => g.setPicks([]) });
  } else if (mode === 'trigger') {
    const activate = g.legal.triggers.find((a) => a.type === 'trigger' && a.activate);
    const toHand = g.legal.triggers.find((a) => a.type === 'trigger' && !a.activate);
    const id = g.ctl.pendingLifeCard();
    note = `${(id && g.cards.get(id)?.name) || 'Your Life card'}: use its [Trigger], or keep it`;
    const why = activate ? null : g.ctl.session.whyNot(g.me, { type: 'trigger', activate: true });
    items.push({
      label: 'Use Trigger',
      id: 'bar-trigger',
      ...(activate ? { run: () => g.act(activate) } : { disabled: why?.text ?? 'not available' }),
    });
    if (toHand)
      items.push({
        label: 'Add to hand',
        primary: true,
        id: 'bar-trigger-hand',
        run: () => g.act(toHand),
      });
  } else if (ui.kind === 'confirm') {
    const atk = g.legal.attacks
      .get(ui.attacker)
      ?.find((a) => a.type === 'attack' && a.target === ui.target);
    if (atk)
      items.push({
        label: 'Confirm',
        name: `Confirm attack on ${g.nameOf(ui.target)}`,
        key: 'Enter',
        primary: true,
        id: 'bar-confirm',
        run: () => g.act(atk),
      });
    items.push({ label: 'Cancel', run: back });
  } else if (ui.kind === 'target') {
    items.push({ label: 'Cancel', run: back });
  } else if (g.mine && g.legal.kind === 'main') {
    // The same list the card's preview shows (moves.ts), then the way into that preview.
    items.push(...mainMoves(g, handle, { onTarget, onCount, onPick: () => undefined }));
    items.push({ label: 'Details', key: 'I', run: () => onDetails(handle) });
  }
  // Sits just above the card (below it when there is no room), inside the board, and holds still
  // once shown (beside.ts).
  const stateKey = `${mode}|${handle}|${ui.kind}|${items.length}|${note ?? ''}`;
  const pos = useBeside(
    ref,
    board,
    anchor ?? `[data-handle="${handle}"]`,
    `${mode}|${handle}`,
    stateKey,
    boundsOf(g.L),
    // Never over the last move, End turn, Rewind or the menu, which the mat has on the board.
    '',
  );
  // The first action takes focus when the bar opens or changes state, as the action menu did.
  useEffect(() => {
    if (ui.kind === 'target') return; // focus is on the first lit target
    // A defence, a choice or a Life card keeps focus where the decision panel put it: the panel
    // stays the keyboard's place for those, with its own rules for what Enter may send.
    if (mode !== 'main' && mode !== 'event') return;
    ref.current
      ?.querySelector<HTMLElement>('[role="menuitem"]:not([aria-disabled="true"])')
      ?.focus({ preventScroll: true });
  }, [handle, ui.kind, mode]);
  const run = (i: (typeof items)[number]) => {
    if (i.disabled || !i.run) return;
    i.run();
  };
  const why = items.filter((i) => i.disabled);
  return (
    <div
      ref={ref}
      className={`actionbar ${mode === 'main' ? ui.kind : mode}`}
      role="menu"
      aria-label={label}
      aria-orientation="horizontal"
      style={pos ? { left: pos.left, top: pos.top } : { left: 0, top: 0, opacity: 0 }}
      onKeyDown={(e) => {
        const els = [...(ref.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])];
        const i = els.indexOf(document.activeElement as HTMLElement);
        const step =
          e.key === 'ArrowRight' || e.key === 'ArrowDown'
            ? 1
            : e.key === 'ArrowLeft' || e.key === 'ArrowUp'
              ? els.length - 1
              : 0;
        if (step) {
          e.preventDefault();
          e.stopPropagation();
          els[(i + step) % els.length]?.focus();
        } else if (e.key === 'Enter' || e.key === ' ') {
          // The focused button's own click; keep the board's Enter handler out of it.
          e.stopPropagation();
        } else if (e.key !== 'Escape' && e.key !== 'Tab') {
          const hit = items.find((x) => x.key && x.key.toLowerCase() === e.key.toLowerCase());
          if (hit) {
            e.preventDefault();
            e.stopPropagation();
            run(hit);
          }
        }
      }}
    >
      {mode === 'main' && ui.kind === 'target' && (
        <span className="ab-note" role="status">
          Choose a target: tap it or draw a line to it
        </span>
      )}
      {/* Not a live region: the decision panel already announces these numbers. */}
      {note && <span className="ab-note">{note}</span>}
      <div className="ab-row">
        {items.map((i) => {
          const gl = glyph(i.label);
          // The visible words start the accessible name (WCAG 2.5.3); the rest is read, not shown.
          const m = /^(Activate)(: .*)$/.exec(gl.text) ?? /^(Confirm)( .*)$/.exec(i.name ?? '');
          return (
            <button
              key={i.label}
              id={i.id}
              type="button"
              role="menuitem"
              className={`mi${i.primary ? ' primary' : ''}`}
              aria-disabled={i.disabled ? true : undefined}
              aria-keyshortcuts={i.key}
              title={m && m[1] === 'Activate' ? gl.text : undefined}
              onClick={() => run(i)}
            >
              {gl.glyph && (
                <span className="mi-g" aria-hidden="true">
                  {gl.glyph}
                </span>
              )}
              <span className="mi-t">
                {m ? m[1] : gl.text}
                {m && <span className="sr-only">{m[2]}</span>}
              </span>
              {i.key && i.key !== 'Enter' && <kbd aria-hidden="true">{i.key}</kbd>}
            </button>
          );
        })}
      </div>
      {why.map((i) => (
        <p key={i.label} className="ab-why">
          {glyph(i.label).text.replace(/^Activate: .*/, 'Activate')}: {i.disabled}
        </p>
      ))}
    </div>
  );
}

/** A menu label's leading glyph is decoration: it is kept out of the accessible name (F13). */
function glyph(label: string): { glyph: string; text: string } {
  const m = /^([▶⚔◆✦⌖])\s+(.*)$/u.exec(label);
  return m ? { glyph: m[1]!, text: m[2]! } : { glyph: '', text: label };
}

function CountDialog({
  g,
  target,
  n,
  setN,
  onClose,
}: {
  g: G;
  target: string;
  n: number;
  setN: (n: number) => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const max = g.view.don[g.me].active;
  const c = g.cardOf(target);
  const pos = placeBeside(anchorOf(target), 280, 150, g.L.boardW);
  useLayoutEffect(() => {
    ref.current?.querySelector<HTMLElement>('[role="spinbutton"]')?.focus();
  }, [target, g.L.boardW]);
  const give = () => {
    const a = g.legal.give.get(target);
    if (!a) return;
    const id = donIntent(target);
    g.ctl.actSequence(
      Array.from({ length: n }, () => a),
      id,
    );
    resetDonIntent();
    onClose();
  };
  const name = c?.zone === 'leader' ? 'your Leader' : g.nameOf(target);
  return (
    <div
      ref={ref}
      className="popmenu count"
      role="dialog"
      aria-label={`Give DON!! to ${name}`}
      style={pos}
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === 'Escape') {
          e.preventDefault();
          onClose();
        } else if (e.key === 'Enter') {
          e.preventDefault();
          give();
        } else if (e.key === 'ArrowUp' || e.key === '+' || e.key === '=') {
          e.preventDefault();
          setN(Math.min(max, n + 1));
        } else if (e.key === 'ArrowDown' || e.key === '-') {
          e.preventDefault();
          setN(Math.max(1, n - 1));
        } else if (/^[1-9]$/.test(e.key)) {
          e.preventDefault();
          setN(Math.min(max, Number(e.key)));
        }
      }}
    >
      <div className="ph">Give DON!! to {name}</div>
      <div className="row">
        <button
          type="button"
          className="btn small"
          aria-label="One fewer"
          onClick={() => setN(Math.max(1, n - 1))}
        >
          −
        </button>
        <span
          role="spinbutton"
          tabIndex={0}
          aria-valuemin={1}
          aria-valuemax={max}
          aria-valuenow={n}
          aria-valuetext={`${n}: ${name} ${num((c?.power ?? 0) + n * 1000)}`}
          aria-label={`DON!! to give, ${n} of ${max} active`}
          className="spin num"
        >
          {n}
        </span>
        <button
          type="button"
          className="btn small"
          aria-label="One more"
          onClick={() => setN(Math.min(max, n + 1))}
        >
          +
        </button>
        <span className="subtle">of {max}</span>
      </div>
      <p className="small" aria-live="polite">
        {name}: <Arrows text={`${num(c?.power)} → ${num((c?.power ?? 0) + n * 1000)}`} /> this turn
      </p>
      <div className="row">
        <button type="button" className="btn small" onClick={onClose}>
          Cancel <kbd>Esc</kbd>
        </button>
        <button type="button" className="btn small primary" onClick={give}>
          Give {n} <kbd>Enter</kbd>
        </button>
      </div>
    </div>
  );
}

/**
 * Two live regions from load, never removed (accessibility §9.3). Polite alternates two nodes.
 * Assertive writes a fresh child node per message into an `aria-live="assertive"` region and
 * empties it a second later: NVDA with Firefox announces `role="alert"` only when the alert first
 * appears, so a changing text is spoken once and then never again (M3 pass FF1), and a region that
 * keeps its text is re-read when a dialog closes (F6b).
 */
function Announcer({
  polite,
  assertive,
}: {
  polite: { text: string; seq: number; source?: 'game' | 'coach' };
  assertive: { text: string; seq: number; source?: 'game' | 'coach' };
}) {
  const a = polite.seq % 2 === 0;
  const [spent, setSpent] = useState(0);
  useEffect(() => {
    if (!assertive.text) return;
    const t = setTimeout(() => setSpent(assertive.seq), 1000);
    return () => clearTimeout(t);
  }, [assertive.seq, assertive.text]);
  return (
    <>
      <div
        id="announce-polite"
        className="sr-only"
        role="status"
        aria-live="polite"
        data-source={polite.source ?? 'game'}
      >
        <span>{a ? spokenArrows(polite.text) : ''}</span>
        <span>{a ? '' : spokenArrows(polite.text)}</span>
      </div>
      <div id="announce-assertive" className="sr-only" aria-live="assertive" aria-atomic="false">
        {assertive.text && spent !== assertive.seq ? (
          <p key={assertive.seq} data-seq={assertive.seq} data-source={assertive.source ?? 'game'}>
            {spokenArrows(assertive.text)}
          </p>
        ) : null}
      </div>
    </>
  );
}

export { commitDefence, defendingTarget };
