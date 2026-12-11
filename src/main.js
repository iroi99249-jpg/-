import * as THREE from 'three';

const canvas = document.querySelector('#scene');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x91b6c5);
scene.fog = new THREE.Fog(0x91b6c5, 45, 180);
const camera = new THREE.PerspectiveCamera(75, innerWidth / innerHeight, 0.1, 250);
camera.rotation.order = 'YXZ';
const renderer = new THREE.WebGLRenderer({canvas, antialias:false, powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = false;
renderer.outputColorSpace = THREE.SRGBColorSpace;
scene.add(new THREE.HemisphereLight(0xdaf4ff, 0x45545a, 2));
const sun = new THREE.DirectionalLight(0xffe5c2, 2.2);
sun.position.set(-35,65,25); scene.add(sun);

const ground = new THREE.Mesh(new THREE.PlaneGeometry(220,220), new THREE.MeshStandardMaterial({color:0x667e70,roughness:1}));
ground.rotation.x = -Math.PI/2; ground.position.y = -.05; scene.add(ground);
const grid = new THREE.GridHelper(220,44,0x9db8a8,0x789487); grid.position.y=.015; scene.add(grid);

function addRock(x,z,s){
 const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(1,0),new THREE.MeshStandardMaterial({color:0x65747a,roughness:1}));
 rock.position.set(x,.65*s,z); rock.scale.set(1.2*s,.8*s,s); rock.rotation.set(Math.random(),Math.random(),Math.random()); scene.add(rock);
}
for(let i=0;i<55;i++){const a=Math.random()*Math.PI*2,r=12+Math.random()*85;addRock(Math.cos(a)*r,Math.sin(a)*r,.4+Math.random()*1.8);}

const tower = new THREE.Group();
const towerMat = new THREE.MeshStandardMaterial({color:0x334e59,metalness:.35,roughness:.7});
const towerBody = new THREE.Mesh(new THREE.BoxGeometry(7,24,7),towerMat); towerBody.position.y=12; tower.add(towerBody);
const ring = new THREE.Mesh(new THREE.TorusGeometry(7,.45,8,32),new THREE.MeshStandardMaterial({color:0x9debdc,emissive:0x245d55}));
ring.position.y=18; ring.rotation.x=Math.PI/2; tower.add(ring); tower.position.set(0,0,-62); scene.add(tower);

const enemy = new THREE.Group();
const body = new THREE.Mesh(new THREE.CapsuleGeometry(.42,.8,4,8),new THREE.MeshStandardMaterial({color:0x9c5549,roughness:.8}));
body.position.y=1.05; enemy.add(body);
const head = new THREE.Mesh(new THREE.SphereGeometry(.27,12,10),new THREE.MeshStandardMaterial({color:0xc58b78}));
head.position.y=1.82; enemy.add(head);
const eyeMat = new THREE.MeshBasicMaterial({color:0xffd2a5});
for(const x of [-.1,.1]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.035,6,6),eyeMat);eye.position.set(x,1.84,-.24);enemy.add(eye);}
enemy.position.set(0,0,-8); scene.add(enemy);

const player={position:new THREE.Vector3(0,0,4),velocityY:0,yaw:0,pitch:0,hp:100,onGround:true};
const keys=new Set(), mobileInput={x:0,y:0};
let started=false,enemyHP=100,enemyAlive=true,lastAttack=0;
const raycaster=new THREE.Raycaster(),clock=new THREE.Clock();
const hpText=document.querySelector('#hpText'),hpFill=document.querySelector('#hpFill'),message=document.querySelector('#message');
function updateHP(){hpText.textContent=player.hp+' / 100';hpFill.style.width=player.hp+'%';}
function damageEnemy(){
 if(!enemyAlive)return;
 const now=performance.now();if(now-lastAttack<450)return;lastAttack=now;
 camera.getWorldDirection(raycaster.ray.direction);raycaster.ray.origin.copy(camera.position);
 const hits=raycaster.intersectObject(enemy,true);
 if(hits.length&&hits[0].distance<3.2){
  enemyHP=Math.max(0,enemyHP-25);message.textContent='TARGET HIT  |  '+enemyHP+' HP';
  enemy.scale.setScalar(1.08);setTimeout(()=>enemy.scale.setScalar(1),90);
  if(enemyHP===0){enemyAlive=false;enemy.visible=false;message.textContent='TARGET ELIMINATED  |  FIELD TEST CLEAR';}
 }else{message.textContent='攻撃が届きません。敵に近づいてください';}
}
function startGame(){started=true;document.querySelector('#startScreen').classList.add('hidden');if(matchMedia('(pointer:fine)').matches)canvas.requestPointerLock?.();message.textContent='敵を見つけて攻撃してください';}
document.querySelector('#startButton').addEventListener('click',startGame);
document.querySelector('#attackButton').addEventListener('pointerdown',e=>{e.preventDefault();if(started)damageEnemy();});
document.querySelector('#jumpButton').addEventListener('pointerdown',e=>{e.preventDefault();if(started&&player.onGround){player.velocityY=7.2;player.onGround=false;}});
canvas.addEventListener('click',()=>{if(started&&matchMedia('(pointer:fine)').matches&&document.pointerLockElement!==canvas)canvas.requestPointerLock?.();else if(started&&matchMedia('(pointer:fine)').matches)damageEnemy();});
addEventListener('keydown',e=>{keys.add(e.code);if(e.code==='Space'){e.preventDefault();if(started&&player.onGround){player.velocityY=7.2;player.onGround=false;}}});
addEventListener('keyup',e=>keys.delete(e.code));
addEventListener('mousemove',e=>{if(!started||document.pointerLockElement!==canvas)return;player.yaw-=e.movementX*.0022;player.pitch=THREE.MathUtils.clamp(player.pitch-e.movementY*.0022,-1.35,1.35);});

