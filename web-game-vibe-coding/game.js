import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const canvas = document.querySelector('#gameCanvas');
const blueScoreEl = document.querySelector('#blueScore');
const redScoreEl = document.querySelector('#redScore');
const messageEl = document.querySelector('#message');
const touchCountEl = document.querySelector('#touchCount');
const roundCountEl = document.querySelector('#roundCount');
const gameOverlay = document.querySelector('#gameOverlay');
const overlayTag = document.querySelector('#overlayTag');
const overlayTitle = document.querySelector('#overlayTitle');
const overlayText = document.querySelector('#overlayText');
const overlayButton = document.querySelector('#overlayButton');

const renderer = new THREE.WebGLRenderer({
  canvas,
  antialias: true,
  alpha: true,
  powerPreference: 'high-performance',
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio, window.innerWidth < 780 ? 1.5 : 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0xf3b86f);
scene.fog = new THREE.Fog(0xf3b86f, 24, 72);

const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 200);
camera.position.set(0, 13, 18);

const hemiLight = new THREE.HemisphereLight(0xe8f9ff, 0x1d2c3e, 1.35);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xfff1c7, 1.55);
sunLight.position.set(8, 18, 10);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.left = -30;
sunLight.shadow.camera.right = 30;
sunLight.shadow.camera.top = 30;
sunLight.shadow.camera.bottom = -30;
scene.add(sunLight);

const blueArenaLight = new THREE.PointLight(0x55bde8, 18, 18, 2);
blueArenaLight.position.set(-9, 7, -8);
scene.add(blueArenaLight);

const redArenaLight = new THREE.PointLight(0xff7474, 18, 18, 2);
redArenaLight.position.set(9, 7, 8);
scene.add(redArenaLight);

const courtGroup = new THREE.Group();
scene.add(courtGroup);

const court = new THREE.Mesh(
  new THREE.BoxGeometry(24, 0.4, 16),
  new THREE.MeshStandardMaterial({ color: 0xc99062, roughness: 0.72, metalness: 0.05 })
);
court.receiveShadow = true;
court.position.y = -0.2;
courtGroup.add(court);

// 木質場地明暗拼接與內側界線
const courtInset = new THREE.Mesh(
  new THREE.BoxGeometry(18.6, 0.02, 12.6),
  new THREE.MeshStandardMaterial({ color: 0xdba97a, roughness: 0.68 })
);
courtInset.receiveShadow = true;
courtInset.position.y = 0.015;
courtGroup.add(courtInset);

const blueZone = new THREE.Mesh(
  new THREE.PlaneGeometry(9.3, 12.6),
  new THREE.MeshBasicMaterial({ color: 0x5ccfff, transparent: true, opacity: 0.035, depthWrite: false })
);
blueZone.rotation.x = -Math.PI / 2;
blueZone.position.set(-4.65, 0.05, 0);
courtGroup.add(blueZone);

const redZone = blueZone.clone();
redZone.material = new THREE.MeshBasicMaterial({ color: 0xff8585, transparent: true, opacity: 0.035, depthWrite: false });
redZone.position.x = 4.65;
courtGroup.add(redZone);

for (let x = -9; x <= 9; x += 1.5) {
  const plank = new THREE.Mesh(
    new THREE.BoxGeometry(0.025, 0.012, 12.55),
    new THREE.MeshStandardMaterial({ color: 0xb8794f, roughness: 0.8 })
  );
  plank.position.set(x, 0.031, 0);
  courtGroup.add(plank);
}

const addCourtLine = (width, depth, x, z) => {
  const line = new THREE.Mesh(
    new THREE.BoxGeometry(width, 0.035, depth),
    new THREE.MeshStandardMaterial({ color: 0xf9fbf4, roughness: 0.5 })
  );
  line.position.set(x, 0.06, z);
  courtGroup.add(line);
};

addCourtLine(18.6, 0.12, 0, 6.3);
addCourtLine(18.6, 0.12, 0, -6.3);
addCourtLine(0.12, 12.6, 9.3, 0);
addCourtLine(0.12, 12.6, -9.3, 0);
addCourtLine(0.12, 12.6, 3.7, 0);
addCourtLine(0.12, 12.6, -3.7, 0);

const courtOuter = new THREE.LineSegments(
  new THREE.EdgesGeometry(new THREE.BoxGeometry(24, 0.1, 16)),
  new THREE.LineBasicMaterial({ color: 0x744833 })
);
courtOuter.position.y = 0.04;
courtGroup.add(courtOuter);

