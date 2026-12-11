import * as THREE from 'three';

// ORBITAL Prototype 0.2 — first-person combat test.
const canvas = document.querySelector('#scene');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x91b6c5);
scene.fog = new THREE.Fog(0x91b6c5, 48, 185);

const camera = new THREE.PerspectiveCamera(74, innerWidth / innerHeight, 0.08, 240);
camera.rotation.order = 'YXZ';
scene.add(camera);

const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = false;
renderer.outputColorSpace = THREE.SRGBColorSpace;

scene.add(new THREE.HemisphereLight(0xdaf4ff, 0x45545a, 2.0));
const sun = new THREE.DirectionalLight(0xffe5c2, 2.1);
sun.position.set(-35, 65, 25);
scene.add(sun);

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(220, 220),
  new THREE.MeshStandardMaterial({ color: 0x667e70, roughness: 1 })
);
ground.rotation.x = -Math.PI / 2;
ground.position.y = -0.05;
scene.add(ground);

const grid = new THREE.GridHelper(220, 44, 0x9db8a8, 0x789487);
grid.position.y = 0.015;
scene.add(grid);

function addRock(x, z, scale) {
  const rock = new THREE.Mesh(
    new THREE.DodecahedronGeometry(1, 0),
    new THREE.MeshStandardMaterial({ color: 0x65747a, roughness: 1 })
  );
  rock.position.set(x, 0.65 * scale, z);
  rock.scale.set(1.2 * scale, 0.8 * scale, scale);
  rock.rotation.set(Math.random(), Math.random(), Math.random());
  scene.add(rock);
}
for (let i = 0; i < 55; i++) {
  const angle = Math.random() * Math.PI * 2;
  const radius = 12 + Math.random() * 85;
  addRock(Math.cos(angle) * radius, Math.sin(angle) * radius, 0.4 + Math.random() * 1.8);
}

// A distant landmark provides orientation in the open test field.
const tower = new THREE.Group();
const towerBody = new THREE.Mesh(
  new THREE.BoxGeometry(7, 24, 7),
  new THREE.MeshStandardMaterial({ color: 0x334e59, metalness: 0.35, roughness: 0.7 })
);
towerBody.position.y = 12;
tower.add(towerBody);
const towerRing = new THREE.Mesh(
  new THREE.TorusGeometry(7, 0.45, 8, 32),
  new THREE.MeshStandardMaterial({ color: 0x9debdc, emissive: 0x245d55 })
);
towerRing.position.y = 18;
towerRing.rotation.x = Math.PI / 2;
tower.add(towerRing);
tower.position.set(0, 0, -72);
scene.add(tower);

// First-person arms and an original low-poly energy sidearm.
const viewModel = new THREE.Group();
camera.add(viewModel);
const sleeveMat = new THREE.MeshStandardMaterial({ color: 0x263f50, roughness: 0.82 });
const armorMat = new THREE.MeshStandardMaterial({ color: 0x526f7c, metalness: 0.25, roughness: 0.55 });
const gloveMat = new THREE.MeshStandardMaterial({ color: 0x18262e, metalness: 0.12, roughness: 0.7 });
const glowMat = new THREE.MeshStandardMaterial({ color: 0x8fffe3, emissive: 0x36bda4, emissiveIntensity: 1.7, roughness: 0.3 });

function addArmSegment(parent, start, end, radius, material) {
  const a = new THREE.Vector3(...start);
  const b = new THREE.Vector3(...end);
  const direction = b.clone().sub(a);
  const length = direction.length();
  const mesh = new THREE.Mesh(
    new THREE.CapsuleGeometry(radius, Math.max(0.02, length - radius * 2), 4, 8),
    material
  );
  mesh.position.copy(a).add(b).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
  parent.add(mesh);
  return mesh;
}
function addGlove(parent, position, scale) {
  const palm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.12, 0.19), gloveMat);
  palm.position.set(...position);
  palm.scale.setScalar(scale);
  parent.add(palm);
  const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.085, 0.025, 6, 10), armorMat);
  cuff.position.set(position[0], position[1] + 0.045, position[2] + 0.04);
  cuff.rotation.x = Math.PI / 2;
  parent.add(cuff);
}
addArmSegment(viewModel, [-0.58, -0.43, -0.58], [-0.29, -0.63, -1.02], 0.115, sleeveMat);
addArmSegment(viewModel, [-0.29, -0.63, -1.02], [-0.23, -0.60, -1.12], 0.083, armorMat);
addGlove(viewModel, [-0.22, -0.61, -1.16], 0.9);
addArmSegment(viewModel, [0.58, -0.45, -0.56], [0.48, -0.61, -0.98], 0.12, sleeveMat);
addArmSegment(viewModel, [0.48, -0.61, -0.98], [0.49, -0.57, -1.12], 0.085, armorMat);
addGlove(viewModel, [0.48, -0.59, -1.13], 0.92);

