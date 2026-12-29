/**
 * Opening the sealed packs (slice 17; a live 3D pack since 2026-12-15, the owner's review).
 *
 * The next pack is in frame, sealed: it tilts under the pointer (pack-stage.ts) until Open pack is
 * pressed. The strip is torn down its side and the cards swing out onto the pile, which spins and lands
 * face up (the top card's face shows as it turns, owner 2026-12-17). Next card
 * (or a drag) throws the top card aside; the one under it is already there to be seen. A card above
 * Rare gathers light and bursts when it comes to the top (hit-fx.ts). After the last card, Next pack
 * brings the next one in, sealed.
 *
 * Every card of the pack is one element for as long as the pack is in hand, so the card that is
 * thrown is always the one that was on top, and its image is loaded before it is turned.
 *
 * All the movement is for Effects on Full with motion not reduced: otherwise the pack is a still
 * picture and each card is simply there, face up. The buttons and arrow keys do everything a drag
 * does.
 */
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from 'react';
import { gsap } from 'gsap';
import type { Card } from '@optcg/cards';
import { CardFace, imageCandidates } from '../art/index.ts';
import { useCardBacks, DEFAULT_BACKS } from '../art/cardBacks.ts';
import { fxOn } from '../art/effects.ts';
import { finishOf, HitFx, hitWord, TIERS, tierOf } from './hit-fx.ts';
import type { PackStage } from './pack-stage.ts';
import './pack-opening.css';

/** The pack's picture: the flat front the 3D pack wears, also shown as it is for a still. */
export const packArt = (): string => `${import.meta.env.BASE_URL}pack/op18-art.webp`;
/** The tear ends by itself; this is for a page whose frames have stopped (a tab in the back). */
const TEAR_LIMIT_MS = 5000;
/** How long the main button ignores a press once the tear has ended by itself. */
const HOLD_MS = 400;

const RARITY: Record<string, string> = {
  C: 'Common',
  UC: 'Uncommon',
  R: 'Rare',
  SR: 'Super Rare',
  SEC: 'Secret Rare',
  L: 'Leader',
};
export const rarityWord = (code: string): string => RARITY[code] ?? code;

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** The pile's spin as it lands: from edge on, where the 3D cards leave it, round and face up. */
const SPIN = { from: 90, to: 720, seconds: 0.95 };

/** A tap on a card: moved less than this many pixels, and let go within this many milliseconds. */
const TAP_SLOP = 8;
const TAP_MS = 500;

/** The time `ms` from now, on the clock of a pointer event. */
const fromNow = (ms: number): number => performance.now() + ms;

/** The six packs as small pictures: opened ones faded, the one in hand outlined. */
function PackRow({ n, total, opened }: { n: number; total: number; opened: number }) {
  return (
    <ol className="pk-row" aria-hidden="true">
      {Array.from({ length: total }, (_, i) => (
        <li
          key={i}
          className={`${i + 1 === n ? 'now' : ''}${i < opened && i + 1 !== n ? ' done' : ''}`}
        >
          <img src={packArt()} alt="" width={30} height={50} />
        </li>
      ))}
    </ol>
  );
}