const centerLine = new THREE.Mesh(
  new THREE.BoxGeometry(0.14, 0.055, 12.6),
  new THREE.MeshStandardMaterial({ color: 0xf2f7ff })
);
centerLine.position.set(0, 0.08, 0);
courtGroup.add(centerLine);

// 館內觀眾席與安全區
const standMaterial = new THREE.MeshStandardMaterial({ color: 0x26384d, roughness: 0.9 });
for (let side = -1; side <= 1; side += 2) {
  for (let row = 0; row < 4; row += 1) {
    const stand = new THREE.Mesh(new THREE.BoxGeometry(24, 0.18, 1.5), standMaterial);
    stand.position.set(0, 0.4 + row * 0.45, side * (9.4 + row * 1.15));
    stand.receiveShadow = true;
    scene.add(stand);
  }
}

const net = new THREE.Mesh(
  new THREE.PlaneGeometry(12.4, 3.9, 28, 9),
  new THREE.MeshStandardMaterial({
    color: 0xe8edf2,
    roughness: 0.9,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.72,
    wireframe: true,
  })
);
net.position.set(0, 2.05, 0);
net.rotation.y = Math.PI / 2;
scene.add(net);

const netTop = new THREE.Mesh(
  new THREE.BoxGeometry(0.55, 0.22, 12.5),
  new THREE.MeshStandardMaterial({ color: 0xf4f1df, roughness: 0.55 })
);
netTop.position.set(0, 4.1, 0);
scene.add(netTop);

for (const z of [-6.25, 6.25]) {
  const post = new THREE.Mesh(
    new THREE.CylinderGeometry(0.09, 0.11, 4.8, 12),
    new THREE.MeshStandardMaterial({ color: 0x607080, metalness: 0.55, roughness: 0.35 })
  );
  post.position.set(0, 2.35, z);
  post.castShadow = true;
  scene.add(post);
}

const keys = {};
const score = { blue: 0, red: 0 };
const gameState = {
  winner: null,
  rallyTeam: null,
  teamTouches: 0,
  previousBallX: 0,
  contactLock: 0,
  lastHitter: null,
  roundPending: false,
  rallyId: 0,
  started: false,
  paused: false,
};
let roundTimer = null;

function setMessage(text) {
  messageEl.textContent = text;
}

function refreshScore() {
  blueScoreEl.textContent = String(score.blue);
  redScoreEl.textContent = String(score.red);
  touchCountEl.textContent = `觸球 ${gameState.teamTouches} / 3`;
  roundCountEl.textContent = `第 ${gameState.rallyId || 1} 回合`;
}

