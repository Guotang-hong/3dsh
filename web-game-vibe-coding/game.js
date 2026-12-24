import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const canvas = document.querySelector('#gameCanvas');
const scoreEl = document.querySelector('#score');
const bestScoreEl = document.querySelector('#bestScore');
const levelEl = document.querySelector('#level');
const themeButton = document.querySelector('#themeButton');
const soundButton = document.querySelector('#soundButton');
const statusEl = document.querySelector('#status');
const overlay = document.querySelector('#gameOverlay');
const overlayTitle = document.querySelector('#overlayTitle');
const overlayText = document.querySelector('#overlayText');
const overlayButton = document.querySelector('#overlayButton');
const pauseButton = document.querySelector('#pauseButton');

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x07111f);
scene.fog = new THREE.Fog(0x07111f, 24, 48);

const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 19, 20);
camera.lookAt(0, 0, 0);

scene.add(new THREE.HemisphereLight(0xcceeff, 0x10233a, 2.2));
const sun = new THREE.DirectionalLight(0xe6fbff, 2.4);
sun.position.set(8, 18, 10);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
scene.add(sun);

const baseGridSize = 13;
const maxLevel = 5;
let gridSize = baseGridSize;
let half = (gridSize - 1) / 2;
const board = new THREE.Mesh(
  new THREE.BoxGeometry(gridSize + 0.6, 0.35, gridSize + 0.6),
  new THREE.MeshStandardMaterial({ color: 0x102846, roughness: 0.28, metalness: 0.22 })
);
board.position.y = -0.28;
board.receiveShadow = true;
scene.add(board);

let grid = null;
const borderMaterial = new THREE.MeshBasicMaterial({ color: 0x78efff });
const borderLines = [];

function rebuildBoard() {
  board.geometry.dispose();
  board.geometry = new THREE.BoxGeometry(gridSize + 0.6, 0.35, gridSize + 0.6);

  if (grid) {
    scene.remove(grid);
    grid.geometry.dispose();
    const materials = Array.isArray(grid.material) ? grid.material : [grid.material];
    materials.forEach((material) => material.dispose());
  }
  grid = new THREE.GridHelper(gridSize, gridSize, 0x63ddf5, 0x285c76);
  grid.position.y = 0.02;
  grid.material.transparent = true;
  grid.material.opacity = 0.72;
  scene.add(grid);

  borderLines.forEach((line) => {
    scene.remove(line);
    line.geometry.dispose();
  });
  borderLines.length = 0;
  for (let i = 0; i < gridSize; i += 1) {
    const x = i - half;
    for (const z of [-half - 0.5, half + 0.5]) {
      const line = new THREE.Mesh(new THREE.BoxGeometry(1, 0.12, 0.12), borderMaterial);
      line.position.set(x, 0.1, z);
      scene.add(line);
      borderLines.push(line);
    }
    for (const xBorder of [-half - 0.5, half + 0.5]) {
      const line = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 1), borderMaterial);
      line.position.set(xBorder, 0.1, x);
      scene.add(line);
      borderLines.push(line);
    }
  }

  const scale = gridSize / baseGridSize;
  camera.position.set(0, 19 * scale, 20 * scale);
  camera.lookAt(0, 0, 0);
}