const weapon = new THREE.Group();
weapon.position.set(0.48, -0.54, -0.97);
viewModel.add(weapon);
const weaponDark = new THREE.MeshStandardMaterial({ color: 0x172630, metalness: 0.62, roughness: 0.34 });
const weaponMetal = new THREE.MeshStandardMaterial({ color: 0x718d99, metalness: 0.72, roughness: 0.3 });
const weaponBody = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.15, 0.42), weaponDark);
weaponBody.position.set(0, 0.025, -0.12);
weapon.add(weaponBody);
const weaponTop = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.055, 0.32), weaponMetal);
weaponTop.position.set(0, 0.115, -0.11);
weapon.add(weaponTop);
const weaponGrip = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.23, 0.14), weaponDark);
weaponGrip.position.set(0, -0.14, 0.015);
weaponGrip.rotation.x = -0.18;
weapon.add(weaponGrip);
const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.047, 0.055, 0.2, 8), weaponMetal);
barrel.rotation.x = Math.PI / 2;
barrel.position.set(0, 0.025, -0.39);
weapon.add(barrel);
const energyCell = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.035, 0.17), glowMat);
energyCell.position.set(0, 0.105, -0.1);
weapon.add(energyCell);
const muzzleFlash = new THREE.Mesh(
  new THREE.ConeGeometry(0.075, 0.24, 8),
  new THREE.MeshBasicMaterial({ color: 0xc7fff0, transparent: true, opacity: 0.95 })
);
muzzleFlash.rotation.x = -Math.PI / 2;
muzzleFlash.position.set(0, 0.025, -0.54);
muzzleFlash.visible = false;
weapon.add(muzzleFlash);
const muzzleLight = new THREE.PointLight(0x8fffe3, 0, 3.5);
muzzleLight.position.set(0, 0.025, -0.52);
weapon.add(muzzleLight);

// Hostile humanoid training unit.
const enemy = new THREE.Group();
const enemyCoreMat = new THREE.MeshStandardMaterial({ color: 0x9c5549, roughness: 0.78, emissive: 0x000000 });
const enemyArmorMat = new THREE.MeshStandardMaterial({ color: 0x394b54, metalness: 0.24, roughness: 0.65 });
const enemyEyeMat = new THREE.MeshBasicMaterial({ color: 0xffc18c });
const enemyTorso = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 0.68, 4, 8), enemyCoreMat);
enemyTorso.position.y = 1.12;
enemy.add(enemyTorso);
const enemyHead = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), enemyArmorMat);
enemyHead.position.y = 1.83;
enemy.add(enemyHead);
const enemyFace = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.065, 0.05), enemyEyeMat);
enemyFace.position.set(0, 1.84, -0.235);
enemy.add(enemyFace);
const enemyLeftArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.55, 4, 7), enemyArmorMat);
enemyLeftArm.position.set(-0.43, 1.12, 0);
enemyLeftArm.rotation.z = -0.22;
enemy.add(enemyLeftArm);
const enemyRightArm = enemyLeftArm.clone();
enemyRightArm.position.x = 0.43;
enemyRightArm.rotation.z = 0.22;
enemy.add(enemyRightArm);
const enemyLeftLeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.58, 4, 7), enemyArmorMat);
enemyLeftLeg.position.set(-0.19, 0.43, 0);
enemy.add(enemyLeftLeg);
const enemyRightLeg = enemyLeftLeg.clone();
enemyRightLeg.position.x = 0.19;
enemy.add(enemyRightLeg);
enemy.position.set(0, 0, -18);
scene.add(enemy);

const player = {
  position: new THREE.Vector3(0, 0, 4),
  velocityY: 0,
  yaw: 0,
  pitch: 0,
  hp: 100,
  onGround: true
};
const keys = new Set();
const mobileInput = { x: 0, y: 0 };
const raycaster = new THREE.Raycaster();
const clock = new THREE.Clock();
const effects = [];
const hpText = document.querySelector('#hpText');
const hpFill = document.querySelector('#hpFill');
const enemyHpText = document.querySelector('#enemyHpText');
const enemyHpFill = document.querySelector('#enemyHpFill');
const message = document.querySelector('#message');
const hitMarker = document.querySelector('#hitMarker');
const damageFlash = document.querySelector('#damageFlash');