function createAvatar(team, x, z, label = 'player') {
  const group = new THREE.Group();
  const jerseyColor = team === 'blue' ? 0x57bde8 : 0xef6262;
  const darkColor = team === 'blue' ? 0x15385f : 0x5b242b;
  const hairStyle = Number(label.match(/\d+/)?.[0] || 1);
  const blueHair = [0x171e28, 0xd57d43, 0x30271f, 0xe2c66f, 0x343e50, 0x6d2f24];
  const redHair = [0x7a4a32, 0x26283c, 0xb8a14a, 0x4a3028, 0xd36b42, 0x1c2c3e];
  const hairColor = (team === 'blue' ? blueHair : redHair)[(hairStyle - 1) % 6];
  const skin = new THREE.MeshStandardMaterial({ color: 0xf1c7a3, roughness: 0.78 });
  const jerseyMaterial = new THREE.MeshStandardMaterial({
    color: jerseyColor,
    roughness: 0.62,
    metalness: 0.04,
  });

  // 卡通比例：較大頭部與纖細四肢，呈現熱血校園排球漫畫角色感。
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.62, 1.18, 7, 12), jerseyMaterial);
  torso.position.y = 1.62;
  torso.scale.set(1.05, 1, 0.72);
  torso.castShadow = true;
  group.add(torso);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.21, 0.28, 12), skin);
  neck.position.y = 2.55;
  neck.castShadow = true;
  group.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.48, 20, 16), skin);
  head.position.y = 3.02;
  head.scale.set(0.92, 1.08, 0.88);
  head.castShadow = true;
  group.add(head);

  const eyeMaterial = new THREE.MeshBasicMaterial({ color: 0x101827 });
  for (const side of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), eyeMaterial);
    eye.position.set(side * 0.16, 3.05, 0.43);
    eye.scale.set(1, 1.25, 0.35);
    group.add(eye);

    const brow = new THREE.Mesh(
      new THREE.BoxGeometry(0.17, 0.018, 0.025),
      new THREE.MeshBasicMaterial({ color: darkColor })
    );
    brow.position.set(side * 0.16, 3.16, 0.445);
    brow.rotation.z = side * -0.12;
    group.add(brow);
  }

  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.12, 8), skin);
  nose.position.set(0, 2.98, 0.48);
  nose.rotation.x = Math.PI / 2;
  group.add(nose);

  const hair = new THREE.Mesh(
    new THREE.SphereGeometry(0.51, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.58),
    new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.82 })
  );
  hair.position.set(team === 'blue' ? -0.04 : 0.04, 3.2, 0);
  hair.rotation.x = -0.12;
  hair.rotation.z = team === 'blue' ? -0.05 : 0.05;
  hair.castShadow = true;
  group.add(hair);

  for (let i = 0; i < 5; i += 1) {
    const spike = new THREE.Mesh(
      new THREE.ConeGeometry(0.12, 0.42 + (i % 2) * 0.08, 7),
      new THREE.MeshStandardMaterial({ color: hairColor, roughness: 0.82 })
    );
    const angle = -0.75 + i * 0.38;
    spike.position.set(
      Math.sin(angle) * 0.38,
      3.48 + Math.cos(angle) * 0.03,
      0.04 - Math.abs(Math.sin(angle)) * 0.12
    );
    spike.rotation.z = angle * (team === 'blue' ? -0.12 : 0.12);
    spike.castShadow = true;
    group.add(spike);
  }

  const chestBand = new THREE.Mesh(
    new THREE.BoxGeometry(1.16, 0.13, 0.08),
    new THREE.MeshStandardMaterial({ color: darkColor, roughness: 0.65 })
  );
  chestBand.position.set(0, 1.78, 0.47);
  chestBand.castShadow = true;
  group.add(chestBand);

  const shoulderBandMaterial = new THREE.MeshStandardMaterial({
    color: 0xf8fbff,
    roughness: 0.58,
  });
  for (const side of [-1, 1]) {
    const shoulderBand = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.8, 0.08), shoulderBandMaterial);
    shoulderBand.position.set(side * 0.53, 1.68, 0.43);
    shoulderBand.rotation.z = side * -0.12;
    group.add(shoulderBand);
  }

  const emblemCanvas = document.createElement('canvas');
  emblemCanvas.width = 128;
  emblemCanvas.height = 128;
  const emblemContext = emblemCanvas.getContext('2d');
  emblemContext.strokeStyle = '#f8fbff';
  emblemContext.lineWidth = 10;
  emblemContext.beginPath();
  emblemContext.moveTo(22, 82);
  emblemContext.quadraticCurveTo(62, 20, 106, 82);
  emblemContext.moveTo(37, 82);
  emblemContext.quadraticCurveTo(67, 42, 91, 82);
  emblemContext.stroke();
  const emblemTexture = new THREE.CanvasTexture(emblemCanvas);
  const emblem = new THREE.Sprite(new THREE.SpriteMaterial({ map: emblemTexture, transparent: true }));
  emblem.position.set(team === 'blue' ? -0.36 : 0.36, 1.84, 0.53);
  emblem.scale.set(0.42, 0.42, 0.42);
  group.add(emblem);

  const numberCanvas = document.createElement('canvas');
  numberCanvas.width = 128;
  numberCanvas.height = 128;
  const context = numberCanvas.getContext('2d');
  context.fillStyle = '#f8fbff';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.font = '900 82px Arial';
  context.fillText(String(hairStyle), 64, 70);
  const numberTexture = new THREE.CanvasTexture(numberCanvas);
  const numberMark = new THREE.Sprite(new THREE.SpriteMaterial({ map: numberTexture, transparent: true }));
  numberMark.position.set(0, 1.58, 0.51);
  numberMark.scale.set(0.58, 0.58, 0.58);
  group.add(numberMark);

  const cuffMaterial = new THREE.MeshStandardMaterial({ color: 0xf3f7fa, roughness: 0.7 });
  const leftArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.95, 5, 8), jerseyMaterial);
  leftArm.position.set(-0.68, 1.86, 0);
  leftArm.rotation.z = 0.72;
  leftArm.castShadow = true;
  group.add(leftArm);

  const rightArm = leftArm.clone();
  rightArm.position.x = 0.68;
  rightArm.rotation.z = -0.72;
  group.add(rightArm);

  for (const side of [-1, 1]) {
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.16, 10), cuffMaterial);
    cuff.position.set(side * 0.88, 1.29, 0);
    cuff.rotation.z = side * 0.72;
    group.add(cuff);
  }

  const shorts = new THREE.Mesh(
    new THREE.BoxGeometry(1.05, 0.62, 0.76),
    new THREE.MeshStandardMaterial({ color: darkColor, roughness: 0.78 })
  );
  shorts.position.y = 0.82;
  shorts.castShadow = true;
  group.add(shorts);

  const legMaterial = new THREE.MeshStandardMaterial({ color: 0x34485d, roughness: 0.88 });
  const leftLeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.88, 5, 8), legMaterial);
  leftLeg.position.set(-0.22, 0.38, 0);
  leftLeg.castShadow = true;
  group.add(leftLeg);

  const rightLeg = leftLeg.clone();
  rightLeg.position.x = 0.22;
  group.add(rightLeg);

  const kneePadMaterial = new THREE.MeshStandardMaterial({ color: 0xe7edf3, roughness: 0.62 });
  for (const side of [-1, 1]) {
    const kneePad = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 8), kneePadMaterial);
    kneePad.position.set(side * 0.22, 0.58, -0.18);
    kneePad.scale.set(0.82, 1, 0.48);
    group.add(kneePad);
  }

  const controlRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.82, 0.035, 8, 32),
    new THREE.MeshBasicMaterial({ color: 0xffdf75, transparent: true, opacity: 0.95 })
  );
  controlRing.rotation.x = Math.PI / 2;
  controlRing.position.y = 0.06;
  controlRing.visible = false;
  group.add(controlRing);

  group.userData = {
    team,
    label,
    isJumping: false,
    jumpVelocity: 0,
    hitCooldown: 0,
    lastMove: new THREE.Vector3(0, 0, 1),
    swingTime: 0,
    home: new THREE.Vector3(x, 0, z),
    isControlled: false,
    controlRing,
  };

  scene.add(group);
  return group;
}