let lookPointer=null,previousTouch=null;
canvas.addEventListener('pointerdown',e=>{if(!started||e.pointerType!=='touch'||e.clientX<innerWidth*.38)return;lookPointer=e.pointerId;previousTouch={x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);});
canvas.addEventListener('pointermove',e=>{if(e.pointerId!==lookPointer||!previousTouch)return;const dx=e.clientX-previousTouch.x,dy=e.clientY-previousTouch.y;player.yaw-=dx*.004;player.pitch=THREE.MathUtils.clamp(player.pitch-dy*.004,-1.35,1.35);previousTouch={x:e.clientX,y:e.clientY};});
canvas.addEventListener('pointerup',e=>{if(e.pointerId===lookPointer){lookPointer=null;previousTouch=null;}});

const stickArea=document.querySelector('#stickArea'),knob=document.querySelector('#stickKnob');let stickPointer=null;
function setStick(e){const rect=stickArea.getBoundingClientRect(),cx=rect.left+rect.width/2,cy=rect.top+rect.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const max=42,len=Math.hypot(dx,dy);if(len>max){dx=dx/len*max;dy=dy/len*max;}knob.style.transform='translate('+dx+'px,'+dy+'px)';mobileInput.x=dx/max;mobileInput.y=dy/max;}
stickArea.addEventListener('pointerdown',e=>{e.preventDefault();stickPointer=e.pointerId;stickArea.setPointerCapture(e.pointerId);setStick(e);});
stickArea.addEventListener('pointermove',e=>{if(e.pointerId===stickPointer)setStick(e);});
function resetStick(e){if(e.pointerId!==stickPointer)return;stickPointer=null;mobileInput.x=0;mobileInput.y=0;knob.style.transform='translate(0,0)';}
stickArea.addEventListener('pointerup',resetStick);stickArea.addEventListener('pointercancel',resetStick);
function respawn(){player.hp=100;player.position.set(0,0,4);player.velocityY=0;updateHP();message.textContent='FIELD RESTARTED';}

function animate(){
 requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);
 if(started){
  const forward=(keys.has('KeyW')?1:0)-(keys.has('KeyS')?1:0)-mobileInput.y;
  const strafe=(keys.has('KeyD')?1:0)-(keys.has('KeyA')?1:0)+mobileInput.x;
  const move=new THREE.Vector3(strafe,0,-forward);if(move.lengthSq()>1)move.normalize();move.applyAxisAngle(new THREE.Vector3(0,1,0),player.yaw);
  player.position.addScaledVector(move,7.5*dt);player.position.x=THREE.MathUtils.clamp(player.position.x,-100,100);player.position.z=THREE.MathUtils.clamp(player.position.z,-100,100);
  player.velocityY-=19*dt;player.position.y+=player.velocityY*dt;if(player.position.y<=0){player.position.y=0;player.velocityY=0;player.onGround=true;}
  camera.position.set(player.position.x,player.position.y+1.65,player.position.z);camera.rotation.set(player.pitch,player.yaw,0,'YXZ');
  if(enemyAlive){enemy.lookAt(camera.position.x,0,camera.position.z);if(enemy.position.distanceTo(player.position)<2.1){player.hp=Math.max(0,player.hp-9*dt);updateHP();if(player.hp<=0)respawn();}}
 }
 renderer.render(scene,camera);
}
animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(innerWidth,innerHeight);});
updateHP();