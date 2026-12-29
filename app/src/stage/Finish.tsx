/**
 * The end of something, on the stage: what was finished on the left, what comes next on the right, and
 * one press between them. A lesson, a stage of the course, the tutorial and a drill all end here.
 */
import { useEffect, useState, type MouseEvent, type ReactNode } from 'react';
import { fxOn } from '../art/effects.ts';
import type { Pic } from '../learn/course.ts';
import { Link } from '../router.tsx';
import { Name, Side, Spot, Stage, type Cards } from './Stage.tsx';

export interface Way {
  /** The word on the plate, and what a screen reader is told. */
  plate: string;
  label: string;
  to: string;
  onClick?: (e: MouseEvent) => void;
}

export function Finish({
  path,
  title,
  cards,
  spot,
  name,
  line,
  next,
  way,
  go = false,
  left,
  right,
  children,
}: {
  path: string;
  title: string;
  cards: Cards;
  /** The finished card, a fan of them, or a drill's result. */
  spot: ReactNode;
  name: string;
  line: ReactNode;
  next: { pic: Pic; who: string; name: string };
  way: Way;
  go?: boolean;
  left: ReactNode;
  right: ReactNode;
  children?: ReactNode;
}) {
  // One press from here to the next: the plate has the focus, and is told what was finished.
  useEffect(() => {
    document.querySelector<HTMLElement>('.tr .fo-plate')?.focus({ preventScroll: true });
  }, []);
  return (
    <Stage path={path} title={title} go={go}>
      <Side seat="mine" label="Finished" spot={spot}>
        <Name>{name}</Name>
        <p className="fo-build">{line}</p>
      </Side>
      <Side seat="theirs" label={next.who} spot={<Spot pic={next.pic} cards={cards} />}>
        <p className="fo-who">{next.who}</p>
        <Name>{next.name}</Name>
      </Side>
      <Plate {...way} go={go} told />
      <div className="fo-foot">
        {left}
        {right}
      </div>
      {children}
    </Stage>
  );
}

/** The one yellow thing on a stage. Pressed on the way to the mat, it slams once and says "Go". */
export function Plate({
  plate,
  label,
  to,
  onClick,
  go,
  told = false,
}: Way & { go: boolean; told?: boolean }) {
  return (
    <div className="fo-play">
      {go ? (
        <span className="fo-plate vs" aria-hidden="true">
          Go
        </span>
      ) : (
        <Link
          className="fo-plate"
          data-testid="play"
          to={to}
          onClick={onClick}
          aria-label={label}
          aria-describedby={told ? 'page-title' : undefined}
        >
          {plate}
        </Link>
      )}
    </div>
  );
}

/** Across a finished card. */
export const Stamp = () => <span className="tr-stamp">Done</span>;

/** "7 of 27 done": just now one more, it counts up to it. */
export function Count({ n, of, fresh }: { n: number; of: number; fresh: boolean }) {
  const [up, setUp] = useState(() => !fresh || !fxOn());
  useEffect(() => {
    if (up) return;
    const t = setTimeout(() => setUp(true), 900);
    return () => clearTimeout(t);
  }, [up]);
  return (
    <>
      <span aria-hidden="true">
        <b className="tr-count" data-up={(fresh && up) || undefined}>
          {up ? n : n - 1}
        </b>{' '}
        of {of} done
      </span>
      <span className="sr-only">
        {n} of {of} lessons done
      </span>
    </>
  );
}