function createTeam(teamName, side) {
  const formation = [
    [7.5, 0],
    [4.5, 2.7],
    [4.5, -2.7],
    [9.5, 5],
    [9.5, -5],
    [10.8, 0],
  ];

  const members = formation.map((pos, index) => {
    const x = side * pos[0];
    const z = pos[1];
    const member = createAvatar(teamName, x, z, `${teamName}-${index + 1}`);
    member.userData.home.set(x, 0, z);
    if (teamName === 'blue' && index === 0) {
      member.userData.isControlled = true;
    }
    return member;
  });

  return members;
}

const blueTeam = createTeam('blue', -1);
const redTeam = createTeam('red', 1);
let player = blueTeam[0];
player.userData.controlRing.visible = true;
const ball = createBall();

function createBall() {
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.35, 24, 24),
    new THREE.MeshStandardMaterial({
      color: 0xf6f7fb,
      roughness: 0.35,
      metalness: 0.18,
      emissive: 0x606d85,
      emissiveIntensity: 0.12,
    })
  );
  mesh.position.set(0, 3.5, 0);
  mesh.castShadow = true;
  const seamMaterial = new THREE.MeshStandardMaterial({
    color: 0x76869a,
    roughness: 0.5,
  });
  const seamA = new THREE.Mesh(new THREE.TorusGeometry(0.355, 0.012, 6, 32), seamMaterial);
  seamA.rotation.x = Math.PI / 2;
  mesh.add(seamA);
  const seamB = seamA.clone();
  seamB.rotation.y = Math.PI / 2;
  mesh.add(seamB);
  return {
    mesh,
    velocity: new THREE.Vector3(0, 0, 0),
    lastTouch: null,
  };
}

function startRound() {
  if (gameState.winner) {
    return;
  }

  const serveToBlue = Math.random() > 0.5;
  gameState.rallyId += 1;
  for (const team of [blueTeam, redTeam]) {
    team.forEach((member) => {
      member.position.copy(member.userData.home);
      member.position.y = 0;
      member.userData.isJumping = false;
      member.userData.jumpVelocity = 0;
      member.userData.hitCooldown = 0;
    });
  }

  ball.mesh.position.set(serveToBlue ? -8.5 : 8.5, 3.8, 0);
  ball.velocity.set(serveToBlue ? 7.5 : -7.5, 8.5, (Math.random() - 0.5) * 1.6);
  gameState.rallyTeam = null;
  gameState.teamTouches = 0;
  gameState.contactLock = 0;
  gameState.lastHitter = null;
  gameState.roundPending = false;
  gameState.previousBallX = ball.mesh.position.x;
  ball.lastTouch = null;
  refreshScore();
  setMessage(serveToBlue ? '藍隊發球，紅隊接球！' : '紅隊發球，藍隊接球！');
}

function jump(character) {
  if (character.position.y < 0.15) {
    character.userData.isJumping = true;
    character.userData.jumpVelocity = 6.5;
  }
}

