import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const canvas = document.querySelector('#gameCanvas');
const blueScoreEl = document.querySelector('#blueScore');
const redScoreEl = document.querySelector('#redScore');
const messageEl = document.querySelector('#message');
const touchCountEl = document.querySelector('#touchCount');

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x7ec9ec);
scene.fog = new THREE.Fog(0x7ec9ec, 18, 70);

const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 200);
camera.position.set(0, 13, 18);

const hemiLight = new THREE.HemisphereLight(0xe8f9ff, 0x1d2c3e, 1.35);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight(0xffffff, 1.2);
sunLight.position.set(8, 18, 10);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(2048, 2048);
sunLight.shadow.camera.left = -30;
sunLight.shadow.camera.right = 30;
sunLight.shadow.camera.top = 30;
sunLight.shadow.camera.bottom = -30;
scene.add(sunLight);

const courtGroup = new THREE.Group();
scene.add(courtGroup);

const court = new THREE.Mesh(
  new THREE.BoxGeometry(24, 0.4, 16),
  new THREE.MeshStandardMaterial({ color: 0x1abf7e, roughness: 0.78, metalness: 0.12 })
);
court.receiveShadow = true;
court.position.y = -0.2;
courtGroup.add(court);

const courtOuter = new THREE.LineSegments(
  new THREE.EdgesGeometry(new THREE.BoxGeometry(24, 0.1, 16)),
  new THREE.LineBasicMaterial({ color: 0xf2f7ff })
);
courtOuter.position.y = 0.04;
courtGroup.add(courtOuter);

const centerLine = new THREE.Mesh(
  new THREE.BoxGeometry(0.15, 0.05, 16),
  new THREE.MeshStandardMaterial({ color: 0xf2f7ff })
);
centerLine.position.set(0, 0.08, 0);
courtGroup.add(centerLine);

const net = new THREE.Mesh(
  new THREE.BoxGeometry(0.2, 4, 12),
  new THREE.MeshStandardMaterial({ color: 0xf8f3df, roughness: 0.8, metalness: 0.1 })
);
net.position.set(0, 2, 0);
scene.add(net);

const netTop = new THREE.Mesh(
  new THREE.BoxGeometry(0.7, 0.25, 12.5),
  new THREE.MeshStandardMaterial({ color: 0x94a3b8 })
);
netTop.position.set(0, 4.1, 0);
scene.add(netTop);

const skyGlow = new THREE.Mesh(
  new THREE.SphereGeometry(50, 32, 32),
  new THREE.MeshBasicMaterial({ color: 0x97d4ff, side: THREE.BackSide })
);
scene.add(skyGlow);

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
};
let roundTimer = null;

function setMessage(text) {
  messageEl.textContent = text;
}

function refreshScore() {
  blueScoreEl.textContent = String(score.blue);
  redScoreEl.textContent = String(score.red);
  touchCountEl.textContent = `觸球 ${gameState.teamTouches} / 3`;
}

function createAvatar(team, x, z, label = 'player') {
  const group = new THREE.Group();
  const skin = new THREE.MeshStandardMaterial({ color: 0xf5d0a6, roughness: 0.8 });
  const jerseyMaterial = new THREE.MeshStandardMaterial({
    color: team === 'blue' ? 0x4ecbff : 0xff7575,
    roughness: 0.7,
    metalness: 0.08,
  });

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.58, 1.5, 6, 12), jerseyMaterial);
  torso.position.y = 1.55;
  torso.castShadow = true;
  group.add(torso);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 16), skin);
  head.position.y = 2.95;
  head.castShadow = true;
  group.add(head);

  const leftArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 1, 5, 8), jerseyMaterial);
  leftArm.position.set(-0.62, 1.9, 0);
  leftArm.rotation.z = 0.8;
  leftArm.castShadow = true;
  group.add(leftArm);

  const rightArm = leftArm.clone();
  rightArm.position.x = 0.62;
  rightArm.rotation.z = -0.8;
  group.add(rightArm);

  const leftLeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 1.2, 5, 8), new THREE.MeshStandardMaterial({ color: 0x233548, roughness: 0.9 }));
  leftLeg.position.set(-0.2, 0.65, 0);
  leftLeg.castShadow = true;
  group.add(leftLeg);

  const rightLeg = leftLeg.clone();
  rightLeg.position.x = 0.2;
  group.add(rightLeg);

  group.position.set(x, 0, z);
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
const player = blueTeam[0];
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
  scene.add(mesh);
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
  if (score.blue >= 5 || score.red >= 5) {
    gameState.winner = score.blue > score.red ? 'blue' : 'red';
    setMessage(gameState.winner === 'blue' ? '藍隊勝出！按 R 重置' : '紅隊勝出！按 R 重置');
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

  handlePlayerInput(dt);
  updateTeamFormation(blueTeam, -1, dt);
  updateTeamFormation(redTeam, 1, dt);
  updateBall(dt);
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
    window.clearTimeout(roundTimer);
    score.blue = 0;
    score.red = 0;
    gameState.winner = null;
    refreshScore();
    startRound();
  }
});

refreshScore();
startRound();
requestAnimationFrame(tick);

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

const clock = new THREE.Clock();
