/**
 * A part of the game that loads on demand. When it does not load (the connection dropped, or the app
 * was updated), or breaks, only that part is lost: without a boundary of its own the page's takes
 * over, and the running game with it.
 */
import { Component, lazy, Suspense, type ComponentType, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
  /** Shown in its place; `again` tries once more. */
  failed: (again: () => void) => ReactNode;
  onFail?: () => void;
}

export class PieceBoundary extends Component<Props, { failed: boolean }> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override componentDidCatch(error: unknown): void {
    console.error('[optcg] a part of the game failed:', error);
    this.props.onFail?.();
  }

  override render(): ReactNode {
    return this.state.failed
      ? this.props.failed(() => this.setState({ failed: false }))
      : this.props.children;
  }
}

export function lazyPiece<P extends object>(load: () => Promise<{ default: ComponentType<P> }>) {
  // React.lazy keeps a failure for good, so the next try needs a new one.
  let View = lazy(load);
  return function Piece({ props, failed }: { props: P; failed: Props['failed'] }) {
    return (
      <PieceBoundary failed={failed} onFail={() => (View = lazy(load))}>
        <Slot props={props} />
      </PieceBoundary>
    );
  };
  function Slot({ props }: { props: P }) {
    const Now = View as unknown as ComponentType<P>;
    return (
      <Suspense fallback={null}>
        <Now {...props} />
      </Suspense>
    );
  }
}
