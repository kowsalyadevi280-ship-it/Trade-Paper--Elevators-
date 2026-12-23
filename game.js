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
const levelCompleteScreen = document.getElementById('levelCompleteScreen');
const levelCompleteMessage = document.getElementById('levelCompleteMessage');
const nextLevelBtn = document.getElementById('nextLevelBtn');
const replayLevelBtn = document.getElementById('replayLevelBtn');
const gameOverScreen = document.getElementById('gameOverScreen');
const victoryScreen = document.getElementById('victoryScreen');
const victoryReplayBtn = document.getElementById('victoryReplayBtn');
const toMenuBtns = document.querySelectorAll('.to-menu-btn');

const MAX_LEVELS = 3;

const keys = new Set();

let isPlaying = false;
let soundEnabled = true;
let currentLevel = 1;
let levelLost = false;
let levelWon = false;

const cargo = {
  condition: 100,
  maxCondition: 100,
  isFragile: true,
  damageFlash: 0,
};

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
  facing: 1,
  state: 'idle',
  animTime: 0,
  interactTimer: 0,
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

function hideAllScreens() {
  mainMenu.classList.add('hidden');
  levelCompleteScreen.classList.add('hidden');
  gameOverScreen.classList.add('hidden');
  victoryScreen.classList.add('hidden');
}

function resetGame() {
  player.x = 70;
  player.y = 540;
  player.vx = 0;
  player.vy = 0;
  player.onGround = false;
  player.facing = 1;
  player.state = 'idle';
  player.animTime = 0;
  player.interactTimer = 0;
  cargo.condition = cargo.maxCondition;
  cargo.damageFlash = 0;
  levelLost = false;
  levelWon = false;
  hideAllScreens();
  keys.clear();
}

function damageCargo(amount) {
  if (!cargo.isFragile || levelLost || levelWon) return;
  cargo.condition = Math.max(0, cargo.condition - amount);
  cargo.damageFlash = 0.3;
  if (cargo.condition <= 0) {
    levelLost = true;
    isPlaying = false;
    gameOverScreen.classList.remove('hidden');
  }
}

nextLevelBtn.addEventListener('click', () => {
  currentLevel = Math.min(MAX_LEVELS, currentLevel + 1);
  resetGame();
  isPlaying = true;
});

replayLevelBtn.addEventListener('click', () => {
  resetGame();
  isPlaying = true;
});

document.getElementById('gameOverRestartBtn').addEventListener('click', () => {
  resetGame();
  isPlaying = true;
});

victoryReplayBtn.addEventListener('click', () => {
  currentLevel = 1;
  resetGame();
  isPlaying = true;
});

toMenuBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    resetGame();
    mainMenu.classList.remove('hidden');
  });
});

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

  if (cargo.damageFlash > 0) {
    cargo.damageFlash = Math.max(0, cargo.damageFlash - dt);
  }

  // Interact trigger (E or Enter)
  if ((keys.has('KeyE') || keys.has('Enter')) && player.interactTimer <= 0) {
    player.interactTimer = 0.45;
    const exitDoor = doors[doors.length - 1];
    if (rectsOverlap(player, exitDoor) && cargo.condition > 0) {
      levelWon = true;
      isPlaying = false;
      if (currentLevel >= MAX_LEVELS) {
        victoryScreen.classList.remove('hidden');
      } else {
        levelCompleteMessage.textContent = `Level ${currentLevel} cleared with ${Math.round(cargo.condition)}% cargo condition.`;
        levelCompleteScreen.classList.remove('hidden');
      }
      return;
    }
  }

  if (player.interactTimer > 0) {
    player.interactTimer = Math.max(0, player.interactTimer - dt);
  }

  // Horizontal input
  player.vx = 0;
  if (player.interactTimer <= 0) {
    if (keys.has('ArrowLeft') || keys.has('KeyA')) {
      player.vx -= player.speed;
      player.facing = -1;
    }
    if (keys.has('ArrowRight') || keys.has('KeyD')) {
      player.vx += player.speed;
      player.facing = 1;
    }
  }

  // Jump
  if ((keys.has('ArrowUp') || keys.has('KeyW') || keys.has('Space')) && player.onGround) {
    player.vy = player.jumpForce;
    player.onGround = false;
  }

  // Animation state
  player.animTime += dt;
  if (player.interactTimer > 0) {
    player.state = 'interacting';
  } else if (Math.abs(player.vx) > 1) {
    player.state = 'walking';
  } else {
    player.state = 'idle';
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
        if (player.vy > 420) {
          damageCargo(35);
        }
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
        if (player.vy > 420) {
          damageCargo(35);
        }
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

  drawPlayer();
  drawCargoHUD();
}

