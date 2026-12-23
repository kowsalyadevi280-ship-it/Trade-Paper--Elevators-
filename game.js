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
  x: canvas.width / 2 - 20,
  y: canvas.height / 2 - 20,
  width: 40,
  height: 40,
  speed: 260,
  color: '#4fc3f7',
};

function resetGame() {
  player.x = canvas.width / 2 - player.width / 2;
  player.y = canvas.height / 2 - player.height / 2;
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

/**
 * Update game state.
 * @param {number} dt - Time elapsed since last frame in seconds.
 */
function update(dt) {
  if (!isPlaying) return;

  let dx = 0;
  let dy = 0;

  if (keys.has('ArrowLeft') || keys.has('KeyA')) dx -= 1;
  if (keys.has('ArrowRight') || keys.has('KeyD')) dx += 1;
  if (keys.has('ArrowUp') || keys.has('KeyW')) dy -= 1;
  if (keys.has('ArrowDown') || keys.has('KeyS')) dy += 1;

  if (dx !== 0 && dy !== 0) {
    const inv = 1 / Math.SQRT2;
    dx *= inv;
    dy *= inv;
  }

  player.x = Math.max(0, Math.min(canvas.width - player.width, player.x + dx * player.speed * dt));
  player.y = Math.max(0, Math.min(canvas.height - player.height, player.y + dy * player.speed * dt));
}

/**
 * Render the current game frame.
 */
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = player.color;
  ctx.fillRect(player.x, player.y, player.width, player.height);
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