const segmentGeometry = new THREE.SphereGeometry(0.43, 20, 14);
const headGeometry = new THREE.SphereGeometry(0.5, 24, 16);
const eyeGeometry = new THREE.SphereGeometry(0.1, 16, 10);
const pupilGeometry = new THREE.SphereGeometry(0.045, 12, 8);
const foodGeometry = new THREE.IcosahedronGeometry(0.38, 2);
const foodHaloGeometry = new THREE.TorusGeometry(0.51, 0.025, 8, 36);
const obstacleGeometry = new THREE.DodecahedronGeometry(0.38, 0);
const segmentMaterial = new THREE.MeshStandardMaterial({
  color: 0x83ef76,
  emissive: 0x1d6728,
  emissiveIntensity: 0.5,
  roughness: 0.26,
  metalness: 0.12,
});
const headMaterial = new THREE.MeshStandardMaterial({
  color: 0xd0ff97,
  emissive: 0x4a913d,
  emissiveIntensity: 0.7,
  roughness: 0.2,
});
const eyeMaterial = new THREE.MeshStandardMaterial({
  color: 0xf3ffd9,
  emissive: 0x385d27,
  emissiveIntensity: 0.3,
  roughness: 0.2,
});
const pupilMaterial = new THREE.MeshBasicMaterial({ color: 0x10201a });
const foodMaterial = new THREE.MeshStandardMaterial({
  color: 0xff71b7,
  emissive: 0x9a215f,
  emissiveIntensity: 1.2,
  roughness: 0.16,
});
const foodHaloMaterial = new THREE.MeshBasicMaterial({
  color: 0xff8bc8,
  transparent: true,
  opacity: 0.8,
});
const obstacleMaterial = new THREE.MeshStandardMaterial({
  color: 0x8065db,
  emissive: 0x362071,
  emissiveIntensity: 0.6,
  roughness: 0.3,
});

const themes = [
  {
    name: '霓虹',
    background: 0x07111f,
    board: 0x102846,
    gridMajor: 0x63ddf5,
    gridMinor: 0x285c76,
    border: 0x78efff,
    segment: 0x83ef76,
    segmentEmissive: 0x1d6728,
    head: 0xd0ff97,
    headEmissive: 0x4a913d,
    food: 0xff71b7,
    foodEmissive: 0x9a215f,
    halo: 0xff8bc8,
    bonusFood: 0xffd24d,
    bonusEmissive: 0x9b5b13,
    bonusHalo: 0xffe786,
    obstacle: 0x8065db,
    obstacleEmissive: 0x362071,
    cyan: '#66e9ff',
    lime: '#a7ff83',
    pink: '#ff6ec7',
    pageBackground: 'radial-gradient(circle at 50% 38%, #183b64 0%, #091426 72%)',
  },
  {
    name: '熔岩',
    background: 0x100b1f,
    board: 0x291832,
    gridMajor: 0xffa260,
    gridMinor: 0x59334c,
    border: 0xffbe70,
    segment: 0xff9659,
    segmentEmissive: 0x8e2d15,
    head: 0xffd18a,
    headEmissive: 0x803316,
    food: 0x73edff,
    foodEmissive: 0x1d6e8f,
    halo: 0x9df4ff,
    bonusFood: 0xffd24d,
    bonusEmissive: 0x9b5b13,
    bonusHalo: 0xffe786,
    obstacle: 0xff5d56,
    obstacleEmissive: 0x7d1a26,
    cyan: '#8decff',
    lime: '#ffd58a',
    pink: '#73edff',
    pageBackground: 'radial-gradient(circle at 50% 38%, #38213d 0%, #100b1f 72%)',
  },
];
let activeThemeIndex = 0;

function updateFoodAppearance() {
  const theme = themes[activeThemeIndex];
  const isBonus = food && food.special;
  foodMaterial.color.setHex(isBonus ? theme.bonusFood : theme.food);
  foodMaterial.emissive.setHex(isBonus ? theme.bonusEmissive : theme.foodEmissive);
  foodHaloMaterial.color.setHex(isBonus ? theme.bonusHalo : theme.halo);
}

function applyTheme(index) {
  const theme = themes[index];
  activeThemeIndex = index;
  scene.background.setHex(theme.background);
  scene.fog.color.setHex(theme.background);
  board.material.color.setHex(theme.board);
  const gridColors = grid.geometry.getAttribute('color');
  const majorColor = new THREE.Color(theme.gridMajor);
  const minorColor = new THREE.Color(theme.gridMinor);
  for (let line = 0; line <= gridSize; line += 1) {
    const color = line === Math.floor(gridSize / 2) ? majorColor : minorColor;
    for (let vertex = 0; vertex < 4; vertex += 1) {
      gridColors.setXYZ(line * 4 + vertex, color.r, color.g, color.b);
    }
  }
  gridColors.needsUpdate = true;
  borderMaterial.color.setHex(theme.border);
  segmentMaterial.color.setHex(theme.segment);
  segmentMaterial.emissive.setHex(theme.segmentEmissive);
  headMaterial.color.setHex(theme.head);
  headMaterial.emissive.setHex(theme.headEmissive);
  obstacleMaterial.color.setHex(theme.obstacle);
  obstacleMaterial.emissive.setHex(theme.obstacleEmissive);
  updateFoodAppearance();
  document.documentElement.style.setProperty('--cyan', theme.cyan);
  document.documentElement.style.setProperty('--lime', theme.lime);
  document.documentElement.style.setProperty('--pink', theme.pink);
  document.body.style.background = theme.pageBackground;
  themeButton.textContent = `主題：${theme.name}`;
  themeButton.setAttribute('aria-label', `切換場地主題，目前是${theme.name}`);
}

