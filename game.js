import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

// RealDrive 3D — first playable browser prototype.
const container = document.querySelector('#game-container');
const menu = document.querySelector('#menu-screen');
const hud = document.querySelector('#hud');
const pauseScreen = document.querySelector('#pause-screen');
const crashScreen = document.querySelector('#crash-screen');
const speedText = document.querySelector('#speed');
const distanceText = document.querySelector('#distance');
const topSpeedText = document.querySelector('#top-speed');
const speedFill = document.querySelector('#speed-fill');
const gearText = document.querySelector('#gear');

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9bb9cc);
scene.fog = new THREE.FogExp2(0x9bb9cc, 0.0022);
const camera = new THREE.PerspectiveCamera(62, innerWidth / innerHeight, 0.1, 700);
camera.position.set(0, 5.2, 11);
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
container.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xe3f2ff, 0x526044, 2.0));
const sun = new THREE.DirectionalLight(0xffe0bd, 3.2);
sun.position.set(-35, 65, 25);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -55; sun.shadow.camera.right = 55;
sun.shadow.camera.top = 65; sun.shadow.camera.bottom = -65;
scene.add(sun);

const mat = (color, roughness=0.8, metalness=0) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
const asphalt = mat(0x292d32, 0.96);
const shoulderMat = mat(0x77786c);
const grassMat = mat(0x647957);
const white = mat(0xe8e8df);
const dark = mat(0x111820, 0.48, 0.25);
const tireMat = mat(0x101113, 0.94);
const glassMat = new THREE.MeshPhysicalMaterial({ color:0x142c3a, roughness:0.16, metalness:0.35, clearcoat:1, transparent:true, opacity:0.88 });
const redPaint = new THREE.MeshPhysicalMaterial({ color:0xc92320, roughness:0.24, metalness:0.72, clearcoat:1, clearcoatRoughness:0.12 });
const headlightMat = new THREE.MeshStandardMaterial({color:0xeaf8ff, emissive:0xc7eaff, emissiveIntensity:2.2});
const tailMat = new THREE.MeshStandardMaterial({color:0xff2117, emissive:0xff160b, emissiveIntensity:2});

function box(parent, size, position, material, cast=true) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), material);
  mesh.position.set(...position); mesh.castShadow=cast; mesh.receiveShadow=true; parent.add(mesh); return mesh;
}
function cylinder(parent, radiusTop, radiusBottom, height, position, material, segments=12, rotation=[0,0,0]) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radiusTop,radiusBottom,height,segments),material);
  mesh.position.set(...position); mesh.rotation.set(...rotation); mesh.castShadow=true; parent.add(mesh); return mesh;
}

const ground = new THREE.Mesh(new THREE.PlaneGeometry(600,700), grassMat);
ground.rotation.x=-Math.PI/2; ground.position.y=-0.14; ground.position.z=-250; ground.receiveShadow=true; scene.add(ground);

const road = new THREE.Group(); scene.add(road);
const roadWidth=13.5, segmentLength=70, segmentCount=10;
for(let i=0;i<segmentCount;i++){
  const z=20-i*segmentLength;
  const slab=new THREE.Mesh(new THREE.PlaneGeometry(roadWidth,segmentLength),asphalt);
  slab.rotation.x=-Math.PI/2; slab.position.set(0,-0.06,z-segmentLength/2); slab.receiveShadow=true; road.add(slab);
  for(const x of [-roadWidth/2-0.25,roadWidth/2+0.25]){
    const edge=new THREE.Mesh(new THREE.BoxGeometry(.42,.18,segmentLength),white);
    edge.position.set(x,.02,z-segmentLength/2); road.add(edge);
  }
  for(const x of [-2.25,2.25]){
    for(let d=0;d<7;d++){
      const stripe=new THREE.Mesh(new THREE.BoxGeometry(.13,.025,4.4),white);
      stripe.position.set(x,.005,z-d*10-5); road.add(stripe);
    }
  }
  const shoulderL=new THREE.Mesh(new THREE.BoxGeometry(1.1,.08,segmentLength),shoulderMat);
  const shoulderR=shoulderL.clone(); shoulderL.position.set(-7.4,-.04,z-segmentLength/2); shoulderR.position.set(7.4,-.04,z-segmentLength/2); road.add(shoulderL,shoulderR);
}