function drawCargoHUD() {
  const barX = 28;
  const barY = 26;
  const barW = 160;
  const barH = 16;
  const ratio = cargo.condition / cargo.maxCondition;

  ctx.save();
  ctx.fillStyle = '#f7f3e8';
  ctx.fillRect(barX - 6, barY - 20, barW + 12, 44);
  ctx.strokeStyle = '#2c2a29';
  ctx.lineWidth = 2;
  ctx.strokeRect(barX - 6, barY - 20, barW + 12, 44);

  ctx.fillStyle = '#2c2a29';
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.fillText(`FRAGILE CARGO: ${Math.round(cargo.condition)}%`, barX, barY - 5);

  ctx.fillStyle = '#ddd6c7';
  ctx.fillRect(barX, barY, barW, barH);

  ctx.fillStyle = ratio > 0.6 ? '#81b29a' : ratio > 0.3 ? '#f2cc8f' : '#e07a5f';
  ctx.fillRect(barX, barY, barW * ratio, barH);

  ctx.strokeStyle = '#2c2a29';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(barX, barY, barW, barH);
  ctx.restore();
}

function drawPlayer() {
  const cx = player.x + player.width / 2;
  const bottomY = player.y + player.height;
  const t = player.animTime;

  let bobY = 0;
  let legSwing = 0;
  let armSwing = 0;
  let reachX = 0;

  if (player.state === 'idle') {
    bobY = Math.sin(t * 3) * 1.5;
    armSwing = Math.sin(t * 3) * 0.12;
  } else if (player.state === 'walking') {
    bobY = Math.abs(Math.sin(t * 10)) * -3;
    legSwing = Math.sin(t * 10) * 6;
    armSwing = Math.sin(t * 10) * 0.5;
  } else if (player.state === 'interacting') {
    const progress = 1 - player.interactTimer / 0.45;
    reachX = Math.sin(progress * Math.PI) * 10;
    bobY = -2;
  }

  ctx.save();
  ctx.translate(cx, bottomY);
  ctx.scale(player.facing, 1);

  // Paper shadow
  ctx.fillStyle = 'rgba(44, 42, 41, 0.18)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 12, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Legs
  ctx.strokeStyle = '#2c2a29';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -10 + bobY);
  ctx.lineTo(-4 - legSwing, 0);
  ctx.moveTo(4, -10 + bobY);
  ctx.lineTo(4 + legSwing, 0);
  ctx.stroke();

  // Torso (paper cutout)
  ctx.fillStyle = player.color;
  ctx.fillRect(-9, -24 + bobY, 18, 15);
  ctx.strokeStyle = '#2c2a29';
  ctx.lineWidth = 2;
  ctx.strokeRect(-9, -24 + bobY, 18, 15);

  // Head
  ctx.fillStyle = '#f4d58d';
  ctx.beginPath();
  ctx.arc(0, -30 + bobY, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Eye
  ctx.fillStyle = '#2c2a29';
  ctx.beginPath();
  ctx.arc(3, -31 + bobY, 1.5, 0, Math.PI * 2);
  ctx.fill();

  // Arm
  ctx.strokeStyle = '#2c2a29';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(2, -21 + bobY);
  if (player.state === 'interacting') {
    ctx.lineTo(12 + reachX, -21 + bobY);
  } else {
    ctx.lineTo(2 + Math.sin(armSwing) * 8, -12 + bobY);
  }
  ctx.stroke();

  // Interaction spark
  if (player.state === 'interacting') {
    ctx.strokeStyle = '#e07a5f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(16 + reachX, -21 + bobY, 4, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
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