let snake = [];
let segmentMeshes = [];
let obstacles = [];
let obstacleMeshes = [];
let direction = { x: 1, z: 0 };
let nextDirection = { x: 1, z: 0 };
let food = null;
let foodMesh = null;
let score = 0;
let level = 1;
let normalFoodsThisLevel = 0;
const bestScoreKey = 'snake3d-best';
let bestScore = readBestScore();
let started = false;
let paused = false;
let gameOver = false;
let stepTimer = 0;
let touchStart = null;
let normalFoodsUntilBonus = 4;
const normalFoodsPerLevel = 3;
let bonusTimeLeft = 0;
let shownBonusSeconds = 0;
let audioContext = null;
let soundEnabled = true;

bestScoreEl.textContent = String(bestScore);
updateSoundButton();

function updateSoundButton() {
  soundButton.textContent = soundEnabled ? '音效：開' : '音效：關';
  soundButton.setAttribute('aria-pressed', String(soundEnabled));
  soundButton.setAttribute('aria-label', soundEnabled ? '關閉音效' : '開啟音效');
}

function playTone(frequency, duration = 0.08, type = 'sine') {
  if (!soundEnabled) return;
  const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextConstructor) {
    soundEnabled = false;
    updateSoundButton();
    console.warn('此瀏覽器不支援 Web Audio，遊戲音效已關閉。');
    return;
  }

  try {
    audioContext ||= new AudioContextConstructor();
    if (audioContext.state === 'suspended') {
      audioContext.resume().catch((error) => console.warn('無法啟用遊戲音效。', error));
    }
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.04, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);
    oscillator.connect(gain).connect(audioContext.destination);
    oscillator.start();
    oscillator.stop(audioContext.currentTime + duration);
  } catch (error) {
    console.warn('無法播放遊戲音效。', error);
  }
}

function pulseScore() {
  scoreEl.classList.remove('score-pop');
  requestAnimationFrame(() => scoreEl.classList.add('score-pop'));
}

function readBestScore() {
  try {
    const savedScore = Number(localStorage.getItem(bestScoreKey));
    return Number.isFinite(savedScore) && savedScore >= 0 ? savedScore : 0;
  } catch (error) {
    console.warn('無法讀取本機最佳分數。', error);
    return 0;
  }
}

function saveBestScore() {
  try {
    localStorage.setItem(bestScoreKey, String(bestScore));
  } catch (error) {
    console.warn('無法保存本機最佳分數。', error);
  }
}

function toWorld(cell) {
  return { x: cell.x - half, z: cell.z - half };
}

function clearMeshes() {
  segmentMeshes.forEach((mesh) => scene.remove(mesh));
  segmentMeshes = [];
  if (foodMesh) scene.remove(foodMesh);
  foodMesh = null;
  food = null;
}

function clearObstacleMeshes() {
  obstacleMeshes.forEach((mesh) => scene.remove(mesh));
  obstacleMeshes = [];
}

function resetGame() {
  clearMeshes();
  clearObstacleMeshes();
  level = 1;
  normalFoodsThisLevel = 0;
  gridSize = baseGridSize;
  half = (gridSize - 1) / 2;
  obstacles = [];
  rebuildBoard();
  applyTheme(activeThemeIndex);
  snake = [
    { x: 6, z: 6 },
    { x: 5, z: 6 },
    { x: 4, z: 6 },
  ];
  direction = { x: 1, z: 0 };
  nextDirection = { x: 1, z: 0 };
  score = 0;
  stepTimer = 0;
  paused = false;
  gameOver = false;
  normalFoodsUntilBonus = 4;
  bonusTimeLeft = 0;
  shownBonusSeconds = 0;
  scoreEl.textContent = '0';
  levelEl.textContent = String(level);
  pauseButton.textContent = 'Ⅱ';
  pauseButton.setAttribute('aria-label', '暫停遊戲');
  statusEl.textContent = '移動中';
  rebuildSegments();
  spawnFood();
}