function applyVerticalMotion(character, dt) {
  if (character.userData.isJumping) {
    character.position.y += character.userData.jumpVelocity * dt;
    character.userData.jumpVelocity -= 16 * dt;

    if (character.position.y <= 0) {
      character.position.y = 0;
      character.userData.isJumping = false;
      character.userData.jumpVelocity = 0;
    }
  }

  character.userData.swingTime = Math.max(0, character.userData.swingTime - dt);
  if (character.userData.swingTime > 0) {
    const swing = Math.sin((1 - character.userData.swingTime) * Math.PI * 2) * 0.7;
    character.rotation.z = swing;
  } else {
    character.rotation.z = 0;
  }
}

function handlePlayerInput(dt) {
  const moveX = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
  const moveZ = (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0);

  const direction = new THREE.Vector3(moveX, 0, moveZ);
  if (direction.lengthSq() > 0) {
    direction.normalize();
    player.position.x += direction.x * 7.5 * dt;
    player.position.z += direction.z * 7.5 * dt;
    player.userData.lastMove.copy(direction);
    player.rotation.y = Math.atan2(direction.x, direction.z);
  }

  player.position.x = THREE.MathUtils.clamp(player.position.x, -10.8, -0.9);
  player.position.z = THREE.MathUtils.clamp(player.position.z, -6.5, 6.5);

  if (keys.Space) {
    jump(player);
  }

  player.userData.hitCooldown = Math.max(0, player.userData.hitCooldown - dt);
  applyVerticalMotion(player, dt);
}

function updateTeamFormation(teamMembers, side, dt) {
  const ballOnSide = ball.mesh.position.x * side > 0;
  const chaser = ballOnSide
    ? teamMembers
        .filter((member) => !member.userData.isControlled)
        .reduce((nearest, member) => {
          if (!nearest) return member;
          return member.position.distanceToSquared(ball.mesh.position) <
            nearest.position.distanceToSquared(ball.mesh.position)
            ? member
            : nearest;
        }, null)
    : null;

  teamMembers.forEach((member) => {
    if (member.userData.isControlled) {
      return;
    }

    let targetX = member.userData.home.x;
    let targetZ = member.userData.home.z;
    if (member === chaser) {
      targetX = THREE.MathUtils.clamp(
        ball.mesh.position.x - side * 0.9,
        side === -1 ? -10.6 : 0.9,
        side === -1 ? -0.9 : 10.6
      );
      targetZ = THREE.MathUtils.clamp(ball.mesh.position.z, -6, 6);
    }

    const speed = member === chaser ? 6 : 2.5;
    member.position.x += (targetX - member.position.x) * dt * speed;
    member.position.z += (targetZ - member.position.z) * dt * speed;
    if (member === chaser && ball.mesh.position.y > 3.2) {
      jump(member);
    }

    const direction = new THREE.Vector3(ball.mesh.position.x - member.position.x, 0, ball.mesh.position.z - member.position.z);
    if (direction.lengthSq() > 0.05) {
      direction.normalize();
      member.rotation.y = Math.atan2(direction.x, direction.z);
    }

    applyVerticalMotion(member, dt);
  });
}

function triggerHit(character, team) {
  if (
    gameState.winner ||
    gameState.contactLock > 0 ||
    (gameState.rallyTeam && gameState.rallyTeam !== team) ||
    gameState.teamTouches >= 3 ||
    character.userData.hitCooldown > 0 ||
    gameState.lastHitter === character
  ) {
    return;
  }

  gameState.rallyTeam = team;
  gameState.teamTouches += 1;
  gameState.lastHitter = character;
  gameState.contactLock = 0.18;
  character.userData.hitCooldown = 0.18;
  ball.lastTouch = team;
  character.userData.swingTime = 0.25;

  const side = team === 'blue' ? -1 : 1;
  const touch = gameState.teamTouches;
  spawnHitEffect(ball.mesh.position, team);
  playTone(touch === 3 ? 220 : touch === 2 ? 330 : 440, touch === 3 ? 0.12 : 0.08, 0.06, touch === 3 ? 'square' : 'sine');

  let targetX;
  let targetZ;
  let targetY;

  if (touch === 1) {
    targetX = side * 4.5;
    targetZ = THREE.MathUtils.clamp(character.position.z * 0.55, -3.5, 3.5);
    targetY = 3.8;
    setMessage(team === 'blue' ? '藍隊一傳！' : '紅隊一傳！');
  } else if (touch === 2) {
    targetX = side * 1.4;
    targetZ = THREE.MathUtils.clamp(ball.mesh.position.z + (Math.random() - 0.5) * 1.5, -3.5, 3.5);
    targetY = 4.2;
    setMessage(team === 'blue' ? '藍隊二傳！準備扣球！' : '紅隊二傳！');
  } else {
    targetX = -side * 8.5;
    targetZ = (Math.random() - 0.5) * 9;
    targetY = 5.2;
    setMessage(team === 'blue' ? '藍隊扣殺！' : '紅隊扣殺！');
  }

  const flightTime = THREE.MathUtils.clamp(
    Math.hypot(targetX - ball.mesh.position.x, targetZ - ball.mesh.position.z) / 8.5,
    0.85,
    1.45
  );
  ball.velocity.set(
    (targetX - ball.mesh.position.x) / flightTime,
    (targetY - ball.mesh.position.y + 5.5 * flightTime * flightTime) / flightTime,
    (targetZ - ball.mesh.position.z) / flightTime
  );
  refreshScore();
  if (touch < 3) {
    scheduleAITouch(team, touch, gameState.rallyId);
  }
}

