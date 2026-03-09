'use client';

import { useEffect, useRef, useState } from 'react';

interface GameObject {
  x: number;
  y: number;
  width: number;
  height: number;
  speed: number;
}

interface Plane extends GameObject {
  health: number;
}

interface Bullet extends GameObject {
  direction: 'up' | 'down';
}

interface Enemy extends Plane {
  lastShot: number;
}

export default function DogfightGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const gameStateRef = useRef({
    player: { x: 400, y: 500, width: 40, height: 40, speed: 5, health: 100 },
    enemies: [] as Enemy[],
    bullets: [] as Bullet[],
    keys: {} as Record<string, boolean>,
    enemySpawnTimer: 0,
    score: 0,
  });

  // Function to draw a cartoon dog pilot
  const drawDog = (ctx: CanvasRenderingContext2D, x: number, y: number, isEnemy: boolean) => {
    ctx.save();
    ctx.translate(x, y);

    // Dog face (tan/brown color)
    ctx.fillStyle = isEnemy ? '#8B4513' : '#D2691E';
    ctx.beginPath();
    ctx.arc(0, 0, 8, 0, Math.PI * 2);
    ctx.fill();

    // Ears
    ctx.fillStyle = isEnemy ? '#654321' : '#A0522D';
    // Left ear
    ctx.beginPath();
    ctx.ellipse(-6, -6, 4, 6, -0.5, 0, Math.PI * 2);
    ctx.fill();
    // Right ear
    ctx.beginPath();
    ctx.ellipse(6, -6, 4, 6, 0.5, 0, Math.PI * 2);
    ctx.fill();

    // Eyes
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.arc(-3, -1, 1.5, 0, Math.PI * 2);
    ctx.arc(3, -1, 1.5, 0, Math.PI * 2);
    ctx.fill();

    // Nose
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.arc(0, 2, 2, 0, Math.PI * 2);
    ctx.fill();

    // Goggles (pilot goggles)
    ctx.strokeStyle = '#4A4A4A';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(-3, -1, 3, 0, Math.PI * 2);
    ctx.arc(3, -1, 3, 0, Math.PI * 2);
    ctx.stroke();
    // Goggle strap
    ctx.beginPath();
    ctx.arc(0, -1, 8, 0, Math.PI);
    ctx.stroke();

    // Mouth/tongue (happy flying dog)
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 3, 3, 0, Math.PI);
    ctx.stroke();

    ctx.restore();
  };

  useEffect(() => {
    if (!gameStarted) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;

    // Handle keyboard input
    const handleKeyDown = (e: KeyboardEvent) => {
      gameStateRef.current.keys[e.key.toLowerCase()] = true;
      if (e.key === ' ') {
        e.preventDefault();
        shootBullet();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      gameStateRef.current.keys[e.key.toLowerCase()] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    const shootBullet = () => {
      const { player, bullets } = gameStateRef.current;
      bullets.push({
        x: player.x + player.width / 2 - 2,
        y: player.y,
        width: 4,
        height: 12,
        speed: 8,
        direction: 'up',
      });
    };

    const spawnEnemy = () => {
      const { enemies } = gameStateRef.current;
      enemies.push({
        x: Math.random() * (canvas.width - 40),
        y: -50,
        width: 40,
        height: 40,
        speed: 2 + Math.random() * 2,
        health: 50,
        lastShot: Date.now(),
      });
    };

    const checkCollision = (a: GameObject, b: GameObject) => {
      return (
        a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y
      );
    };

    const gameLoop = () => {
      const state = gameStateRef.current;
      
      // Clear canvas
      ctx.fillStyle = '#87CEEB';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw clouds
      ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
      for (let i = 0; i < 5; i++) {
        const cloudX = (Date.now() / 50 + i * 200) % (canvas.width + 100);
        ctx.beginPath();
        ctx.arc(cloudX, 100 + i * 100, 30, 0, Math.PI * 2);
        ctx.arc(cloudX + 25, 100 + i * 100, 40, 0, Math.PI * 2);
        ctx.arc(cloudX + 50, 100 + i * 100, 30, 0, Math.PI * 2);
        ctx.fill();
      }

      // Update player position
      const { player, keys } = state;
      if (keys['arrowleft'] || keys['a']) player.x -= player.speed;
      if (keys['arrowright'] || keys['d']) player.x += player.speed;
      if (keys['arrowup'] || keys['w']) player.y -= player.speed;
      if (keys['arrowdown'] || keys['s']) player.y += player.speed;

      // Keep player in bounds
      player.x = Math.max(0, Math.min(canvas.width - player.width, player.x));
      player.y = Math.max(0, Math.min(canvas.height - player.height, player.y));

      // Draw player (friendly plane - blue)
      ctx.fillStyle = '#4169E1';
      ctx.save();
      ctx.translate(player.x + player.width / 2, player.y + player.height / 2);
      ctx.beginPath();
      ctx.moveTo(0, -15);
      ctx.lineTo(-15, 15);
      ctx.lineTo(0, 10);
      ctx.lineTo(15, 15);
      ctx.closePath();
      ctx.fill();
      // Wings
      ctx.fillRect(-20, 0, 40, 5);
      
      // Draw friendly dog pilot in cockpit
      drawDog(ctx, 0, 0, false);
      
      ctx.restore();

      // Spawn enemies
      state.enemySpawnTimer++;
      if (state.enemySpawnTimer > 60) {
        spawnEnemy();
        state.enemySpawnTimer = 0;
      }

      // Update and draw enemies
      state.enemies = state.enemies.filter((enemy) => {
        enemy.y += enemy.speed;

        // Enemy shoots occasionally
        if (Date.now() - enemy.lastShot > 1500 && Math.random() > 0.98) {
          state.bullets.push({
            x: enemy.x + enemy.width / 2 - 2,
            y: enemy.y + enemy.height,
            width: 4,
            height: 12,
            speed: 6,
            direction: 'down',
          });
          enemy.lastShot = Date.now();
        }

        // Draw enemy (red plane)
        ctx.fillStyle = '#DC143C';
        ctx.save();
        ctx.translate(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2);
        ctx.rotate(Math.PI);
        ctx.beginPath();
        ctx.moveTo(0, -15);
        ctx.lineTo(-15, 15);
        ctx.lineTo(0, 10);
        ctx.lineTo(15, 15);
        ctx.closePath();
        ctx.fill();
        // Wings
        ctx.fillRect(-20, 0, 40, 5);
        
        // Draw enemy dog pilot in cockpit
        drawDog(ctx, 0, 0, true);
        
        ctx.restore();

        // Remove if off screen
        return enemy.y < canvas.height + 50 && enemy.health > 0;
      });

      // Update and draw bullets
      state.bullets = state.bullets.filter((bullet) => {
        if (bullet.direction === 'up') {
          bullet.y -= bullet.speed;
        } else {
          bullet.y += bullet.speed;
        }

        // Check bullet-enemy collision (player bullets)
        if (bullet.direction === 'up') {
          ctx.fillStyle = '#FFD700';
          state.enemies.forEach((enemy) => {
            if (checkCollision(bullet, enemy)) {
              enemy.health -= 25;
              bullet.y = -100; // Mark for removal
              if (enemy.health <= 0) {
                state.score += 10;
                setScore(state.score);
              }
            }
          });
        } else {
          // Enemy bullets
          ctx.fillStyle = '#FF4500';
          if (checkCollision(bullet, player)) {
            player.health -= 10;
            bullet.y = -100; // Mark for removal
            if (player.health <= 0) {
              setGameOver(true);
            }
          }
        }

        // Draw bullet
        ctx.fillRect(bullet.x, bullet.y, bullet.width, bullet.height);

        // Remove if off screen
        return bullet.y > -20 && bullet.y < canvas.height + 20;
      });

      // Draw health bar
      ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
      ctx.fillRect(10, 10, 204, 24);
      ctx.fillStyle = player.health > 30 ? '#00FF00' : '#FF0000';
      ctx.fillRect(12, 12, player.health * 2, 20);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '14px Arial';
      ctx.fillText(`Health: ${player.health}`, 15, 27);

      if (!gameOver) {
        animationFrameId = requestAnimationFrame(gameLoop);
      }
    };

    gameLoop();

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      cancelAnimationFrame(animationFrameId);
    };
  }, [gameStarted, gameOver]);

  const startGame = () => {
    setGameStarted(true);
    setGameOver(false);
    setScore(0);
    gameStateRef.current = {
      player: { x: 400, y: 500, width: 40, height: 40, speed: 5, health: 100 },
      enemies: [],
      bullets: [],
      keys: {},
      enemySpawnTimer: 0,
      score: 0,
    };
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-b from-slate-900 to-slate-700 p-8">
      <h1 className="mb-4 text-5xl font-bold text-white">🐕 Aerial Dogfight 🐕</h1>
      
      {!gameStarted && !gameOver && (
        <div className="mb-4 text-center">
          <div className="mb-6 rounded-lg bg-slate-800 p-6 text-white">
            <h2 className="mb-4 text-2xl font-semibold">How to Play</h2>
            <p className="mb-2">🎮 Move: Arrow Keys or WASD</p>
            <p className="mb-2">🔫 Shoot: Spacebar</p>
            <p className="mb-2">🎯 Destroy enemy planes (piloted by enemy dogs!)</p>
            <p>❤️ Avoid enemy bullets!</p>
          </div>
          <button
            onClick={startGame}
            className="rounded-lg bg-blue-600 px-8 py-4 text-xl font-semibold text-white transition-colors hover:bg-blue-700"
          >
            Start Game
          </button>
        </div>
      )}

      {gameStarted && (
        <>
          <div className="mb-4 text-3xl font-bold text-white">
            Score: {score}
          </div>
          <canvas
            ref={canvasRef}
            width={800}
            height={600}
            className="rounded-lg border-4 border-slate-600 shadow-2xl"
          />
          <div className="mt-4 text-sm text-slate-300">
            Press SPACE to shoot | Arrow Keys or WASD to move
          </div>
        </>
      )}

      {gameOver && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/70">
          <div className="rounded-lg bg-slate-800 p-12 text-center">
            <h2 className="mb-4 text-4xl font-bold text-red-500">Game Over!</h2>
            <p className="mb-6 text-2xl text-white">Final Score: {score}</p>
            <button
              onClick={startGame}
              className="rounded-lg bg-blue-600 px-8 py-4 text-xl font-semibold text-white transition-colors hover:bg-blue-700"
            >
              Play Again
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