let started = false;
let enemyHP = 100;
let enemyAlive = true;
let lastFire = 0;
let nextEnemyAttack = 0;
let recoil = 0;
let muzzleTimer = 0;
let hitMarkerTimer = 0;
let damageFlashTimer = 0;
let playerInvulnerableUntil = 0;
let enemyHitFlash = 0;
let gaitTime = 0;
let audioContext = null;

function updatePlayerHP() {
  hpText.textContent = Math.ceil(player.hp) + ' / 100';
  hpFill.style.width = player.hp + '%';
}
function updateEnemyHP() {
  enemyHpText.textContent = enemyHP + ' / 100';
  enemyHpFill.style.width = enemyHP + '%';
}
function setMessage(text) {
  message.textContent = text;
}
function getAudioContext() {
  if (!audioContext) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) audioContext = new AudioContextClass();
  }
  if (audioContext?.state === 'suspended') audioContext.resume();
  return audioContext;
}
function tone(startFrequency, endFrequency, duration, type, volume) {
  const ctx = getAudioContext();
  if (!ctx) return;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  const now = ctx.currentTime;
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(startFrequency, now);
  oscillator.frequency.exponentialRampToValueAtTime(Math.max(20, endFrequency), now + duration);
  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  oscillator.connect(gain);
  gain.connect(ctx.destination);
  oscillator.start(now);
  oscillator.stop(now + duration);
  oscillator.onended = () => {
    oscillator.disconnect();
    gain.disconnect();
  };
}
function playShotSound() {
  tone(190, 65, 0.105, 'sawtooth', 0.055);
  tone(740, 180, 0.065, 'square', 0.025);
}
function playHitSound() {
  tone(420, 170, 0.12, 'triangle', 0.045);
}
function playDeathSound() {
  tone(260, 55, 0.42, 'sawtooth', 0.055);
}
function playPlayerHitSound() {
  tone(110, 48, 0.22, 'square', 0.05);
}

function addTracer(start, end) {
  const geometry = new THREE.BufferGeometry().setFromPoints([start, end]);
  const material = new THREE.LineBasicMaterial({ color: 0x9fffe8, transparent: true, opacity: 0.95 });
  const line = new THREE.Line(geometry, material);
  scene.add(line);
  effects.push({ object: line, life: 0.085, maxLife: 0.085, kind: 'line' });
}
function addImpact(position) {
  for (let i = 0; i < 7; i++) {
    const particle = new THREE.Mesh(
      new THREE.SphereGeometry(0.035 + Math.random() * 0.035, 6, 5),
      new THREE.MeshBasicMaterial({ color: i % 2 ? 0xa5f2dd : 0xffd1a2, transparent: true })
    );
    particle.position.copy(position);
    scene.add(particle);
    const velocity = new THREE.Vector3(
      (Math.random() - 0.5) * 4,
      Math.random() * 3,
      (Math.random() - 0.5) * 4
    );
    effects.push({ object: particle, velocity, life: 0.28 + Math.random() * 0.18, maxLife: 0.46, kind: 'particle' });
  }
}
function flashHitMarker() {
  hitMarkerTimer = 0.12;
  hitMarker.classList.add('active');
}
function damageEnemy() {
  if (!enemyAlive) return;
  const now = performance.now();
  if (now - lastFire < 330) return;
  lastFire = now;
  recoil = 1;
  muzzleTimer = 0.07;
  muzzleFlash.visible = true;
  muzzleLight.intensity = 3.2;
  playShotSound();

  camera.updateMatrixWorld(true);
  raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
  raycaster.far = 70;
  const hits = raycaster.intersectObject(enemy, true);
  const muzzlePosition = new THREE.Vector3();
  muzzleFlash.getWorldPosition(muzzlePosition);
  const hit = hits.find((item) => item.distance <= 70);
  const endPoint = hit ? hit.point.clone() : raycaster.ray.origin.clone().addScaledVector(raycaster.ray.direction, 35);
  addTracer(muzzlePosition, endPoint);

  if (hit) {
    enemyHP = Math.max(0, enemyHP - 34);
    updateEnemyHP();
    enemyHitFlash = 0.14;
    enemyCoreMat.emissive.setHex(0x6a1710);
    addImpact(hit.point);
    flashHitMarker();
    playHitSound();
    if (enemyHP <= 0) {
      enemyAlive = false;
      enemy.visible = false;
      document.querySelector('#targetPanel').classList.add('defeated');
      setMessage('TARGET ELIMINATED  |  FIELD TEST CLEAR');
      playDeathSound();
    } else {
      setMessage('CONFIRMED HIT  |  HOSTILE ' + enemyHP + ' HP');
    }
  } else {
    setMessage('SHOT FIRED  |  TARGET NOT ACQUIRED');
  }
}
function jump() {
  if (started && player.onGround) {
    player.velocityY = 7.2;
    player.onGround = false;
  }
}
function startGame() {
  started = true;
  document.querySelector('#startScreen').classList.add('hidden');
  getAudioContext();
  if (matchMedia('(pointer:fine)').matches) canvas.requestPointerLock?.();
  setMessage('HOSTILE UNIT DETECTED');
}