function scheduleAITouch(teamName, completedTouches, rallyId) {
  window.setTimeout(() => {
    if (
      gameState.winner ||
      gameState.roundPending ||
      gameState.rallyId !== rallyId ||
      gameState.rallyTeam !== teamName ||
      gameState.teamTouches !== completedTouches
    ) {
      return;
    }

    const team = teamName === 'blue' ? blueTeam : redTeam;
    const hitter = team
      .filter((member) => !member.userData.isControlled && member !== gameState.lastHitter)
      .sort((a, b) => a.position.distanceToSquared(ball.mesh.position) - b.position.distanceToSquared(ball.mesh.position))[0];
    if (hitter) {
      triggerHit(hitter, teamName);
    }
  }, 250);
}

function handleBallContact(dt) {
  gameState.contactLock = Math.max(0, gameState.contactLock - dt);
  if (gameState.contactLock > 0 || gameState.winner) {
    return;
  }

  const teamName = ball.mesh.position.x < 0 ? 'blue' : 'red';
  const team = teamName === 'blue' ? blueTeam : redTeam;
  if (gameState.rallyTeam && gameState.rallyTeam !== teamName) {
    return;
  }

  let closestMember = null;
  let closestDistance = Infinity;
  team.forEach((member) => {
    if (member.userData.isControlled && !keys.KeyJ) {
      return;
    }
    const distance = Math.hypot(
      ball.mesh.position.x - member.position.x,
      ball.mesh.position.z - member.position.z
    );
    if (distance < closestDistance) {
      closestMember = member;
      closestDistance = distance;
    }
  });

  if (
    closestMember &&
    closestDistance < (closestMember.userData.isControlled ? 1.45 : 3.2) &&
    ball.mesh.position.y < closestMember.position.y + 4.8 &&
    (!closestMember.userData.isControlled || keys.KeyJ)
  ) {
    if (gameState.teamTouches >= 3) {
      awardPoint(teamName === 'blue' ? 'red' : 'blue');
    } else {
      triggerHit(closestMember, teamName);
    }
  }
}

function updateBall(dt) {
  if (gameState.winner || gameState.roundPending) {
    return;
  }

  gameState.previousBallX = ball.mesh.position.x;
  ball.mesh.position.addScaledVector(ball.velocity, dt);
  ball.velocity.y -= 11 * dt;

  const crossedNet = (gameState.previousBallX <= 0 && ball.mesh.position.x > 0) ||
    (gameState.previousBallX >= 0 && ball.mesh.position.x < 0);
  if (crossedNet) {
    if (ball.mesh.position.y < 4.55) {
      const pointWinner = gameState.rallyTeam
        ? (gameState.rallyTeam === 'blue' ? 'red' : 'blue')
        : (ball.velocity.x > 0 ? 'red' : 'blue');
      awardPoint(pointWinner);
      return;
    }

    if (!gameState.rallyTeam) {
      gameState.rallyTeam = ball.mesh.position.x < 0 ? 'blue' : 'red';
      gameState.teamTouches = 0;
      setMessage(gameState.rallyTeam === 'blue' ? '藍隊接球！一傳、二傳、扣球！' : '紅隊接球！');
      refreshScore();
    } else if (gameState.teamTouches === 3) {
      gameState.rallyTeam = ball.mesh.position.x < 0 ? 'blue' : 'red';
      gameState.teamTouches = 0;
      gameState.lastHitter = null;
      setMessage(gameState.rallyTeam === 'blue' ? '藍隊接球！' : '紅隊接球！一傳、二傳、扣球！');
      refreshScore();
    } else {
      awardPoint(gameState.rallyTeam === 'blue' ? 'red' : 'blue');
      return;
    }
  }

  if (ball.mesh.position.y <= 0.35) {
    awardPoint(ball.mesh.position.x < 0 ? 'red' : 'blue');
    return;
  }

  if (ball.mesh.position.x < -11.5 || ball.mesh.position.x > 11.5 || Math.abs(ball.mesh.position.z) > 7.8) {
    awardPoint(ball.mesh.position.x < 0 ? 'red' : 'blue');
    return;
  }

  handleBallContact(dt);
}