function rebuildSegments() {
  segmentMeshes.forEach((mesh) => scene.remove(mesh));
  segmentMeshes = snake.map((cell, index) => {
    const world = toWorld(cell);
    const mesh = new THREE.Mesh(index === 0 ? headGeometry : segmentGeometry, index === 0 ? headMaterial : segmentMaterial);
    mesh.position.set(world.x, 0.48, world.z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    if (index === 0) {
      const side = { x: -direction.z, z: direction.x };
      for (const sign of [-1, 1]) {
        const eye = new THREE.Mesh(eyeGeometry, eyeMaterial);
        eye.position.set(
          direction.x * 0.18 + side.x * sign * 0.16,
          0.38,
          direction.z * 0.18 + side.z * sign * 0.16
        );
        const pupil = new THREE.Mesh(pupilGeometry, pupilMaterial);
        pupil.position.set(
          direction.x * 0.21 + side.x * sign * 0.16,
          0.45,
          direction.z * 0.21 + side.z * sign * 0.16
        );
        mesh.add(eye, pupil);
      }
    }
    scene.add(mesh);
    return mesh;
  });
}

function rebuildObstacleMeshes() {
  clearObstacleMeshes();
  obstacles.forEach((cell) => {
    const world = toWorld(cell);
    const mesh = new THREE.Mesh(obstacleGeometry, obstacleMaterial);
    mesh.position.set(world.x, 0.38, world.z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    scene.add(mesh);
    obstacleMeshes.push(mesh);
  });
}

function addLevelObstacles() {
  const targetCount = Math.floor(level / 2) * 2;
  while (obstacles.length < targetCount) {
    const head = snake[0];
    const available = [];
    for (let z = 0; z < gridSize; z += 1) {
      for (let x = 0; x < gridSize; x += 1) {
        const occupied = snake.some((cell) => cell.x === x && cell.z === z)
          || obstacles.some((cell) => cell.x === x && cell.z === z);
        if (!occupied) available.push({ x, z });
      }
    }

    const safeCells = available.filter((cell) => (
      Math.abs(cell.x - head.x) + Math.abs(cell.z - head.z) > 2
    ));
    const choices = safeCells.length > 0 ? safeCells : available;
    if (choices.length === 0) {
      throw new Error('無法在新關卡放置障礙物。');
    }
    obstacles.push(choices[Math.floor(Math.random() * choices.length)]);
  }
  rebuildObstacleMeshes();
}

function advanceLevel() {
  if (level >= maxLevel) return false;
  const previousSize = gridSize;
  level += 1;
  normalFoodsThisLevel = 0;
  gridSize = baseGridSize + (level - 1) * 2;
  const shift = (gridSize - previousSize) / 2;
  snake = snake.map((cell) => ({ x: cell.x + shift, z: cell.z + shift }));
  obstacles = obstacles.map((cell) => ({ x: cell.x + shift, z: cell.z + shift }));
  half = (gridSize - 1) / 2;
  rebuildBoard();
  applyTheme(activeThemeIndex);
  addLevelObstacles();
  levelEl.textContent = String(level);
  statusEl.textContent = `第 ${level} 關 · ${gridSize}×${gridSize} · 障礙 ${obstacles.length}`;
  playTone(620 + level * 40, 0.14, 'triangle');
  return true;
}

function spawnFood(special = false) {
  let position;
  do {
    position = {
      x: Math.floor(Math.random() * gridSize),
      z: Math.floor(Math.random() * gridSize),
    };
  } while (snake.some((cell) => cell.x === position.x && cell.z === position.z)
    || obstacles.some((cell) => cell.x === position.x && cell.z === position.z));

  food = { ...position, special };
  bonusTimeLeft = special ? 6000 : 0;
  shownBonusSeconds = special ? 6 : 0;
  updateFoodAppearance();
  if (foodMesh) scene.remove(foodMesh);
  foodMesh = new THREE.Group();
  const crystal = new THREE.Mesh(foodGeometry, foodMaterial);
  crystal.castShadow = true;
  const halo = new THREE.Mesh(foodHaloGeometry, foodHaloMaterial);
  halo.rotation.x = Math.PI / 2;
  halo.position.y = -0.08;
  foodMesh.add(crystal, halo);
  const world = toWorld(food);
  foodMesh.position.set(world.x, 0.48, world.z);
  scene.add(foodMesh);
  if (special) statusEl.textContent = '金色能量球 · 6s';
}

function setDirection(next) {
  if (!started || paused || gameOver) return;
  if (next.x === -nextDirection.x && next.z === -nextDirection.z) return;
  nextDirection = next;
}

function showGameOver() {
  gameOver = true;
  started = false;
  paused = false;
  playTone(110, 0.26, 'sawtooth');
  canvas.classList.remove('impact-shake');
  void canvas.offsetWidth;
  canvas.classList.add('impact-shake');
  canvas.addEventListener('animationend', () => canvas.classList.remove('impact-shake'), { once: true });
  pauseButton.textContent = 'Ⅱ';
  pauseButton.setAttribute('aria-label', '暫停遊戲');
  statusEl.textContent = '遊戲結束';
  overlayTitle.textContent = '撞到了！';
  overlayText.textContent = `本次分數：${score}。再試一次！`;
  overlayButton.textContent = '重新開始';
  overlay.classList.remove('hidden');
}

function step() {
  direction = nextDirection;
  const head = snake[0];
  const nextHead = { x: head.x + direction.x, z: head.z + direction.z };

  const hitWall = nextHead.x < 0 || nextHead.x >= gridSize || nextHead.z < 0 || nextHead.z >= gridSize;
  const eating = nextHead.x === food.x && nextHead.z === food.z;
  const ateBonus = eating && food.special;
  const collisionBody = eating ? snake : snake.slice(0, -1);
  const hitSelf = collisionBody.some((cell) => cell.x === nextHead.x && cell.z === nextHead.z);
  const hitObstacle = obstacles.some((cell) => cell.x === nextHead.x && cell.z === nextHead.z);
  if (hitWall || hitSelf || hitObstacle) {
    showGameOver();
    return;
  }

  snake.unshift(nextHead);
  let leveledUp = false;
  if (eating) {
    score += ateBonus ? 20 : 10;
    if (!ateBonus) {
      normalFoodsThisLevel += 1;
      leveledUp = normalFoodsThisLevel >= normalFoodsPerLevel && advanceLevel();
    }
    scoreEl.textContent = String(score);
    pulseScore();
    playTone(ateBonus ? 760 : 460, ateBonus ? 0.16 : 0.08, 'triangle');
    if (score > bestScore) {
      bestScore = score;
      bestScoreEl.textContent = String(bestScore);
      saveBestScore();
    }
    if (!ateBonus) normalFoodsUntilBonus -= 1;
    const nextFoodIsBonus = !ateBonus && normalFoodsUntilBonus === 0;
    if (nextFoodIsBonus) normalFoodsUntilBonus = 4;
    spawnFood(nextFoodIsBonus);
    if (leveledUp) {
      statusEl.textContent = level === maxLevel
        ? `第 ${level} 關開始！最高難度無盡模式`
        : `第 ${level} 關開始！地圖擴大`;
    } else if (!nextFoodIsBonus) {
      statusEl.textContent = ateBonus ? '金色能量球 +20' : '能量 +10';
    }
  } else {
    snake.pop();
  }
  rebuildSegments();
}

function startGame() {
  resetGame();
  started = true;
  overlay.classList.add('hidden');
  playTone(260, 0.1);
}

function togglePause() {
  if (!started || gameOver) return;
  paused = !paused;
  stepTimer = 0;
  playTone(paused ? 190 : 320, 0.06);
  statusEl.textContent = paused
    ? '已暫停'
    : food && food.special
      ? `金色能量球 · ${Math.ceil(bonusTimeLeft / 1000)}s`
      : '移動中';
  pauseButton.textContent = paused ? '▶' : 'Ⅱ';
  pauseButton.setAttribute('aria-label', paused ? '繼續遊戲' : '暫停遊戲');
  if (paused) {
    overlayTitle.textContent = '遊戲暫停';
    overlayText.textContent = '準備好後即可繼續。';
    overlayButton.textContent = '繼續遊戲';
    overlay.classList.remove('hidden');
  } else {
    overlay.classList.add('hidden');
  }
}

window.addEventListener('keydown', (event) => {
  const controls = {
    ArrowUp: { x: 0, z: -1 },
    KeyW: { x: 0, z: -1 },
    ArrowDown: { x: 0, z: 1 },
    KeyS: { x: 0, z: 1 },
    ArrowLeft: { x: -1, z: 0 },
    KeyA: { x: -1, z: 0 },
    ArrowRight: { x: 1, z: 0 },
    KeyD: { x: 1, z: 0 },
  };
  if (controls[event.code]) {
    event.preventDefault();
    setDirection(controls[event.code]);
  }
  if (event.code === 'Enter' && (!started || gameOver)) startGame();
  if ((event.code === 'KeyP' || event.code === 'Space') && started) {
    event.preventDefault();
    togglePause();
  }
});

document.querySelectorAll('[data-direction]').forEach((button) => {
  const directions = {
    up: { x: 0, z: -1 },
    down: { x: 0, z: 1 },
    left: { x: -1, z: 0 },
    right: { x: 1, z: 0 },
  };
  button.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    setDirection(directions[button.dataset.direction]);
  });
});