document.querySelector('#startButton').addEventListener('click', startGame);
document.querySelector('#attackButton').addEventListener('pointerdown', (event) => {
  event.preventDefault();
  if (started) damageEnemy();
});
document.querySelector('#jumpButton').addEventListener('pointerdown', (event) => {
  event.preventDefault();
  jump();
});
canvas.addEventListener('click', () => {
  if (!started || !matchMedia('(pointer:fine)').matches) return;
  if (document.pointerLockElement !== canvas) {
    canvas.requestPointerLock?.();
    return;
  }
  damageEnemy();
});
addEventListener('keydown', (event) => {
  keys.add(event.code);
  if (event.code === 'Space') {
    event.preventDefault();
    jump();
  }
});
addEventListener('keyup', (event) => keys.delete(event.code));
addEventListener('mousemove', (event) => {
  if (!started || document.pointerLockElement !== canvas) return;
  player.yaw -= event.movementX * 0.0022;
  player.pitch = THREE.MathUtils.clamp(player.pitch - event.movementY * 0.0022, -1.35, 1.35);
});

// Right-side touch drag controls the camera; left-side drag is reserved for the joystick.
let lookPointer = null;
let previousTouch = null;
canvas.addEventListener('pointerdown', (event) => {
  if (!started || event.pointerType !== 'touch' || event.clientX < innerWidth * 0.38) return;
  lookPointer = event.pointerId;
  previousTouch = { x: event.clientX, y: event.clientY };
  canvas.setPointerCapture(event.pointerId);
});
canvas.addEventListener('pointermove', (event) => {
  if (event.pointerId !== lookPointer || !previousTouch) return;
  const dx = event.clientX - previousTouch.x;
  const dy = event.clientY - previousTouch.y;
  player.yaw -= dx * 0.004;
  player.pitch = THREE.MathUtils.clamp(player.pitch - dy * 0.004, -1.35, 1.35);
  previousTouch = { x: event.clientX, y: event.clientY };
});
function stopLook(event) {
  if (event.pointerId === lookPointer) {
    lookPointer = null;
    previousTouch = null;
  }
}
canvas.addEventListener('pointerup', stopLook);
canvas.addEventListener('pointercancel', stopLook);

// Virtual movement stick.
const stickArea = document.querySelector('#stickArea');
const knob = document.querySelector('#stickKnob');
let stickPointer = null;
function setStick(event) {
  const rect = stickArea.getBoundingClientRect();
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;
  let dx = event.clientX - centerX;
  let dy = event.clientY - centerY;
  const max = 42;
  const length = Math.hypot(dx, dy);
  if (length > max) {
    dx = dx / length * max;
    dy = dy / length * max;
  }
  knob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
  mobileInput.x = dx / max;
  mobileInput.y = dy / max;
}
stickArea.addEventListener('pointerdown', (event) => {
  event.preventDefault();
  stickPointer = event.pointerId;
  stickArea.setPointerCapture(event.pointerId);
  setStick(event);
});
stickArea.addEventListener('pointermove', (event) => {
  if (event.pointerId === stickPointer) setStick(event);
});
function resetStick(event) {
  if (event.pointerId !== stickPointer) return;
  stickPointer = null;
  mobileInput.x = 0;
  mobileInput.y = 0;
  knob.style.transform = 'translate(0,0)';
}
stickArea.addEventListener('pointerup', resetStick);
stickArea.addEventListener('pointercancel', resetStick);

