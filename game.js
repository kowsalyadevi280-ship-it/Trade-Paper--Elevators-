const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const mainMenu = document.getElementById('mainMenu');
const menuButtons = document.querySelector('.menu-buttons');
const playBtn = document.getElementById('playBtn');
const instructionsBtn = document.getElementById('instructionsBtn');
const levelBtn = document.getElementById('levelBtn');
const soundBtn = document.getElementById('soundBtn');
const restartBtn = document.getElementById('restartBtn');
const instructionsPanel = document.getElementById('instructionsPanel');
const closeInstructionsBtn = document.getElementById('closeInstructionsBtn');
const levelPanel = document.getElementById('levelPanel');
const closeLevelBtn = document.getElementById('closeLevelBtn');
const levelSelectBtns = document.querySelectorAll('.level-select-btn');

const keys = new Set();

let isPlaying = false;
let soundEnabled = true;
let currentLevel = 1;

window.addEventListener('keydown', (e) => {
  keys.add(e.code);
  if (e.code === 'Escape' && isPlaying) {
    isPlaying = false;
    mainMenu.classList.remove('hidden');
  }
});

window.addEventListener('keyup', (e) => {
  keys.delete(e.code);
});

const player = {
  x: 70,
  y: 500,
  width: 28,
  height: 36,
  vx: 0,
  vy: 0,
  speed: 240,
  jumpForce: -480,
  onGround: false,
  color: '#e07a5f',
};

const GRAVITY = 1200;

// Stacked rooms: 3 floors (y: 0-200, 200-400, 400-600)
const wallsAndFloors = [
  // Outer boundaries
  { x: 0, y: 0, width: 800, height: 16 },     // Roof
  { x: 0, y: 584, width: 800, height: 16 },   // Ground floor
  { x: 0, y: 0, width: 16, height: 600 },     // Left wall
  { x: 784, y: 0, width: 16, height: 600 },   // Right wall

  // Floor 2 (middle-bottom divider, gap on right for elevator 1)
  { x: 16, y: 392, width: 620, height: 16 },
  // Room divider wall on Floor 1
  { x: 340, y: 460, width: 16, height: 124 },

  // Floor 3 (top-middle divider, gap on left for elevator 2)
  { x: 164, y: 200, width: 620, height: 16 },
  // Room divider wall on Floor 2
  { x: 460, y: 268, width: 16, height: 124 },
];

const doors = [
  { x: 48, y: 516, width: 38, height: 68, label: 'START', color: '#81b29a' },
  { x: 540, y: 324, width: 38, height: 68, label: 'ROOM 2', color: '#f2cc8f' },
  { x: 710, y: 132, width: 38, height: 68, label: 'EXIT', color: '#e07a5f' },
];

const elevators = [
  {
    x: 656,
    y: 560,
    width: 110,
    height: 16,
    minY: 392,
    maxY: 568,
    speed: 90,
    dir: -1,
    prevY: 560,
  },
  {
    x: 34,
    y: 200,
    width: 110,
    height: 16,
    minY: 200,
    maxY: 376,
    speed: 90,
    dir: 1,
    prevY: 200,
  },
];

function resetGame() {
  player.x = 70;
  player.y = 540;
  player.vx = 0;
  player.vy = 0;
  player.onGround = false;
  keys.clear();
}

playBtn.addEventListener('click', () => {
  isPlaying = true;
  mainMenu.classList.add('hidden');
});

instructionsBtn.addEventListener('click', () => {
  menuButtons.classList.add('hidden');
  instructionsPanel.classList.remove('hidden');
});

closeInstructionsBtn.addEventListener('click', () => {
  instructionsPanel.classList.add('hidden');
  menuButtons.classList.remove('hidden');
});

levelBtn.addEventListener('click', () => {
  menuButtons.classList.add('hidden');
  levelPanel.classList.remove('hidden');
});

closeLevelBtn.addEventListener('click', () => {
  levelPanel.classList.add('hidden');
  menuButtons.classList.remove('hidden');
});

levelSelectBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    currentLevel = Number(btn.dataset.level);
    resetGame();
    levelPanel.classList.add('hidden');
    menuButtons.classList.remove('hidden');
    isPlaying = true;
    mainMenu.classList.add('hidden');
  });
});

soundBtn.addEventListener('click', () => {
  soundEnabled = !soundEnabled;
  soundBtn.textContent = `Sound: ${soundEnabled ? 'ON' : 'OFF'}`;
});

restartBtn.addEventListener('click', () => {
  resetGame();
  isPlaying = true;
  mainMenu.classList.add('hidden');
});

let lastTime = 0;

function rectsOverlap(a, b) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}

/**
 * Update game state.
 * @param {number} dt - Time elapsed since last frame in seconds.
 */