function awardPoint(side) {
  if (gameState.winner) {
    return;
  }

  if (side === 'blue') score.blue += 1;
  else score.red += 1;
  gameState.rallyTeam = null;
  gameState.teamTouches = 0;
  gameState.lastHitter = null;
  gameState.roundPending = true;
  gameState.contactLock = 0;
  gameState.rallyId += 1;
  refreshScore();
  playTone(side === 'blue' ? 520 : 180, 0.22, 0.08, 'triangle');
  if (score.blue >= 5 || score.red >= 5) {
    gameState.winner = score.blue > score.red ? 'blue' : 'red';
    const winnerText = gameState.winner === 'blue' ? '藍隊勝出！' : '紅隊勝出！';
    setMessage(`${winnerText}按 R 重置`);
    overlayTag.textContent = '比賽結束';
    overlayTitle.textContent = winnerText;
    overlayText.textContent = `最終比分藍 ${score.blue} ： ${score.red} 紅。再來一場吧！`;
    overlayButton.textContent = '重新比賽';
    gameOverlay.classList.remove('hidden');
    playTone(gameState.winner === 'blue' ? 660 : 150, 0.5, 0.09, 'triangle');
    return;
  }

  setMessage(side === 'blue' ? '藍隊得分！' : '紅隊得分！');
  roundTimer = window.setTimeout(startRound, 850);
}

function updateCamera() {
  const desiredX = THREE.MathUtils.clamp(player.position.x * 0.6, -4, 4);
  camera.position.x += (desiredX - camera.position.x) * 0.07;
  camera.position.y += (13 - camera.position.y) * 0.08;
  camera.position.z += (18 - camera.position.z) * 0.08;
  camera.lookAt(player.position.x * 0.65, 1.5, 0);
}

function tick() {
  const dt = Math.min(0.033, clock.getDelta());

  updateHitEffects(dt);
  if (gameState.started && !gameState.paused) {
    handlePlayerInput(dt);
    updateTeamFormation(blueTeam, -1, dt);
    updateTeamFormation(redTeam, 1, dt);
    updateBall(dt);
  }
  updateCamera();

  renderer.render(scene, camera);
  requestAnimationFrame(tick);
}

window.addEventListener('keydown', (event) => {
  if (event.code === 'Space') {
    event.preventDefault();
  }
  keys[event.code] = true;
});

window.addEventListener('keyup', (event) => {
  keys[event.code] = false;
});

window.addEventListener('keydown', (event) => {
  if (event.code === 'KeyR') {
    resetMatch();
  }
  if (event.code === 'KeyP' || event.code === 'Escape') {
    event.preventDefault();
    if (!event.repeat) {
      togglePause();
    }
  }
});

for (const banner of [
  { text: '飛翔吧', color: '#55bde8', z: 14.2 },
  { text: '燃燒吧', color: '#ef6262', z: -14.2 },
]) {
  const bannerCanvas = document.createElement('canvas');
  bannerCanvas.width = 512;
  bannerCanvas.height = 128;
  const context = bannerCanvas.getContext('2d');
  context.fillStyle = 'rgba(9, 24, 42, 0.82)';
  context.fillRect(0, 16, 512, 96);
  context.strokeStyle = banner.color;
  context.lineWidth = 8;
  context.strokeRect(8, 24, 496, 80);
  context.fillStyle = '#fff7df';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.font = '900 58px Microsoft JhengHei, sans-serif';
  context.fillText(banner.text, 256, 64);
  const bannerTexture = new THREE.CanvasTexture(bannerCanvas);
  const bannerMesh = new THREE.Sprite(new THREE.SpriteMaterial({ map: bannerTexture, transparent: true }));
  bannerMesh.position.set(0, 5.2, banner.z);
  bannerMesh.scale.set(8.5, 2.1, 1);
  scene.add(bannerMesh);
}

