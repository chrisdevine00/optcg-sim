/** The face-off as the home page: Play makes the game here, then `/play` takes it over. */
import { useEffect, useRef, useState } from 'react';
import { navigate } from '../../router.tsx';
import { whenStoreReady } from '../../store/ready.ts';
import { putReady, vsOver } from '../handoff.ts';
import { loadPlay } from '../load.ts';
import { queryOfChoice, type SetupChoice } from '../setup/choice.ts';
import { FaceOff } from './FaceOff.tsx';

export default function HomeFaceOff({ newPlayer }: { newPlayer: boolean }) {
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const here = useRef(true);
  useEffect(() => {
    here.current = true;
    document.title = 'OPTCG Sim';
    return () => {
      here.current = false;
    };
  }, []);

  const start = async (choice: SetupChoice) => {
    const pressed = performance.now();
    setStarting(true);
    setError(null);
    try {
      const [play] = await Promise.all([loadPlay(), whenStoreReady()]);
      const ctl = await play.startGame(choice);
      await vsOver(pressed);
      // Left by the menu or by Back while it loaded: the game is not wanted any more.
      if (!here.current) return ctl.dispose();
      putReady({ choice, ctl });
      navigate(`/play${queryOfChoice(choice)}`);
    } catch (e) {
      if (!here.current) return;
      setError(e instanceof Error ? e.message : String(e));
      setStarting(false);
    }
  };

  return (
    <FaceOff
      onStart={(c) => void start(c)}
      starting={starting}
      error={error}
      newPlayer={newPlayer}
    />
  );
}
