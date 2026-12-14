import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';

type Mode = 'menu' | 'playing' | 'paused' | 'over';
interface Pipe { x: number; top: number; passed: boolean }
interface Game {
  mode: Mode;
  y: number;
  velocity: number;
  pipes: Pipe[];
  score: number;
  best: number;
}

const WIDTH = 400;
const HEIGHT = 360;
const GROUND = 344;
const BIRD_X = 80;
const BIRD_SIZE = 18;
const PIPE_WIDTH = 48;
const GAP = 125;

function newGame(best = 0): Game {
  return { mode: 'playing', y: 160, velocity: -3, pipes: [], score: 0, best };
}

function advance(game: Game): Game {
  if (game.mode !== 'playing') return game;
  const velocity = game.velocity + 0.23;
  const y = game.y + velocity;
  const speed = Math.min(3.2, 2 + game.score * 0.025);
  const pipes = game.pipes.map((pipe) => ({ ...pipe, x: pipe.x - speed }))
    .filter((pipe) => pipe.x > -PIPE_WIDTH);

  if (!pipes.length || pipes[pipes.length - 1].x < WIDTH - 195) {
    pipes.push({ x: WIDTH, top: 45 + Math.random() * 125, passed: false });
  }

  const hitPipe = pipes.some((pipe) => BIRD_X + BIRD_SIZE > pipe.x && BIRD_X < pipe.x + PIPE_WIDTH
    && (y < pipe.top || y + BIRD_SIZE > pipe.top + GAP));
  if (y < 0 || y + BIRD_SIZE >= GROUND || hitPipe) {
    return { ...game, y: Math.max(0, Math.min(y, GROUND - BIRD_SIZE)), pipes, mode: 'over', best: Math.max(game.score, game.best) };
  }

  let score = game.score;
  for (const pipe of pipes) {
    if (!pipe.passed && pipe.x + PIPE_WIDTH < BIRD_X) {
      pipe.passed = true;
      score += 1;
    }
  }
  return { ...game, y, velocity, pipes, score };
}

export default function FlappyBird({ isActive }: { isActive: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [game, setGame] = useState<Game>(() => ({ ...newGame(), mode: 'menu' }));

  const pause = () => setGame((current) => current.mode === 'playing' ? { ...current, mode: 'paused' } : current);
  const interact = () => {
    if (!isActive) return;
    setGame((current) => {
      if (current.mode === 'menu' || current.mode === 'over') return newGame(current.best);
      return { ...current, mode: 'playing', velocity: -4.5 };
    });
  };

  useEffect(() => {
    if (!isActive || game.mode !== 'playing') return;
    const timer = window.setInterval(() => setGame(advance), 1000 / 60);
    return () => window.clearInterval(timer);
  }, [isActive, game.mode]);

  useEffect(() => {
    const onVisibilityChange = () => { if (document.hidden) pause(); };
    window.addEventListener('blur', pause);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      window.removeEventListener('blur', pause);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, []);

  useEffect(() => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#f6f4ec';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.strokeStyle = '#e6e5da';
    ctx.lineWidth = 1;
    for (let x = 20; x < WIDTH; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, GROUND);
      ctx.stroke();
    }
    ctx.fillStyle = '#3e5947';
    game.pipes.forEach((pipe) => {
      ctx.fillRect(pipe.x, 0, PIPE_WIDTH, pipe.top);
      ctx.fillRect(pipe.x, pipe.top + GAP, PIPE_WIDTH, GROUND - pipe.top - GAP);
      ctx.fillRect(pipe.x - 3, pipe.top - 10, PIPE_WIDTH + 6, 10);
      ctx.fillRect(pipe.x - 3, pipe.top + GAP, PIPE_WIDTH + 6, 10);
    });
    ctx.fillStyle = '#dddccc';
    ctx.fillRect(0, GROUND, WIDTH, HEIGHT - GROUND);
    ctx.fillStyle = '#b9472d';
    ctx.fillRect(BIRD_X, game.y, BIRD_SIZE, BIRD_SIZE);
    ctx.fillStyle = '#f6f4ec';
    ctx.fillRect(BIRD_X + 12, game.y + 3, 4, 4);
    ctx.fillStyle = '#252a25';
    ctx.fillRect(BIRD_X + 14, game.y + 4, 2, 2);
    ctx.fillRect(BIRD_X + 17, game.y + 9, 5, 3);
  }, [game]);

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if ([' ', 'Enter', 'ArrowUp'].includes(event.key)) {
      event.preventDefault();
      if (!event.repeat) interact();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      pause();
    }
  };

  const title = game.mode === 'menu' ? 'A little lift.' : game.mode === 'paused' ? 'Taking a breath.' : 'One more flight?';

  return (
    <div className="arcade-game" onBlur={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) pause();
    }}>
      <div className="arcade-score">
        <strong>Flappy Bird</strong>
        <span aria-live="polite">Score {game.score} · Best {game.best}</span>
      </div>
      <button
        type="button"
        className="arcade-board"
        onClick={(event) => {
          event.currentTarget.focus({ preventScroll: true });
          interact();
        }}
        onKeyDown={handleKeyDown}
        aria-label={game.mode === 'playing' ? 'Flap. Press Space, Enter, or Up to fly; Escape to pause.' : `${title} Press Space, Enter, or tap to ${game.mode === 'paused' ? 'resume' : 'play'}.`}
        aria-describedby="flappy-instructions"
      >
        <canvas ref={canvasRef} width={WIDTH} height={HEIGHT} aria-hidden="true" />
        {game.mode !== 'playing' && (
          <span className="arcade-overlay">
            <strong>{title}</strong>
            <span>{game.mode === 'over' ? `${game.score} ${game.score === 1 ? 'pipe' : 'pipes'} cleared.` : 'Keep the bird between the pipes.'}</span>
            <span className="arcade-play-label">{game.mode === 'paused' ? 'Tap or press Space to resume ↗' : 'Tap or press Space to fly ↗'}</span>
          </span>
        )}
      </button>
      <p className="arcade-screen-reader" role="status">
        {game.mode === 'over' ? `Game over. ${game.score} pipes cleared.` : game.mode === 'paused' ? 'Game paused.' : ''}
      </p>
      <p id="flappy-instructions" className="arcade-instructions">Space, ↑, or tap to flap. Escape to pause.</p>
      {(game.mode === 'playing' || game.mode === 'paused') && (
        <div className="arcade-controls">
          <button type="button" className="arcade-button" onClick={game.mode === 'playing' ? pause : interact}>
            {game.mode === 'playing' ? 'Pause' : 'Resume'}
          </button>
        </div>
      )}
    </div>
  );
}