function makeTree(x,z,scale=1){
  const g=new THREE.Group(); g.position.set(x,0,z); g.scale.setScalar(scale);
  cylinder(g,.18,.28,2.2,[0,1.1,0],mat(0x584332),8);
  for(let j=0;j<3;j++){
    const crown=new THREE.Mesh(new THREE.ConeGeometry(1.05-j*.18,2.2,7),mat(j%2?0x385d3d:0x456b45));
    crown.position.y=2.35+j*.75; crown.castShadow=true; g.add(crown);
  }
  scene.add(g); return g;
}
const scenery=[];
for(let i=0;i<100;i++){
  const z=15-i*8.3;
  scenery.push(makeTree(-10.5-(i%4)*1.3,z,0.75+(i%3)*.18));
  scenery.push(makeTree(10.5+(i%5)*1.1,z-3,0.8+(i%4)*.15));
}
for(let i=0;i<18;i++){
  const hill=new THREE.Mesh(new THREE.SphereGeometry(1,12,9),mat(i%2?0x72866e:0x84947a));
  hill.scale.set(12+(i%4)*4,3+(i%3)*2,7+(i%5)*2);
  hill.position.set((i%2?1:-1)*(28+(i%5)*10),-1.8,-i*36-30);
  scene.add(hill);
}

function makeCar(color=0xc92320){
  const car=new THREE.Group();
  const paint=color===0xc92320?redPaint:mat(color,.25,.7);
  // Low, wide body with sculpted front and rear sections.
  box(car,[2.12,.48,4.15],[0,.68,0],paint);
  box(car,[1.92,.25,1.18],[0,.87,-1.42],paint);
  const cabin=new THREE.Mesh(new THREE.BoxGeometry(1.55,.72,1.8),glassMat);
  cabin.position.set(0,1.16,.05); cabin.castShadow=true; car.add(cabin);
  const roof=box(car,[1.45,.12,1.08],[0,1.53,.12],paint);
  const hood=box(car,[1.75,.1,1.2],[0,.95,-1.28],paint);
  box(car,[1.82,.12,.9],[0,.88,1.55],paint);
  box(car,[2.08,.13,.16],[0,.52,-2.08],dark);
  box(car,[2.05,.12,.16],[0,.52,2.08],dark);
  // Front splitter and rear diffuser.
  box(car,[2.25,.1,.32],[0,.42,-2.12],dark);
  box(car,[1.8,.12,.3],[0,.42,2.13],dark);
  for(const x of [-.72,.72]){
    box(car,[.42,.18,.08],[x,.85,-2.09],headlightMat);
    box(car,[.48,.13,.08],[x,.75,2.1],tailMat);
    const mirror=box(car,[.22,.13,.32],[x*1.43,1.02,-.55],paint);
    mirror.rotation.y=x>0?-.18:.18;
  }
  for(const x of [-1.08,1.08]) for(const z of [-1.35,1.35]){
    const wheel=new THREE.Group(); wheel.position.set(x,.53,z); car.add(wheel);
    const tire=new THREE.Mesh(new THREE.CylinderGeometry(.48,.48,.28,24),tireMat);
    tire.rotation.z=Math.PI/2; tire.castShadow=true; wheel.add(tire);
    const rim=new THREE.Mesh(new THREE.CylinderGeometry(.28,.28,.292,12),mat(0xb9c2c9,.25,.85));
    rim.rotation.z=Math.PI/2; wheel.add(rim);
    const hub=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.3,12),dark);hub.rotation.z=Math.PI/2;wheel.add(hub);
    wheel.userData.spin=true; car.userData.wheels??=[]; car.userData.wheels.push(wheel);
  }
  // Spoiler.
  box(car,[1.75,.08,.3],[0,1.22,1.8],dark);
  box(car,[.1,.35,.1],[-.65,1.04,1.8],dark);
  box(car,[.1,.35,.1],[.65,1.04,1.8],dark);
  car.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
  return car;
}