canvas.addEventListener('pointerdown', (event) => {
  if (event.pointerType === 'touch') {
    touchStart = { x: event.clientX, y: event.clientY };
  }
});
canvas.addEventListener('pointerup', (event) => {
  if (!touchStart) return;
  const dx = event.clientX - touchStart.x;
  const dy = event.clientY - touchStart.y;
  touchStart = null;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
  if (Math.abs(dx) > Math.abs(dy)) setDirection({ x: dx > 0 ? 1 : -1, z: 0 });
  else setDirection({ x: 0, z: dy > 0 ? 1 : -1 });
});
canvas.addEventListener('pointercancel', () => {
  touchStart = null;
});

overlayButton.addEventListener('click', () => {
  if (paused) togglePause();
  else startGame();
});
pauseButton.addEventListener('click', togglePause);
themeButton.addEventListener('click', () => {
  applyTheme((activeThemeIndex + 1) % themes.length);
});
soundButton.addEventListener('click', () => {
  soundEnabled = !soundEnabled;
  updateSoundButton();
  if (soundEnabled) playTone(540, 0.08);
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

resetGame();
started = false;
statusEl.textContent = '準備開始';

const clock = new THREE.Clock();
let elapsed = 0;
function animate() {
  requestAnimationFrame(animate);
  const delta = clock.getDelta();
  elapsed += delta;
  if (started && !gameOver && !paused) {
    stepTimer += delta * 1000;
    const stepDelay = Math.max(72, 150 - (level - 1) * 15);
    if (stepTimer >= stepDelay) {
      stepTimer %= stepDelay;
      step();
    }
  }

  if (started && !paused && food && food.special) {
    bonusTimeLeft = Math.max(0, bonusTimeLeft - delta * 1000);
    const secondsLeft = Math.ceil(bonusTimeLeft / 1000);
    if (secondsLeft !== shownBonusSeconds) {
      shownBonusSeconds = secondsLeft;
      statusEl.textContent = `金色能量球 · ${secondsLeft}s`;
    }
    if (bonusTimeLeft === 0) {
      spawnFood();
      statusEl.textContent = '金色能量球消失';
      playTone(180, 0.14);
    }
  }

  if (foodMesh) {
    foodMesh.rotation.y += delta * 0.65;
    foodMesh.position.y = 0.48 + Math.sin(elapsed * 3) * 0.08;
  }
  renderer.render(scene, camera);
}
animate();
