import { useEffect, useRef, useState } from 'react';

const positions = [
  { left: 15, top: 22 }, { left: 38, top: 16 }, { left: 67, top: 24 },
  { left: 84, top: 42 }, { left: 58, top: 48 }, { left: 28, top: 53 },
  { left: 13, top: 74 }, { left: 45, top: 78 }, { left: 76, top: 72 },
];

type Status = 'idle' | 'playing' | 'won' | 'lost';
interface Game { status: Status; score: number; timeLeft: number; target: number }
const moveTarget = (current: number) => (current + 1 + Math.floor(Math.random() * (positions.length - 1))) % positions.length;

export default function SignalHunt({ isActive }: { isActive: boolean }) {
  const [game, setGame] = useState<Game>({ status: 'idle', score: 0, timeLeft: 15, target: 0 });
  const targetRef = useRef<HTMLButtonElement>(null);
  const replayRef = useRef<HTMLButtonElement>(null);
  const previousStatus = useRef(game.status);
  const targetFocused = useRef(false);

  useEffect(() => {
    if (game.status === 'playing') targetRef.current?.focus({ preventScroll: true });
    else if (previousStatus.current === 'playing' && targetFocused.current) replayRef.current?.focus({ preventScroll: true });
    previousStatus.current = game.status;
  }, [game.status]);

  useEffect(() => {
    if (!isActive || game.status !== 'playing') return;
    const timer = window.setInterval(() => {
      setGame((current) => current.status !== 'playing' ? current : {
        ...current,
        timeLeft: Math.max(0, current.timeLeft - 1),
        status: current.timeLeft <= 1 ? 'lost' : 'playing',
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isActive, game.status]);

  const start = () => setGame((current) => ({ status: 'playing', score: 0, timeLeft: 15, target: moveTarget(current.target) }));
  const hit = () => {
    if (!isActive) return;
    setGame((current) => current.status !== 'playing' ? current : {
      ...current,
      score: current.score + 1,
      status: current.score === 7 ? 'won' : 'playing',
      target: moveTarget(current.target),
    });
  };
  const target = positions[game.target];

  return (
    <div className="arcade-game">
      <div className="arcade-score">
        <strong>Signal hunt</strong>
        <span><span aria-live="polite">Found {game.score}/8</span> · {game.timeLeft}s</span>
      </div>
      <div className="arcade-signal-field">
        {game.status === 'playing' ? (
          <button
            ref={targetRef}
            type="button"
            className="arcade-signal-target"
            style={{ left: `${target.left}%`, top: `${target.top}%` }}
            onClick={hit}
            onFocus={() => { targetFocused.current = true; }}
            onBlur={() => { targetFocused.current = false; }}
            aria-label={`Catch signal ${game.score + 1} of 8`}
          >
            <span aria-hidden="true" />
          </button>
        ) : (
          <div className="arcade-signal-menu">
            <h3>{game.status === 'won' ? 'Loud and clear.' : game.status === 'lost' ? 'Just missed it.' : 'Find the frequency.'}</h3>
            <p>{game.status === 'won' ? 'Eight signals. A good connection.' : 'Catch eight signals in fifteen seconds.'}</p>
            <button ref={replayRef} type="button" className="arcade-button" onClick={start}>
              {game.status === 'idle' ? 'Begin' : 'Try again'}
            </button>
          </div>
        )}
      </div>
      <p className="arcade-screen-reader" role="status">
        {game.status === 'won' ? 'All eight signals found. You win!' : game.status === 'lost' ? 'Time is up. Try again.' : ''}
      </p>
      <p className="arcade-instructions">Click or tap each dot. Keyboard: Space or Enter to catch it.</p>
    </div>
  );
}