function respawnPlayer() {
  player.hp = 100;
  player.position.set(0, 0, 4);
  player.velocityY = 0;
  playerInvulnerableUntil = performance.now() + 1800;
  updatePlayerHP();
  setMessage('REDEPLOYED  |  RESUME COMBAT');
}
function takePlayerDamage(amount) {
  if (performance.now() < playerInvulnerableUntil) return;
  player.hp = Math.max(0, player.hp - amount);
  updatePlayerHP();
  damageFlashTimer = 0.18;
  damageFlash.classList.add('active');
  playPlayerHitSound();
  if (player.hp <= 0) respawnPlayer();
}
function updateEffects(dt) {
  for (let i = effects.length - 1; i >= 0; i--) {
    const effect = effects[i];
    effect.life -= dt;
    if (effect.kind === 'particle') {
      effect.velocity.y -= 5 * dt;
      effect.object.position.addScaledVector(effect.velocity, dt);
      effect.object.material.opacity = Math.max(0, effect.life / effect.maxLife);
    } else {
      effect.object.material.opacity = Math.max(0, effect.life / effect.maxLife);
    }
    if (effect.life <= 0) {
      scene.remove(effect.object);
      effect.object.geometry.dispose();
      effect.object.material.dispose();
      effects.splice(i, 1);
    }
  }
}
function updateEnemy(dt, now) {
  if (!enemyAlive) return;
  const toPlayer = new THREE.Vector3(
    player.position.x - enemy.position.x,
    0,
    player.position.z - enemy.position.z
  );
  const distance = toPlayer.length();
  enemy.rotation.y = Math.atan2(-(player.position.x - enemy.position.x), -(player.position.z - enemy.position.z));
  if (distance > 1.72) {
    toPlayer.normalize();
    enemy.position.addScaledVector(toPlayer, 1.65 * dt);
    gaitTime += dt * 8;
    enemyLeftLeg.rotation.x = Math.sin(gaitTime) * 0.38;
    enemyRightLeg.rotation.x = -Math.sin(gaitTime) * 0.38;
    enemyLeftArm.rotation.x = -Math.sin(gaitTime) * 0.22;
    enemyRightArm.rotation.x = Math.sin(gaitTime) * 0.22;
  } else if (now >= nextEnemyAttack) {
    nextEnemyAttack = now + 1150;
    takePlayerDamage(13);
    setMessage('WARNING  |  HOSTILE STRIKE');
  }
  if (enemyHitFlash > 0) {
    enemyHitFlash = Math.max(0, enemyHitFlash - dt);
    if (enemyHitFlash === 0) enemyCoreMat.emissive.setHex(0x000000);
  }
}

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.04);
  const now = performance.now();

  if (started) {
    const forward = (keys.has('KeyW') ? 1 : 0) - (keys.has('KeyS') ? 1 : 0) - mobileInput.y;
    const strafe = (keys.has('KeyD') ? 1 : 0) - (keys.has('KeyA') ? 1 : 0) + mobileInput.x;
    const move = new THREE.Vector3(strafe, 0, -forward);
    const isMoving = move.lengthSq() > 0.02;
    if (move.lengthSq() > 1) move.normalize();
    move.applyAxisAngle(new THREE.Vector3(0, 1, 0), player.yaw);
    player.position.addScaledVector(move, 7.2 * dt);
    player.position.x = THREE.MathUtils.clamp(player.position.x, -100, 100);
    player.position.z = THREE.MathUtils.clamp(player.position.z, -100, 100);

    player.velocityY -= 19 * dt;
    player.position.y += player.velocityY * dt;
    if (player.position.y <= 0) {
      player.position.y = 0;
      player.velocityY = 0;
      player.onGround = true;
    }

    const bob = isMoving && player.onGround ? Math.sin(now * 0.012) * 0.025 : 0;
    camera.position.set(player.position.x, player.position.y + 1.65 + bob, player.position.z);
    camera.rotation.set(player.pitch, player.yaw, 0, 'YXZ');

    recoil = Math.max(0, recoil - dt * 5.5);
    viewModel.position.x = isMoving ? Math.sin(now * 0.01) * 0.008 : 0;
    viewModel.position.y = isMoving ? Math.abs(Math.sin(now * 0.012)) * 0.009 : 0;
    viewModel.position.z = recoil * 0.13;
    viewModel.rotation.x = -recoil * 0.18;

    if (muzzleTimer > 0) {
      muzzleTimer = Math.max(0, muzzleTimer - dt);
      muzzleFlash.visible = muzzleTimer > 0;
      muzzleLight.intensity = muzzleTimer > 0 ? 3.2 : 0;
    }
    if (hitMarkerTimer > 0) {
      hitMarkerTimer = Math.max(0, hitMarkerTimer - dt);
      if (hitMarkerTimer === 0) hitMarker.classList.remove('active');
    }
    if (damageFlashTimer > 0) {
      damageFlashTimer = Math.max(0, damageFlashTimer - dt);
      if (damageFlashTimer === 0) damageFlash.classList.remove('active');
    }
    updateEnemy(dt, now);
  }

  updateEffects(dt);
  renderer.render(scene, camera);
}
animate();

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.setSize(innerWidth, innerHeight);
});
updatePlayerHP();
updateEnemyHP();