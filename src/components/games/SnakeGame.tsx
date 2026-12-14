import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent, MouseEvent } from 'react';

type Direction = 'up' | 'right' | 'down' | 'left';
type Mode = 'menu' | 'playing' | 'paused' | 'over' | 'won';
interface Position { x: number; y: number }
interface Game {
  mode: Mode;
  snake: Position[];
  food: Position | null;
  direction: Direction;
  nextDirection: Direction | null;
  score: number;
  best: number;
}

const CELLS = 20;
const CELL_SIZE = 20;
const opposite: Record<Direction, Direction> = { up: 'down', down: 'up', left: 'right', right: 'left' };
const directions: Record<Direction, Position> = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };
const arrowKeys: Record<string, Direction> = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };
const samePosition = (a: Position, b: Position) => a.x === b.x && a.y === b.y;

function newGame(best = 0): Game {
  return {
    mode: 'playing', snake: [{ x: 7, y: 10 }, { x: 6, y: 10 }, { x: 5, y: 10 }],
    food: { x: 14, y: 10 }, direction: 'right', nextDirection: null, score: 0, best,
  };
}

function generateFood(snake: Position[]): Position | null {
  const empty: Position[] = [];
  for (let y = 0; y < CELLS; y += 1) {
    for (let x = 0; x < CELLS; x += 1) {
      if (!snake.some((segment) => segment.x === x && segment.y === y)) empty.push({ x, y });
    }
  }
  return empty.length ? empty[Math.floor(Math.random() * empty.length)] : null;
}

function advance(game: Game): Game {
  if (game.mode !== 'playing') return game;
  const direction = game.nextDirection ?? game.direction;
  const step = directions[direction];
  const head = { x: game.snake[0].x + step.x, y: game.snake[0].y + step.y };
  const eating = game.food !== null && samePosition(head, game.food);
  // The tail leaves its cell on this tick unless the snake is growing.
  const body = eating ? game.snake : game.snake.slice(0, -1);
  if (head.x < 0 || head.y < 0 || head.x >= CELLS || head.y >= CELLS || body.some((segment) => samePosition(segment, head))) {
    return { ...game, mode: 'over', best: Math.max(game.best, game.score) };
  }
  const snake = [head, ...body];
  const score = game.score + (eating ? 1 : 0);
  const food = eating ? generateFood(snake) : game.food;
  return { ...game, snake, food, direction, nextDirection: null, score, mode: food ? 'playing' : 'won', best: Math.max(game.best, score) };
}

export default function SnakeGame({ isActive }: { isActive: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [game, setGame] = useState<Game>(() => ({ ...newGame(), mode: 'menu' }));
  const pause = () => setGame((current) => current.mode === 'playing' ? { ...current, mode: 'paused' } : current);
  const startOrResume = () => {
    if (!isActive) return;
    setGame((current) => current.mode === 'paused' ? { ...current, mode: 'playing' } : newGame(current.best));
  };
  const turn = (direction: Direction) => {
    if (!isActive) return;
    setGame((current) => {
      if (current.mode !== 'playing' || current.nextDirection || direction === opposite[current.direction] || direction === current.direction) return current;
      return { ...current, nextDirection: direction };
    });
  };

  useEffect(() => {
    if (!isActive || game.mode !== 'playing') return;
    const timer = window.setInterval(() => setGame(advance), 150);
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
    ctx.fillRect(0, 0, 400, 400);
    ctx.fillStyle = '#dedfd2';
    for (let y = 0; y < CELLS; y += 1) {
      for (let x = 0; x < CELLS; x += 1) ctx.fillRect(x * CELL_SIZE + 9, y * CELL_SIZE + 9, 1, 1);
    }
    game.snake.forEach((segment, index) => {
      ctx.fillStyle = index === 0 ? '#252a25' : '#3e5947';
      ctx.fillRect(segment.x * CELL_SIZE + 1, segment.y * CELL_SIZE + 1, CELL_SIZE - 2, CELL_SIZE - 2);
    });
    if (game.food) {
      ctx.fillStyle = '#b9472d';
      ctx.beginPath();
      ctx.arc(game.food.x * CELL_SIZE + 10, game.food.y * CELL_SIZE + 10, 7, 0, Math.PI * 2);
      ctx.fill();
    }
  }, [game]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const direction = arrowKeys[event.key];
    if (direction) {
      event.preventDefault();
      turn(direction);
    } else if (event.key === 'Escape') {
      event.preventDefault();
      pause();
    }
  };

  const handleBoardClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.currentTarget.focus({ preventScroll: true });
    if (game.mode !== 'playing') {
      startOrResume();
      return;
    }
    if (event.detail === 0) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - bounds.left - bounds.width / 2;
    const y = event.clientY - bounds.top - bounds.height / 2;
    turn(Math.abs(x) > Math.abs(y) ? x > 0 ? 'right' : 'left' : y > 0 ? 'down' : 'up');
  };

  const title = game.mode === 'menu' ? 'The old favorite.' : game.mode === 'paused' ? 'Hold that thought.' : game.mode === 'won' ? 'Every square. Nice.' : 'A turn too far.';

  return (
    <div className="arcade-game" onKeyDown={handleKeyDown} onBlur={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) pause();
    }}>
      <div className="arcade-score">
        <strong>Snake</strong>
        <span aria-live="polite">Score {game.score} · Best {game.best}</span>
      </div>
      <button
        type="button"
        className="arcade-board"
        onClick={handleBoardClick}
        aria-label={game.mode === 'playing' ? 'Snake game. Use arrow keys or tap an edge to turn. Escape to pause.' : `${title} Press Enter, Space, or tap to ${game.mode === 'paused' ? 'resume' : 'play'}.`}
        aria-describedby="snake-instructions"
      >
        <canvas ref={canvasRef} width={400} height={400} aria-hidden="true" />
        {game.mode !== 'playing' && (
          <span className="arcade-overlay">
            <strong>{title}</strong>
            <span>{game.mode === 'over' || game.mode === 'won' ? `${game.score} bites collected.` : 'Find a snack. Mind the walls.'}</span>
            <span className="arcade-play-label">{game.mode === 'paused' ? 'Tap or press Space to resume ↗' : 'Tap or press Space to play ↗'}</span>
          </span>
        )}
      </button>
      <p className="arcade-screen-reader" role="status">
        {game.mode === 'over' ? `Game over. ${game.score} bites collected.` : game.mode === 'paused' ? 'Game paused.' : game.mode === 'won' ? 'You filled the board. You win!' : ''}
      </p>
      <div className="arcade-controls" aria-label="Snake direction controls">
        {(['left', 'up', 'down', 'right'] as const).map((direction, index) => (
          <button key={direction} type="button" className="arcade-direction" aria-label={`Turn ${direction}`} disabled={game.mode !== 'playing'} onClick={() => turn(direction)}>
            {['←', '↑', '↓', '→'][index]}
          </button>
        ))}
        {(game.mode === 'playing' || game.mode === 'paused') && (
          <button type="button" className="arcade-button" onClick={game.mode === 'playing' ? pause : startOrResume}>
            {game.mode === 'playing' ? 'Pause' : 'Resume'}
          </button>
        )}
      </div>
      <p id="snake-instructions" className="arcade-instructions">Arrow keys, buttons, or tap an edge to turn. Escape to pause.</p>
    </div>
  );
}
