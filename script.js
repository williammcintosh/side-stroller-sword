const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const attackButton = document.getElementById('attackButton');
const restartButton = document.getElementById('restartButton');
const scoreEl = document.getElementById('score');
const healthEl = document.getElementById('health');
const statusEl = document.getElementById('status');

const groundY = 400;
const player = {
  x: 140,
  y: groundY - 108,
  width: 68,
  height: 108,
  color: '#e8f2ff',
  swordLength: 72,
  swordTimer: 0,
  cooldown: 0,
};

let enemies = [];
let particles = [];
let score = 0;
let health = 3;
let gameOver = false;
let spawnTimer = 0;
let spawnRate = 90;
let tick = 0;

function restartGame() {
  enemies = [];
  particles = [];
  score = 0;
  health = 3;
  gameOver = false;
  spawnTimer = 40;
  spawnRate = 90;
  tick = 0;
  player.swordTimer = 0;
  player.cooldown = 0;
  updateHud('Ready');
}

function updateHud(message) {
  scoreEl.textContent = score;
  healthEl.textContent = health;
  statusEl.textContent = message;
}

function attack() {
  if (gameOver || player.cooldown > 0) return;
  player.swordTimer = 12;
  player.cooldown = 18;
  updateHud('Slash');
}

function spawnEnemy() {
  const size = 52 + Math.random() * 22;
  const speed = 2.7 + Math.random() * 1.6 + score * 0.025;
  enemies.push({
    x: canvas.width + size,
    y: groundY - size,
    width: size,
    height: size,
    speed,
    alive: true,
  });
}

function addBurst(x, y, color) {
  for (let i = 0; i < 10; i += 1) {
    particles.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 5,
      vy: -Math.random() * 4 - 1,
      life: 24 + Math.random() * 16,
      color,
    });
  }
}

function update() {
  tick += 1;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (player.swordTimer > 0) player.swordTimer -= 1;
  if (player.cooldown > 0) player.cooldown -= 1;

  if (!gameOver) {
    spawnTimer -= 1;
    if (spawnTimer <= 0) {
      spawnEnemy();
      spawnRate = Math.max(42, spawnRate - 0.3);
      spawnTimer = spawnRate;
    }
  }

  drawBackground();
  drawPlayer();

  const swordActive = player.swordTimer > 0;
  const swordHitbox = {
    x: player.x + player.width - 4,
    y: player.y + 18,
    width: player.swordLength,
    height: 28,
  };

  enemies.forEach((enemy) => {
    enemy.x -= enemy.speed;

    if (swordActive && intersects(swordHitbox, enemy)) {
      enemy.alive = false;
      score += 1;
      addBurst(enemy.x + enemy.width * 0.5, enemy.y + enemy.height * 0.35, '#70f0c1');
      updateHud('Hit');
    } else if (enemy.x < player.x + 10 && enemy.alive) {
      enemy.alive = false;
      health -= 1;
      addBurst(player.x + player.width * 0.8, player.y + 30, '#ff6f7d');
      if (health <= 0) {
        health = 0;
        gameOver = true;
        updateHud('Game over');
      } else {
        updateHud('Ouch');
      }
    }

    if (enemy.alive) drawEnemy(enemy);
  });

  enemies = enemies.filter((enemy) => enemy.alive && enemy.x + enemy.width > -40);

  particles.forEach((particle) => {
    particle.x += particle.vx;
    particle.y += particle.vy;
    particle.vy += 0.12;
    particle.life -= 1;
    ctx.globalAlpha = Math.max(0, particle.life / 30);
    ctx.fillStyle = particle.color;
    ctx.fillRect(particle.x, particle.y, 6, 6);
    ctx.globalAlpha = 1;
  });
  particles = particles.filter((particle) => particle.life > 0);

  drawOverlay();
  scoreEl.textContent = score;
  healthEl.textContent = health;

  requestAnimationFrame(update);
}

function drawBackground() {
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  for (let i = 0; i < 6; i += 1) {
    const x = ((i * 180) - (tick * 0.35)) % (canvas.width + 200);
    ctx.fillRect(x, 90 + (i % 2) * 16, 110, 18);
  }

  ctx.fillStyle = '#1d4930';
  ctx.fillRect(0, groundY, canvas.width, canvas.height - groundY);

  ctx.fillStyle = 'rgba(0,0,0,0.14)';
  for (let i = 0; i < canvas.width; i += 48) {
    ctx.fillRect(i, groundY + 28 + ((i / 48) % 2) * 8, 24, 6);
  }
}

function drawPlayer() {
  const swingOffset = player.swordTimer > 0 ? 20 : 0;

  ctx.fillStyle = '#1d2d44';
  ctx.fillRect(player.x + 18, player.y + 28, 26, 62);

  ctx.fillStyle = player.color;
  ctx.fillRect(player.x + 20, player.y, 22, 30);

  ctx.fillStyle = '#8ab4ff';
  ctx.fillRect(player.x + 14, player.y + 32, 38, 16);

  ctx.strokeStyle = '#d6f3ff';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(player.x + 44, player.y + 40);
  ctx.lineTo(player.x + 70 + swingOffset, player.y + 34);
  ctx.stroke();

  ctx.strokeStyle = '#f7fbff';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(player.x + 70 + swingOffset, player.y + 34);
  ctx.lineTo(player.x + 115 + swingOffset, player.y + 24);
  ctx.stroke();

  if (player.swordTimer > 0) {
    ctx.strokeStyle = 'rgba(112, 240, 193, 0.45)';
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(player.x + 85, player.y + 28);
    ctx.lineTo(player.x + 145, player.y + 34);
    ctx.stroke();
  }
}

function drawEnemy(enemy) {
  ctx.fillStyle = '#42213d';
  ctx.fillRect(enemy.x, enemy.y + 12, enemy.width, enemy.height - 12);
  ctx.fillStyle = '#ff8aa0';
  ctx.fillRect(enemy.x + 10, enemy.y, enemy.width - 20, 22);
  ctx.fillStyle = '#fff4f7';
  ctx.fillRect(enemy.x + enemy.width - 22, enemy.y + 28, 8, 8);
}

function drawOverlay() {
  if (!gameOver) return;

  ctx.fillStyle = 'rgba(6, 10, 18, 0.66)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.font = '700 42px Inter, sans-serif';
  ctx.fillText('Run over', canvas.width / 2, canvas.height / 2 - 18);
  ctx.font = '500 22px Inter, sans-serif';
  ctx.fillText(`Final score: ${score}`, canvas.width / 2, canvas.height / 2 + 22);
  ctx.fillText('Press restart and go again.', canvas.width / 2, canvas.height / 2 + 58);
}

function intersects(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

attackButton.addEventListener('click', attack);
restartButton.addEventListener('click', restartGame);
window.addEventListener('keydown', (event) => {
  if (event.code === 'Space') {
    event.preventDefault();
    attack();
  }
});

restartGame();
update();