function update(dt) {
  if (!isPlaying) return;

  // Update elevators
  for (const el of elevators) {
    el.prevY = el.y;
    el.y += el.speed * el.dir * dt;
    if (el.y <= el.minY) {
      el.y = el.minY;
      el.dir = 1;
    } else if (el.y >= el.maxY) {
      el.y = el.maxY;
      el.dir = -1;
    }
  }

  // Horizontal input
  player.vx = 0;
  if (keys.has('ArrowLeft') || keys.has('KeyA')) player.vx -= player.speed;
  if (keys.has('ArrowRight') || keys.has('KeyD')) player.vx += player.speed;

  // Jump
  if ((keys.has('ArrowUp') || keys.has('KeyW') || keys.has('Space')) && player.onGround) {
    player.vy = player.jumpForce;
    player.onGround = false;
  }

  // Gravity
  player.vy += GRAVITY * dt;

  // Move X and resolve wall collisions
  player.x += player.vx * dt;
  for (const solid of wallsAndFloors) {
    if (rectsOverlap(player, solid)) {
      if (player.vx > 0) player.x = solid.x - player.width;
      else if (player.vx < 0) player.x = solid.x + solid.width;
    }
  }

  // Move Y and resolve floor/ceiling/elevator collisions
  player.y += player.vy * dt;
  player.onGround = false;

  for (const solid of wallsAndFloors) {
    if (rectsOverlap(player, solid)) {
      if (player.vy > 0) {
        player.y = solid.y - player.height;
        player.vy = 0;
        player.onGround = true;
      } else if (player.vy < 0) {
        player.y = solid.y + solid.height;
        player.vy = 0;
      }
    }
  }

  for (const el of elevators) {
    if (rectsOverlap(player, el) && player.vy >= 0) {
      const prevBottom = player.y + player.height - player.vy * dt;
      if (prevBottom <= el.prevY + 8) {
        player.y = el.y - player.height;
        player.vy = 0;
        player.onGround = true;
      }
    }
  }
}

/**
 * Render the paper-themed environment and game objects.
 */
function draw() {
  // Paper background
  ctx.fillStyle = '#f7f3e8';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle notebook grid lines
  ctx.strokeStyle = 'rgba(130, 160, 190, 0.2)';
  ctx.lineWidth = 1;
  for (let x = 0; x < canvas.width; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }
  for (let y = 0; y < canvas.height; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }

  // Doors (drawn behind player)
  for (const door of doors) {
    // Paper shadow
    ctx.fillStyle = 'rgba(44, 42, 41, 0.15)';
    ctx.fillRect(door.x + 4, door.y + 4, door.width, door.height);

    // Door body
    ctx.fillStyle = door.color;
    ctx.fillRect(door.x, door.y, door.width, door.height);
    ctx.strokeStyle = '#2c2a29';
    ctx.lineWidth = 2;
    ctx.strokeRect(door.x, door.y, door.width, door.height);

    // Doorknob
    ctx.fillStyle = '#2c2a29';
    ctx.beginPath();
    ctx.arc(door.x + door.width - 8, door.y + door.height / 2, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Elevator tracks & platforms
  for (const el of elevators) {
    // Dashed track line
    ctx.save();
    ctx.setLineDash([6, 6]);
    ctx.strokeStyle = '#8d867c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(el.x + el.width / 2, el.minY);
    ctx.lineTo(el.x + el.width / 2, el.maxY + el.height);
    ctx.stroke();
    ctx.restore();

    // Platform shadow
    ctx.fillStyle = 'rgba(44, 42, 41, 0.18)';
    ctx.fillRect(el.x + 3, el.y + 4, el.width, el.height);

    // Platform body
    ctx.fillStyle = '#d4a373';
    ctx.fillRect(el.x, el.y, el.width, el.height);
    ctx.strokeStyle = '#2c2a29';
    ctx.lineWidth = 2;
    ctx.strokeRect(el.x, el.y, el.width, el.height);
  }

  // Walls and floors (paper-cutout kraft style)
  for (const solid of wallsAndFloors) {
    ctx.fillStyle = 'rgba(44, 42, 41, 0.14)';
    ctx.fillRect(solid.x + 3, solid.y + 3, solid.width, solid.height);

    ctx.fillStyle = '#e6ccb2';
    ctx.fillRect(solid.x, solid.y, solid.width, solid.height);
    ctx.strokeStyle = '#2c2a29';
    ctx.lineWidth = 2;
    ctx.strokeRect(solid.x, solid.y, solid.width, solid.height);
  }

  // Player (paper cutout character)
  ctx.fillStyle = 'rgba(44, 42, 41, 0.2)';
  ctx.fillRect(player.x + 3, player.y + 3, player.width, player.height);

  ctx.fillStyle = player.color;
  ctx.fillRect(player.x, player.y, player.width, player.height);
  ctx.strokeStyle = '#2c2a29';
  ctx.lineWidth = 2;
  ctx.strokeRect(player.x, player.y, player.width, player.height);
}

/**
 * Main game loop driven by requestAnimationFrame.
 * @param {number} timestamp
 */
function gameLoop(timestamp) {
  const dt = Math.min((timestamp - lastTime) / 1000, 0.1);
  lastTime = timestamp;

  update(dt);
  draw();

  requestAnimationFrame(gameLoop);
}

requestAnimationFrame((timestamp) => {
  lastTime = timestamp;
  requestAnimationFrame(gameLoop);
});