const player=makeCar(); player.position.set(0,0,4); scene.add(player);
const traffic=[];
function spawnTraffic(z){
  const colors=[0x245b91,0xd6d2c7,0x34383e,0xd2a23a,0x47745b];
  const v=makeCar(colors[Math.floor(Math.random()*colors.length)]);
  const lane=[-4.5,0,4.5][Math.floor(Math.random()*3)];
  v.scale.setScalar(.83); v.position.set(lane,0,z); v.rotation.y=Math.PI;
  scene.add(v); traffic.push({mesh:v,speed:12+Math.random()*13,passed:false});
}
for(let i=0;i<7;i++)spawnTraffic(-55-i*48);

const state={speed:0,maxSpeed:220,distance:0,best:0,steer:0,active:false,paused:false,crashed:false,sound:true,elapsed:0};
const keys={};
let audioContext=null,engineOsc=null,engineGain=null;
function startSound(){
  if(!state.sound)return;
  try{
    audioContext??=new (window.AudioContext||window.webkitAudioContext)();
    if(audioContext.state==='suspended')audioContext.resume();
    if(!engineOsc){engineOsc=audioContext.createOscillator();engineGain=audioContext.createGain();engineOsc.type='sawtooth';engineOsc.frequency.value=55;engineGain.gain.value=.018;engineOsc.connect(engineGain);engineGain.connect(audioContext.destination);engineOsc.start();}
  }catch(e){console.info('Audio unavailable',e);}
}
function updateSound(){
  if(engineOsc&&audioContext){engineOsc.frequency.setTargetAtTime(48+state.speed*1.15,audioContext.currentTime,.08);engineGain.gain.setTargetAtTime(state.active && !state.paused ? 0.025 : 0,audioContext.currentTime,.12);}
}
function showScreen(which){
  menu.classList.toggle('hidden',which!=='menu');
  hud.classList.toggle('hidden',which!=='game');
  pauseScreen.classList.toggle('hidden',which!=='pause');
  crashScreen.classList.toggle('hidden',which!=='crash');
}
function startGame(){
  state.speed=0;state.distance=0;state.active=true;state.paused=false;state.crashed=false;
  player.position.set(0,0,4);player.rotation.set(0,0,0);
  traffic.forEach((t,i)=>{t.mesh.position.set([-4.5,0,4.5][Math.floor(Math.random()*3)],0,-55-i*48);t.passed=false;});
  showScreen('game');startSound();
}
function pauseGame(){if(!state.active||state.crashed)return;state.paused=true;showScreen('pause');}
function resumeGame(){state.paused=false;showScreen('game');startSound();}
function finishGame(){state.active=false;state.crashed=true;state.best=Math.max(state.best,state.speed);document.querySelector('#final-distance').textContent=Math.floor(state.distance)+' m';showScreen('crash');}
document.querySelector('#start-button').addEventListener('click',startGame);
document.querySelector('#pause-button').addEventListener('click',pauseGame);
document.querySelector('#resume-button').addEventListener('click',resumeGame);
document.querySelector('#restart-button').addEventListener('click',startGame);
document.querySelector('#retry-button').addEventListener('click',startGame);
document.querySelector('#sound-toggle').addEventListener('click',e=>{state.sound=!state.sound;e.currentTarget.querySelector('span').textContent=state.sound?'SOUND ON':'SOUND OFF';if(state.sound)startSound();else if(engineGain)engineGain.gain.setTargetAtTime(0,audioContext.currentTime,.05);});
window.addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();if(e.key.toLowerCase()==='p'||e.key==='Escape'){state.paused?resumeGame():pauseGame();}});
window.addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
document.querySelectorAll('[data-control]').forEach(button=>{
  const key=button.dataset.control;
  const map={left:'a',right:'d',accelerate:'w',brake:'s'};
  button.addEventListener('pointerdown',e=>{e.preventDefault();keys[map[key]]=true;button.setPointerCapture(e.pointerId);});
  ['pointerup','pointercancel','lostpointercapture'].forEach(evt=>button.addEventListener(evt,()=>keys[map[key]]=false));
});