export function PackOpening({
  n,
  total,
  opened,
  set,
  pack,
  arts,
  cards,
  onInspect,
  onOpen,
  onNextPack,
  onShowPack,
  onSkip,
}: {
  /** Which pack, from 1. */
  n: number;
  total: number;
  /** How many packs are open already. */
  opened: number;
  set: string;
  pack: readonly string[];
  /** The printing each card came as; null for its first. */
  arts: readonly (string | null)[];
  cards: ReadonlyMap<string, Card>;
  onInspect: (id: string, from: HTMLElement) => void;
  /** This pack is opened. */
  onOpen: () => void;
  /** After the last card: bring the next pack in, or go on to the builder after the last one. */
  onNextPack: () => void;
  /** Leave the cards for the pack laid out whole. */
  onShowPack: () => void;
  /** Open every pack that is left and go to the full pool. */
  onSkip: () => void;
}) {
  const [motion] = useState(fxOn);
  const [step, setStep] = useState<{ n: number; phase: 'sealed' | 'tear' | 'cards' }>({
    n,
    phase: 'sealed',
  });
  const phase = step.n === n ? step.phase : 'sealed';
  /** The 3D pack: being fetched, running, or not to be had (no WebGL, or nothing may move). */
  const [gl, setGl] = useState<'loading' | 'on' | 'off'>(motion ? 'loading' : 'off');
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<PackStage | null>(null);
  const dealt = useRef(0);
  const main = useRef<HTMLButtonElement>(null);
  const backs = useCardBacks();
  const back = backs.card ?? DEFAULT_BACKS.card;

  // The 3D pack is made once and kept for all six packs.
  useEffect(() => {
    const c = canvas.current;
    if (!motion || !c) return;
    let alive = true;
    let made: PackStage | null = null;
    // A lost context shows the still pack; once the browser gives it back, the 3D pack returns.
    const lost = () => setGl('off');
    const regained = () => {
      if (!alive || !made) return;
      stage.current = made;
      setGl('on');
    };
    c.addEventListener('webglcontextlost', lost);
    c.addEventListener('webglcontextrestored', regained);
    void import('./pack-stage.ts')
      .then(async ({ PackStage }) => {
        if (!alive) return;
        made = new PackStage(c, { art: packArt(), back, set });
        await made.ready;
        if (!alive) return;
        stage.current = made;
        setGl('on');
      })
      .catch(() => alive && setGl('off'));
    return () => {
      alive = false;
      c.removeEventListener('webglcontextlost', lost);
      c.removeEventListener('webglcontextrestored', regained);
      stage.current = null;
      made?.dispose();
    };
  }, [motion, back, set]);

  /** Lines the 3D scene up with the page's card pile. */
  const fit = useCallback(() => {
    const c = canvas.current;
    const spot = root.current?.querySelector<HTMLElement>('.pk-spot');
    if (!c || !spot || !stage.current) return;
    const a = c.getBoundingClientRect();
    const b = spot.getBoundingClientRect();
    if (a.width === 0 || b.width === 0) return;
    stage.current.fit({
      w: a.width,
      h: a.height,
      cx: b.left + b.width / 2 - a.left,
      cy: b.top + b.height / 2 - a.top,
      card: b.width,
    });
  }, []);
  useEffect(() => {
    if (gl !== 'on' || !root.current) return;
    const o = new ResizeObserver(fit);
    o.observe(root.current);
    return () => o.disconnect();
  }, [gl, fit]);

  // Each sealed pack comes into frame.
  useLayoutEffect(() => {
    if (gl !== 'on' || phase !== 'sealed') return;
    fit();
    stage.current?.deal(dealt.current === 0);
    dealt.current = n;
  }, [gl, phase, n, fit]);
  // The cards take over from the 3D stack.
  useLayoutEffect(() => {
    if (phase === 'cards') stage.current?.stop();
  }, [phase]);

  const toCards = useCallback(() => setStep({ n, phase: 'cards' }), [n]);
  // The tear ended by itself, and "Show the cards" became "Next card" under the pointer: a press
  // meant for the first must not throw the first card away, so the button waits a moment.
  const [held, setHeld] = useState(false);
  const torn = useCallback(() => {
    setHeld(true);
    toCards();
  }, [toCards]);
  useEffect(() => {
    if (!held) return;
    const t = window.setTimeout(() => setHeld(false), HOLD_MS);
    return () => window.clearTimeout(t);
  }, [held]);
  const open = () => {
    onOpen();
    if (!motion) return toCards();
    setStep({ n, phase: 'tear' });
    if (gl === 'on' && stage.current) {
      stage.current.open(torn);
      return;
    }
    const still = root.current?.querySelector('.pk-still');
    if (!still) return toCards();
    gsap
      .timeline({ onComplete: torn })
      .to(still, { rotation: -3, scale: 1.06, duration: 0.2, ease: 'power2.out' })
      .to(still, { y: 60, rotation: 8, autoAlpha: 0, duration: 0.3, ease: 'power2.in' });
  };
  useEffect(() => {
    if (phase !== 'tear') return;
    const t = window.setTimeout(torn, TEAR_LIMIT_MS);
    return () => window.clearTimeout(t);
  }, [phase, torn]);

  // The main button keeps the focus from the pack, through the tear, and into the cards.
  useEffect(() => {
    main.current?.focus({ preventScroll: true });
    root.current?.scrollIntoView?.({ block: 'nearest' });
  }, [phase, n]);

  // The pointer over the sealed pack, from its middle: -1 to 1 across and down the pack.
  const at = (e: ReactPointerEvent<HTMLElement>) => {
    const r = root.current!.querySelector('.pk-spot')!.getBoundingClientRect();
    return {
      x: (e.clientX - r.left - r.width / 2) / (r.width * 0.6),
      y: (e.clientY - r.top - r.height / 2) / (r.width * 0.6 * 1.66),
    };
  };
  const live = gl === 'on' && phase === 'sealed';

  return (
    <div
      ref={root}
      className={`pk${motion ? ' moving' : ''}`}
      data-phase={phase}
      data-gl={gl}
      data-testid="pack-opening"
    >
      <canvas ref={canvas} className="pk-gl" aria-hidden="true" />
      {phase === 'sealed' ? (
        <>
          <div
            className="pk-stage"
            onPointerMove={(e) => live && stage.current?.point(at(e))}
            onPointerLeave={() => live && stage.current?.point(null)}
            onPointerDown={(e) => {
              if (!live || e.button !== 0) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              stage.current?.grab(at(e));
            }}
            onPointerUp={(e) => {
              stage.current?.release();
              stage.current?.point(e.pointerType === 'mouse' ? at(e) : null);
            }}
            onPointerCancel={() => {
              stage.current?.release();
              stage.current?.point(null);
            }}
          >
            <div className="pk-spot">
              {gl !== 'on' && <img className="pk-still" src={packArt()} alt="" />}
            </div>
          </div>
          <div className="pk-side">
            <PackRow n={n} total={total} opened={opened} />
            <h3 className="pk-title">
              Pack {n} of {total}
            </h3>
            <p className="pk-hint">
              {gl === 'on' ? 'Move over it to tilt it. ' : ''}
              {pack.length} cards inside.
            </p>
            <p className="pk-controls">
              <button ref={main} type="button" className="btn primary" onClick={open}>
                Open pack
              </button>
            </p>
            <p className="pk-controls pk-leave">
              <button type="button" className="linkbtn" onClick={onSkip}>
                Skip to the full pool
              </button>
            </p>
          </div>
        </>
      ) : (
        <Cards
          key={n}
          live={phase === 'cards'}
          held={held}
          motion={motion}
          n={n}
          total={total}
          opened={opened}
          pack={pack}
          arts={arts}
          cards={cards}
          back={back}
          main={main}
          onLive={toCards}
          onInspect={onInspect}
          onNextPack={onNextPack}
          onShowPack={onShowPack}
          onSkip={onSkip}
        />
      )}
    </div>
  );
}

