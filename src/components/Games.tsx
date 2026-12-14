import { lazy, Suspense, useState } from 'react';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import './Games.css';

const FlappyBird = lazy(() => import('./games/FlappyBird'));
const SnakeGame = lazy(() => import('./games/SnakeGame'));
const SignalHunt = lazy(() => import('./games/SignalHunt'));

const games = [
  { id: 'flappy', label: 'Flappy Bird', component: FlappyBird },
  { id: 'snake', label: 'Snake', component: SnakeGame },
  { id: 'signal', label: 'Signal hunt', component: SignalHunt },
] as const;

export default function Games() {
  const [expanded, setExpanded] = useState(false);
  const [activeGame, setActiveGame] = useState<(typeof games)[number]['id']>('flappy');
  const ActiveGame = games.find((game) => game.id === activeGame)!.component;

  return (
    <section id="games" className="arcade" aria-labelledby="arcade-heading">
      <div className="site-container">
        <div className="arcade-intro">
          <div>
            <h2 id="arcade-heading">A quick break.</h2>
            <p>Snake, Flappy Bird, and a game about catching dots.</p>
          </div>
          <button
            type="button"
            className="arcade-toggle"
            aria-expanded={expanded}
            aria-controls="arcade-console"
            onClick={() => setExpanded((current) => !current)}
          >
            {expanded ? 'Close games' : 'Play a game'}
            {expanded ? <ArrowUpRight size={17} aria-hidden="true" /> : <ArrowDownRight size={17} aria-hidden="true" />}
          </button>
        </div>
        <div id="arcade-console" hidden={!expanded} className="arcade-console">
          {expanded && (
            <>
              <div className="arcade-picker" aria-label="Choose a game">
                {games.map((game, index) => (
                  <button
                    key={game.id}
                    type="button"
                    aria-pressed={activeGame === game.id}
                    onClick={() => setActiveGame(game.id)}
                  >
                    <span aria-hidden="true">0{index + 1}</span> {game.label}
                  </button>
                ))}
              </div>
              <div className="arcade-stage">
                <Suspense fallback={<p className="arcade-loading" role="status">Setting up the game…</p>}>
                  <ActiveGame key={activeGame} isActive />
                </Suspense>
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