function switchPlayer() {
  if (gameState.winner) {
    return;
  }

  const currentIndex = blueTeam.indexOf(player);
  const nextIndex = (currentIndex + 1) % blueTeam.length;

  blueTeam.forEach((member) => {
    member.userData.isControlled = false;
    member.userData.controlRing.visible = false;
  });

  player = blueTeam[nextIndex];
  player.userData.isControlled = true;
  player.userData.controlRing.visible = true;
  setMessage(`切換至藍隊 ${nextIndex + 1} 號球員！`);
}

window.addEventListener('keydown', (event) => {
  if (event.code === 'Tab') {
    event.preventDefault();
    if (!event.repeat) {
      switchPlayer();
    }
  }
});

const clock = new THREE.Clock();

let audioContext = null;
const hitParticles = [];

function playTone(frequency, duration = 0.08, volume = 0.055, type = 'sine') {
  try {
    audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
    gain.gain.setValueAtTime(volume, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start();
    oscillator.stop(audioContext.currentTime + duration);
  } catch (error) {
    // 部分瀏覽器未允許音效時，不影響遊戲進行。
  }
}

function spawnHitEffect(position, team) {
  const color = team === 'blue' ? 0x72dcff : 0xff8585;
  for (let i = 0; i < 10; i += 1) {
    const particle = new THREE.Mesh(
      new THREE.SphereGeometry(0.035 + Math.random() * 0.035, 6, 6),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9 })
    );
    particle.position.copy(position);
    particle.userData.velocity = new THREE.Vector3(
      (Math.random() - 0.5) * 4,
      1.5 + Math.random() * 3,
      (Math.random() - 0.5) * 4
    );
    particle.userData.life = 0.45;
    scene.add(particle);
    hitParticles.push(particle);
  }
}

function updateHitEffects(dt) {
  for (let i = hitParticles.length - 1; i >= 0; i -= 1) {
    const particle = hitParticles[i];
    particle.userData.life -= dt;
    particle.position.addScaledVector(particle.userData.velocity, dt);
    particle.userData.velocity.y -= 6 * dt;
    particle.material.opacity = Math.max(0, particle.userData.life / 0.45);
    if (particle.userData.life <= 0) {
      scene.remove(particle);
      particle.geometry.dispose();
      particle.material.dispose();
      hitParticles.splice(i, 1);
    }
  }
}

function showPauseOverlay() {
  overlayTag.textContent = '比賽暫停';
  overlayTitle.textContent = '休息一下';
  overlayText.textContent = '按下繼續比賽，或按 P 返回場上。';
  overlayButton.textContent = '繼續比賽';
  gameOverlay.classList.remove('hidden');
}

function togglePause() {
  if (!gameState.started || gameState.winner) {
    return;
  }
  gameState.paused = !gameState.paused;
  if (gameState.paused) {
    showPauseOverlay();
  } else {
    gameOverlay.classList.add('hidden');
  }
}

function resetMatch() {
  window.clearTimeout(roundTimer);
  score.blue = 0;
  score.red = 0;
  gameState.winner = null;
  gameState.rallyId = 0;
  gameState.started = true;
  gameState.paused = false;
  gameOverlay.classList.add('hidden');
  refreshScore();
  startRound();
  playTone(440, 0.12, 0.06, 'triangle');
}

overlayButton.addEventListener('click', () => {
  if (gameState.winner) {
    resetMatch();
  } else if (gameState.paused) {
    togglePause();
  } else if (!gameState.started) {
    gameState.started = true;
    gameOverlay.classList.add('hidden');
    refreshScore();
    startRound();
    playTone(480, 0.15, 0.07, 'triangle');
  }
});

refreshScore();
requestAnimationFrame(tick);

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, window.innerWidth < 780 ? 1.5 : 2));
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden && gameState.started && !gameState.winner && !gameState.paused) {
    togglePause();
  }
});

function bindMobileControls() {
  document.querySelectorAll('[data-key]').forEach((button) => {
    const key = button.dataset.key;

    const press = (event) => {
      event.preventDefault();
      button.classList.add('active');
      if (key === 'Tab') {
        switchPlayer();
      } else if (key === 'KeyJ') {
        keys.KeyJ = true;
        window.setTimeout(() => { keys.KeyJ = false; }, 120);
      } else {
        keys[key] = true;
      }
    };

    const release = (event) => {
      event.preventDefault();
      button.classList.remove('active');
      if (key !== 'Tab' && key !== 'KeyJ') {
        keys[key] = false;
      }
    };

    button.addEventListener('pointerdown', press);
    button.addEventListener('pointerup', release);
    button.addEventListener('pointercancel', release);
    button.addEventListener('pointerleave', (event) => {
      if (event.buttons === 0) {
        release(event);
      }
    });
  });
}

bindMobileControls();