/** The printing a card of the pack came as. */
const printing = (c: Card | undefined, art: string | null | undefined) =>
  c?.artworks.find((a) => a.artworkId === art) ?? c?.artworks[0];

/** Where a card lies in the pile, `d` cards down: a hair lower and askew, enough to read as a stack. */
const slot = (i: number, d: number) => {
  const jit = Math.sin(i * 12.9898) * 0.5;
  return { x: d ? jit * 2 : 0, y: Math.min(d, 4) * 1.5, rotation: d ? jit * 0.7 : 0, scale: 1 };
};

/** The twelve cards of an opened pack, and the words and buttons beside them. */
function Cards({
  live,
  held,
  motion,
  n,
  total,
  opened,
  pack,
  arts,
  cards,
  back,
  main,
  onLive,
  onInspect,
  onNextPack,
  onShowPack,
  onSkip,
}: {
  /** False while the pack is still being torn: the cards load, unseen. */
  live: boolean;
  /** The cards have just come up by themselves: the main button waits. */
  held: boolean;
  motion: boolean;
  n: number;
  total: number;
  opened: number;
  pack: readonly string[];
  /** The printing each card came as; null for its first. */
  arts: readonly (string | null)[];
  cards: ReadonlyMap<string, Card>;
  /** The card back, seen as the pile spins. */
  back: string;
  main: RefObject<HTMLButtonElement | null>;
  onLive: () => void;
  onInspect: (id: string, from: HTMLElement) => void;
  onNextPack: () => void;
  onShowPack: () => void;
  onSkip: () => void;
}) {
  const [at, setAt] = useState(0);
  const els = useRef<(HTMLButtonElement | null)[]>([]);
  const pile = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const word = useRef<HTMLSpanElement>(null);
  const under = useRef<HTMLCanvasElement>(null);
  const over = useRef<HTMLCanvasElement>(null);
  const fx = useRef<HitFx | null>(null);
  /** The card gathering light now: pressing Next lets it go at once. */
  const charge = useRef<gsap.core.Timeline | null>(null);
  /** The whole show of a card above Rare, stopped when it leaves the top. */
  const show = useRef<gsap.core.Timeline | null>(null);
  /** The card on top now, for what was asked for a moment ago; and those whose show has begun. */
  const here = useRef(0);
  const cheered = useRef(new Set<number>());
  /** Until when the pile is settling: the pointer does not tilt the top card. */
  const busy = useRef(0);
  /**
   * The drag of the card in hand. The pointer is captured from the press on, so its release is always
   * seen, wherever it happens; and whatever moves the pile another way ends it (`letGo`).
   */
  const drag = useRef<{
    id: number;
    sx: number;
    sy: number;
    w: number;
    swing: number;
    moved: boolean;
    trail: { t: number; x: number; y: number }[];
  } | null>(null);
  const letGo = () => {
    drag.current = null;
    for (const el of els.current) el?.classList.remove('held');
  };
  /** The whole frame, which goes dark while a card gathers light. */
  const room = () => stage.current?.closest<HTMLElement>('.pk') ?? null;
  const flipOf = (i: number) => els.current[i]?.querySelector<HTMLElement>('.pk-flip') ?? null;

  // Every image of the pack, fetched during the tear.
  useEffect(() => {
    const kept: HTMLImageElement[] = [];
    for (const [i, id] of pack.entries()) {
      const url = imageCandidates(printing(cards.get(id), arts[i]))[0];
      if (!url) continue;
      const img = new Image();
      img.src = url;
      kept.push(img);
    }
    return () => {
      kept.length = 0;
    };
  }, [pack, arts, cards]);

  // The pile at rest, before it is first seen.
  useLayoutEffect(() => {
    if (!motion) return;
    els.current.forEach((el, i) => {
      if (el) gsap.set(el, { ...slot(i, i), zIndex: 50 - i });
    });
  }, [motion]);

  /**
   * The pile spins on from where the 3D stack left it edge on, and lands face up. While it turns only
   * the top card and a card back are drawn, so its face and its back show in turn.
   */
  const spin = useRef<gsap.core.Tween | null>(null);
  useLayoutEffect(() => {
    const p = pile.current;
    if (!live || !motion || !p) return;
    busy.current = fromNow(SPIN.seconds * 1000 + 50);
    p.dataset.spin = '';
    const t = gsap.fromTo(
      p,
      { rotationY: SPIN.from, transformPerspective: 1100 },
      {
        rotationY: SPIN.to,
        duration: SPIN.seconds,
        ease: 'power2.out',
        clearProps: 'transform',
        onComplete: () => delete p.dataset.spin,
      },
    );
    spin.current = t;
    return () => {
      t.kill();
      spin.current = null;
      delete p.dataset.spin;
    };
  }, [live, motion]);

  /** A band of light runs across a foil card once as it comes to the top (owner, 2026-12-17). */
  const shine = useCallback(
    (i: number) => {
      const el = els.current[i];
      if (!el || !finishOf(cards.get(pack[i] ?? ''), arts[i] ?? undefined)) return;
      // Off and on again, so the sweep runs once more if the card comes back to the top.
      delete el.dataset.shine;
      void el.offsetWidth;
      el.dataset.shine = '';
    },
    [cards, pack, arts],
  );

  /** A card above Rare comes to the top: it gathers light, then bursts. Once each. */
  const cheer = useCallback(
    (i: number) => {
      const el = els.current[i];
      const flip = flipOf(i);
      const tier = tierOf(cards.get(pack[i] ?? ''), arts[i] ?? undefined);
      if (!el || !flip || !tier || i !== here.current || cheered.current.has(i)) return;
      if (drag.current) return;
      cheered.current.add(i);
      const look = TIERS[tier];
      if (!fx.current && under.current && over.current)
        fx.current = new HitFx(under.current, over.current);
      const f = fx.current;
      const c = under.current?.getBoundingClientRect();
      const r = pile.current?.getBoundingClientRect();
      if (f && c && r)
        f.aim(r.left + r.width / 2 - c.left, r.top + r.height / 2 - c.top, r.width, look);
      const light = f?.light ?? { beams: 0, glow: 0 };
      const big = tier === 'secret' || tier === 'alt' || tier === 'special';
      let next = 0;
      const tremble = { k: 0 };
      // Gathering: the card lifts and trembles harder and harder, light leaking from under it.
      const tl = gsap.timeline();
      charge.current = tl;
      show.current = tl;
      busy.current = fromNow(look.charge * 1000 + 1100);
      el.dataset.charging = '';
      tl.to(room(), { '--pk-dim': big ? 0.72 : 0.5, duration: 0.3 }, 0)
        .to(flip, { rotationX: 0, rotationY: 0, duration: 0.2 }, 0)
        .to(el, { y: -14, scale: 1.06, duration: look.charge, ease: 'power2.in' }, 0)
        .to(light, { glow: 1, duration: look.charge, ease: 'power2.in' }, 0)
        .to(
          tremble,
          {
            k: 1,
            duration: look.charge,
            ease: 'power1.in',
            onUpdate: () => {
              const k = tremble.k;
              gsap.set(flip, {
                x: (Math.random() - 0.5) * 7 * k,
                rotation: (Math.random() - 0.5) * 3 * k,
              });
              if (tl.time() > next) {
                next = tl.time() + 0.05;
                f?.gather(Math.round(3 + 9 * k));
              }
            },
          },
          0,
        )
        // Let go: it leaps toward you and lands, and the burst goes off.
        .addLabel('go', look.charge)
        .set(flip, { x: 0, rotation: 0 }, 'go')
        .to(el, { y: -30, scale: big ? 1.3 : 1.2, duration: 0.3, ease: 'power3.out' }, 'go')
        .add(() => {
          charge.current = null;
          delete el.dataset.charging;
          f?.burst(look.sparks);
          shine(i);
        }, 'go+=0.1')
        .to(light, { beams: 1, duration: 0.25 }, 'go+=0.1')
        .fromTo(
          word.current,
          { autoAlpha: 0, scale: 2.2, rotation: -9 },
          { autoAlpha: 1, scale: 1, rotation: -5, duration: 0.34, ease: 'back.out(1.7)' },
          'go+=0.16',
        )
        .to(el, { y: 0, scale: 1, duration: 0.42, ease: 'bounce.out' }, 'go+=0.5')
        .add(() => f?.ring(), 'go+=0.66')
        .to(
          stage.current,
          { keyframes: { x: [0, -8, 7, -5, 3, 0], y: [0, 5, -4, 3, -1, 0] }, duration: 0.36 },
          'go+=0.64',
        )
        .to(word.current, { autoAlpha: 0, y: -24, duration: 0.4, ease: 'power2.in' }, 'go+=1.7')
        .set(word.current, { y: 0 })
        // The room comes back; the card keeps a little of the light while it is in hand.
        .to(room(), { '--pk-dim': 0, duration: 0.6 }, 'go+=1.5')
        .to(light, { beams: big ? 0.45 : 0, glow: 0.4, duration: 0.8 }, 'go+=1.5');
      f?.start();
    },
    [cards, pack, arts, shine],
  );

  /** The light goes out as a card above Rare leaves the top. */
  const dim = () => {
    show.current?.kill();
    show.current = null;
    charge.current = null;
    const el = els.current[at];
    const flip = flipOf(at);
    if (el) delete el.dataset.charging;
    if (flip) {
      gsap.killTweensOf(flip);
      gsap.set(flip, { x: 0, rotation: 0 });
    }
    const f = fx.current;
    if (f) gsap.to(f.light, { beams: 0, glow: 0, duration: 0.25, overwrite: true });
    gsap.to(stage.current, { x: 0, y: 0, duration: 0.2 });
    gsap.to(room(), { '--pk-dim': 0, duration: 0.25 });
    if (word.current) gsap.to(word.current, { autoAlpha: 0, duration: 0.15, overwrite: true });
  };

  // The first card has its moment once the pile has landed.
  useEffect(() => {
    if (!live || !motion) return;
    const t = gsap.delayedCall(SPIN.seconds + 0.1, () => cheer(0));
    return () => {
      t.kill();
    };
  }, [live, motion, cheer]);
  useEffect(
    () => () => {
      show.current?.kill();
      fx.current?.stop();
    },
    [],
  );

  const last = at >= pack.length - 1;
  /** To the next or the previous card. A throw says where the card in hand goes. */
  const go = (d: 1 | -1, thrown?: { dx: number; dy: number; pace: number }) => {
    if (!live) return;
    // Pressed on while the pile is still spinning: it lands at once.
    if (spin.current?.isActive()) spin.current.progress(1);
    if (d === 1 && motion && !thrown) {
      // Pressed on before a card above Rare has had its moment: it has it now, and stays.
      cheer(at);
      const gathering = charge.current;
      charge.current = null;
      if (gathering) {
        gathering.seek('go', false);
        return;
      }
    }
    const next = at + d;
    if (next < 0 || next >= pack.length) return;
    // A card that leaves the top takes no focus with it: the arrow keys go on working.
    if (pile.current?.contains(document.activeElement))
      main.current?.focus({ preventScroll: true });
    setAt(next);
    letGo();
    if (!motion) return;
    busy.current = fromNow(350);
    dim();
    here.current = next;
    const w = pile.current?.offsetWidth ?? 240;
    if (d === 1) {
      const el = els.current[at];
      if (el) {
        // The card in hand, over everything, goes the way it was thrown.
        const dx = thrown?.dx ?? 1;
        const dy = thrown?.dy ?? -0.14;
        const len = Math.hypot(dx, dy) || 1;
        const travel = clamp((thrown?.pace ?? 0) * 0.3, w * 1.25, w * 2.4);
        gsap.killTweensOf(el);
        const flip = flipOf(at);
        if (flip) {
          gsap.killTweensOf(flip);
          gsap.set(flip, { rotationX: 0, rotationY: 0, x: 0, rotation: 0 });
        }
        gsap.set(el, { zIndex: 100 + at });
        gsap.to(el, {
          x: `+=${(dx / len) * travel}`,
          y: `+=${(dy / len) * travel}`,
          rotation: `+=${(dx / len) * 22}`,
          scale: 1,
          duration: 0.55,
          ease: 'power2.out',
        });
        gsap.to(el, { autoAlpha: 0, duration: 0.24, delay: 0.24, ease: 'power1.in' });
      }
    } else {
      const el = els.current[next];
      if (el) {
        gsap.killTweensOf(el);
        gsap.fromTo(
          el,
          { x: -w * 1.15, y: -w * 0.1, rotation: -14, scale: 1, autoAlpha: 1, zIndex: 100 },
          { x: 0, y: 0, rotation: 0, duration: 0.55, ease: 'power3.out' },
        );
        gsap.set(el, { zIndex: 50 - next, delay: 0.55 });
      }
    }
    // The pile closes up, or makes room.
    for (let i = d === 1 ? next : next + 1; i < pack.length; i++) {
      const el = els.current[i];
      if (!el) continue;
      gsap.killTweensOf(el);
      gsap.set(el, { zIndex: 50 - i, autoAlpha: 1 });
      gsap.to(el, { ...slot(i, i - next), duration: 0.35, ease: 'power3.out' });
    }
    if (d === 1) gsap.delayedCall(0.2, () => cheer(next));
    // A foil that is not a hit shines as it comes up; a hit shines as it bursts.
    if (!tierOf(cards.get(pack[next] ?? ''), arts[next] ?? undefined)) shine(next);
  };

  const onKey = (ev: KeyboardEvent) => {
    if (!live || ev.altKey || ev.ctrlKey || ev.metaKey) return;
    if (ev.key === 'ArrowRight') go(1);
    else if (ev.key === 'ArrowLeft') go(-1);
    else return;
    ev.preventDefault();
  };

  // Dragging the card in hand: it follows the pointer and leans into the pull; let go fast or far
  // and it is thrown, otherwise it springs back onto the pile.
  /**
   * The press on the card in hand. Only a tap opens the card (owner, 2026-12-17): a press that has not
   * moved and is let go within `TAP_MS`. A drag, a throw or a long hold never does.
   */
  const press = useRef<{ x: number; y: number; t: number; moved: boolean } | null>(null);
  const speed = (trail: { t: number; x: number; y: number }[]) => {
    const b = trail[trail.length - 1];
    // The last tenth of a second of the drag, so a pause before letting go is not a throw.
    const a = trail.find((p) => b && b.t - p.t < 100);
    if (!a || !b || b.t === a.t) return { x: 0, y: 0 };
    const dt = (b.t - a.t) / 1000;
    return { x: (b.x - a.x) / dt, y: (b.y - a.y) / dt };
  };
  const onDown = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (e.button !== 0) return;
    press.current = { x: e.clientX, y: e.clientY, t: e.timeStamp, moved: false };
    if (!motion || drag.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const r = e.currentTarget.getBoundingClientRect();
    drag.current = {
      id: e.pointerId,
      sx: e.clientX,
      sy: e.clientY,
      w: r.width,
      // Held by its top half it swings one way, by its bottom half the other, as a real card does.
      swing: e.clientY - r.top < r.height / 2 ? 1 : -1,
      moved: false,
      trail: [{ t: e.timeStamp, x: e.clientX, y: e.clientY }],
    };
  };
  const lean = (flip: HTMLElement | null, rx: number, ry: number) => {
    if (flip)
      gsap.to(flip, {
        rotationX: rx,
        rotationY: ry,
        duration: 0.35,
        ease: 'power2.out',
        overwrite: 'auto',
      });
  };
  /** The foil's light runs with the pointer; where it is over the card, 0 to 1 each way. */
  const light = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const x = clamp((e.clientX - r.left) / r.width, 0, 1);
    const y = clamp((e.clientY - r.top) / r.height, 0, 1);
    el.style.setProperty('--hx', String(x));
    el.style.setProperty('--hy', String(y));
    return { x, y };
  };
  const onMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const el = e.currentTarget;
    const d = drag.current;
    const p = press.current;
    if (p && Math.hypot(e.clientX - p.x, e.clientY - p.y) >= TAP_SLOP) p.moved = true;
    if (!motion) return;
    // No button is down: the release was missed, so the card goes back to the pile.
    if (d && e.pointerType === 'mouse' && (e.buttons & 1) === 0) return onUp(e, true);
    if (d && d.id !== e.pointerId) return;
    if (!d) {
      // Over the card: it tilts to the pointer, and the foil's light runs with it.
      if (e.pointerType !== 'mouse' || e.timeStamp < busy.current) return;
      const { x, y } = light(e);
      lean(flipOf(at), (0.5 - y) * 18, (x - 0.5) * 22);
      return;
    }
    const dx = e.clientX - d.sx;
    const dy = e.clientY - d.sy;
    if (!d.moved) {
      if (Math.hypot(dx, dy) < TAP_SLOP) return;
      d.moved = true;
      if (show.current) dim();
      gsap.killTweensOf(el);
      el.classList.add('held');
    }
    d.trail.push({ t: e.timeStamp, x: e.clientX, y: e.clientY });
    if (d.trail.length > 12) d.trail.shift();
    const v = speed(d.trail);
    gsap.set(el, { x: dx, y: dy, rotation: (dx / d.w) * 9 * d.swing, scale: 1.03 });
    lean(flipOf(at), clamp(v.y / 110, -9, 9), clamp(v.x / 110, -9, 9));
  };
  // Chromium gives no click to the tap after a fling. The card's moves are ours, so there is none
  // (`play/game/drag.tsx` has the same). React's own `onTouchMove` cannot say so: it is passive.
  useEffect(() => {
    const el = pile.current;
    const noFling = (e: TouchEvent) => {
      if (press.current?.moved && e.cancelable) e.preventDefault();
    };
    el?.addEventListener('touchmove', noFling, { passive: false });
    return () => el?.removeEventListener('touchmove', noFling);
  }, []);
  const onUp = (e: ReactPointerEvent<HTMLButtonElement>, cancelled = false) => {
    const d = drag.current;
    const el = e.currentTarget;
    if (d && d.id !== e.pointerId) return;
    letGo();
    if (!d?.moved) return;
    const dx = e.clientX - d.sx;
    const dy = e.clientY - d.sy;
    // Where it is let go counts too: after a pause there, the pull before it was not a throw.
    d.trail.push({ t: e.timeStamp, x: e.clientX, y: e.clientY });
    const v = speed(d.trail);
    const fast = Math.hypot(v.x, v.y) > 800 && Math.hypot(dx, dy) > d.w * 0.2;
    const far = Math.hypot(dx, dy) > d.w * 0.45;
    if (!cancelled && !last && (fast || far)) {
      const to = fast ? v : { x: dx, y: dy };
      go(1, { dx: to.x, dy: to.y, pace: Math.hypot(v.x, v.y) });
      return;
    }
    lean(flipOf(at), 0, 0);
    gsap.to(el, { x: 0, y: 0, rotation: 0, scale: 1, duration: 0.45, ease: 'back.out(1.3)' });
  };

  const id = pack[at] ?? '';
  const card = cards.get(id);
  const tier = tierOf(card, arts[at] ?? undefined);
  const landed = hitWord(card, arts[at] ?? undefined);

  return (
    <>
      <div className="pk-stage" ref={stage} onKeyDown={onKey}>
        <canvas ref={under} className="pk-fx" aria-hidden="true" />
        <div className="pk-spot" ref={pile} data-live={live || undefined}>
          <span className="pk-back" aria-hidden="true">
            <img src={back} alt="" />
          </span>
          {pack.map((cid, i) => {
            const c = cards.get(cid);
            const top = i === at;
            // Only the card in hand and the one under it can be seen: the rest wear no foil layer.
            const foil = i >= at - 1 && i <= at + 1 ? finishOf(c, arts[i] ?? undefined) : null;
            return (
              <button
                key={i}
                ref={(el) => {
                  els.current[i] = el;
                }}
                type="button"
                className={`pk-slot${top ? ' pk-card' : ''}`}
                data-state={top ? 'top' : i < at ? 'gone' : 'under'}
                data-card={top ? cid : undefined}
                style={{ zIndex: 50 - i }}
                inert={!top || !live}
                disabled={!c}
                {...(top
                  ? {
                      onPointerDown: onDown,
                      onPointerMove: onMove,
                      onPointerUp: (e: ReactPointerEvent<HTMLButtonElement>) => onUp(e),
                      onPointerCancel: (e: ReactPointerEvent<HTMLButtonElement>) => onUp(e, true),
                      onLostPointerCapture: (e: ReactPointerEvent<HTMLButtonElement>) =>
                        onUp(e, true),
                      onPointerLeave: (e: ReactPointerEvent<HTMLButtonElement>) => {
                        if (motion && !drag.current && e.timeStamp > busy.current)
                          lean(flipOf(at), 0, 0);
                      },
                    }
                  : {})}
                onClick={(ev) => {
                  const p = press.current;
                  press.current = null;
                  // A click from the keyboard (Enter, Space) has no press and is always a tap.
                  const tap = ev.detail === 0 || (p && !p.moved && ev.timeStamp - p.t <= TAP_MS);
                  if (!tap) return;
                  if (charge.current) go(1);
                  else onInspect(cid, ev.currentTarget);
                }}
              >
                <span className="pk-flip">
                  <span className="pk-front">
                    {c ? (
                      <CardFace card={c} artwork={printing(c, arts[i])} />
                    ) : (
                      <span className="sealed-unknown" />
                    )}
                    {foil && <span className="pk-holo" data-foil={foil} aria-hidden="true" />}
                  </span>
                </span>
                <span className="sr-only">{`Read ${c?.name ?? cid}`}</span>
              </button>
            );
          })}
        </div>
        <canvas ref={over} className="pk-fx over" aria-hidden="true" />
        <span className="pk-word" ref={word} data-tier={tier ?? undefined} aria-hidden="true">
          {landed}
        </span>
      </div>
      {/* The arrow keys turn the cards from any of these buttons; every action is also a button. */}
      <div className="pk-side" onKeyDown={onKey}>
        <PackRow n={n} total={total} opened={opened} />
        {live ? (
          <>
            <p className="pk-count" data-testid="pack-count">
              Card {at + 1} of {pack.length}
            </p>
            <p className="pk-name" aria-live="polite" data-testid="pack-card">
              <b>{card?.name ?? id}</b>
              {card && (
                <span className={`pk-rarity${tier ? ' hit' : ''}`}>
                  {rarityWord(card.rarity)}
                  {landed && landed !== rarityWord(card.rarity) && ` · ${landed}`}
                  {finishOf(card, arts[at] ?? undefined) && ' · Foil'}
                </span>
              )}
            </p>
          </>
        ) : (
          <h3 className="pk-title">
            Pack {n} of {total}
          </h3>
        )}
        <p className="pk-controls">
          {live && (
            <button type="button" className="btn" disabled={at === 0} onClick={() => go(-1)}>
              <kbd aria-hidden="true">←</kbd> Previous card
            </button>
          )}
          <button
            ref={main}
            type="button"
            className="btn primary"
            aria-disabled={held || undefined}
            onClick={held ? undefined : !live ? onLive : last ? onNextPack : () => go(1)}
          >
            {!live ? (
              'Show the cards'
            ) : !last ? (
              <>
                Next card <kbd aria-hidden="true">→</kbd>
              </>
            ) : n < total ? (
              'Next pack'
            ) : (
              'Build your deck'
            )}
          </button>
        </p>
        <p className="pk-controls pk-leave">
          {live && (
            <button type="button" className="linkbtn" onClick={onShowPack}>
              See the whole pack
            </button>
          )}
          {n < total && (
            <button type="button" className="linkbtn" onClick={onSkip}>
              Skip to the full pool
            </button>
          )}
        </p>
      </div>
    </>
  );
}