const clock=new THREE.Clock();
function update(dt){
  if(!state.active||state.paused)return;
  const accelerating=keys.w||keys.arrowup;
  const braking=keys.s||keys.arrowdown;
  const left=keys.a||keys.arrowleft;
  const right=keys.d||keys.arrowright;
  if(accelerating)state.speed=Math.min(state.maxSpeed,state.speed+55*dt);
  else state.speed=Math.max(0,state.speed-(braking?115:24)*dt);
  if(braking)state.speed=Math.max(0,state.speed-75*dt);
  const speedFactor=.25+state.speed/state.maxSpeed;
  const steerInput=(right?1:0)-(left?1:0);
  state.steer=THREE.MathUtils.damp(state.steer,steerInput,5,dt);
  player.position.x=THREE.MathUtils.clamp(player.position.x+state.steer*dt*(2.2+state.speed*.035),-5.35,5.35);
  player.rotation.z=THREE.MathUtils.damp(player.rotation.z,-state.steer*.11,7,dt);
  player.userData.wheels.forEach(w=>{w.rotation.x-=state.speed*dt*.035;});
  state.distance+=state.speed*dt/3.6;
  state.best=Math.max(state.best,state.speed);
  // Move road markings, roadside objects, and traffic toward the player.
  road.children.forEach(o=>{o.position.z+=state.speed*dt/3.6;if(o.position.z>45)o.position.z-=segmentLength*segmentCount;});
  scenery.forEach(tree=>{tree.position.z+=state.speed*dt/3.6;if(tree.position.z>28)tree.position.z-=830;});
  traffic.forEach((t)=>{
    t.mesh.position.z+=(state.speed/3.6-t.speed/3.6)*dt*3.6;
    t.mesh.userData.wheels?.forEach(w=>w.rotation.x-=t.speed*dt*.03);
    if(t.mesh.position.z>13&&!t.passed){t.passed=true;}
    if(t.mesh.position.z>24){t.mesh.position.z=-300-Math.random()*130;t.mesh.position.x=[-4.5,0,4.5][Math.floor(Math.random()*3)];t.passed=false;}
    const dx=Math.abs(t.mesh.position.x-player.position.x);
    const dz=Math.abs(t.mesh.position.z-player.position.z);
    if(dx<1.75&&dz<2.8&&state.speed>22){finishGame();}
  });
  if(Math.abs(player.position.x)>5.15)state.speed=Math.max(0,state.speed-35*dt);
  speedText.textContent=String(Math.round(state.speed)).padStart(3,'0');
  distanceText.innerHTML=String(Math.floor(state.distance)).padStart(4,'0')+'<span>m</span>';
  topSpeedText.innerHTML=String(Math.round(state.best)).padStart(3,'0')+'<span>km/h</span>';
  speedFill.style.width=(state.speed/state.maxSpeed*100)+'%';
  gearText.textContent=state.speed<1?'N':String(Math.min(6,Math.floor(state.speed/37)+1));
  updateSound();
}

function animate(){
  requestAnimationFrame(animate);
  const dt=Math.min(clock.getDelta(),.04);
  update(dt);
  const targetX=player.position.x*.58;
  camera.position.x=THREE.MathUtils.damp(camera.position.x,targetX,2.2,dt);
  camera.position.y=THREE.MathUtils.damp(camera.position.y,5.1+state.speed*.002,2,dt);
  camera.position.z=THREE.MathUtils.damp(camera.position.z,11.5,2,dt);
  camera.lookAt(player.position.x*.7,.75,-8);
  // Subtle suspension movement and body roll.
  player.position.y=.018+Math.sin(performance.now()*.012)*.012*(state.speed/100);
  renderer.render(scene,camera);
}
animate();

window.addEventListener('resize',()=>{
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
  renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));
});
showScreen('menu');