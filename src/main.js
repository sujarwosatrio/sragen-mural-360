
import * as THREE from 'three';
import './style.css';

const corridorWidth = 7.0;
const wallX = corridorWidth/2;
const wallHeight = 3.25;
const approachStart = -18;
const entranceStart = -11.5;
const entranceMergeZ = -5.15;
const tunnelStart = -4.5;
const tunnelLength = 17;
const tunnelEnd = tunnelStart+tunnelLength;
const plazaWidth = 14;
const entranceOuterX = 6.35;
const islandFrontHalfWidth = 2.85;
const wallThickness = 0.18;
const muralGap = 0.05;
const entranceWallLength = Math.hypot(
  entranceOuterX-wallX,
  tunnelStart-entranceStart
);
const entranceMuralDistance = 0.08+5.67/2;
const interiorMuralStartZ = tunnelStart+0.7;
const interiorFirstZ = interiorMuralStartZ+5.65/2;
const interiorSecondZ = interiorFirstZ+5.65/2+muralGap+3.57/2;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9aa7ae);
scene.fog = new THREE.Fog(0x9aa7ae, 24, 55);

const camera = new THREE.PerspectiveCamera(76, window.innerWidth / window.innerHeight, 0.1, 100);
camera.position.set(0, 1.65, approachStart+1.5);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.6));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
document.querySelector('#app').appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xdcecff, 0x514b42, 1.7));
const keyLight = new THREE.DirectionalLight(0xffe5c2, 1.45);
keyLight.position.set(-5, 11, -12);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.camera.left=-14;
keyLight.shadow.camera.right=14;
keyLight.shadow.camera.top=14;
keyLight.shadow.camera.bottom=-14;
keyLight.shadow.bias=-0.0002;
scene.add(keyLight);

function makeConcreteTexture(){
  const size=128;
  const canvas=document.createElement('canvas');
  canvas.width=size;
  canvas.height=size;
  const context=canvas.getContext('2d');
  const image=context.createImageData(size,size);
  for(let i=0;i<image.data.length;i+=4){
    const pixel=i/4;
    const x=pixel%size;
    const y=Math.floor(pixel/size);
    const value=205+((x*73+y*151+x*y*17)%42);
    image.data[i]=value;
    image.data[i+1]=value;
    image.data[i+2]=value;
    image.data[i+3]=255;
  }
  context.putImageData(image,0,0);
  const texture=new THREE.CanvasTexture(canvas);
  texture.colorSpace=THREE.SRGBColorSpace;
  texture.wrapS=THREE.RepeatWrapping;
  texture.wrapT=THREE.RepeatWrapping;
  texture.repeat.set(3,3);
  return texture;
}

const concreteMap=makeConcreteTexture();
const concreteBump=concreteMap.clone();
concreteBump.colorSpace=THREE.NoColorSpace;
concreteBump.needsUpdate=true;
const concrete = new THREE.MeshStandardMaterial({
  color:0xb1b0aa,
  map:concreteMap,
  bumpMap:concreteBump,
  bumpScale:0.035,
  roughness:0.96
});
const floorMat = new THREE.MeshStandardMaterial({ color: 0x666762, roughness: 0.98 });
const darkMat = new THREE.MeshStandardMaterial({ color: 0x3b4141, roughness: 0.95 });
const stripeMat = new THREE.MeshStandardMaterial({ color: 0x303638, roughness: 0.9 });

function box(w,h,d,mat,x,y,z,cast=false,receive=true){
  const m = new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);
  m.position.set(x,y,z); m.castShadow=cast; m.receiveShadow=receive; scene.add(m); return m;
}

function groundPolygon(points,y,material){
  const positions=[];
  for(const [x,z] of points) positions.push(x,y,z);
  const indices=[];
  let area=0;
  for(let i=0;i<points.length;i++){
    const [x1,z1]=points[i];
    const [x2,z2]=points[(i+1)%points.length];
    area+=x1*z2-x2*z1;
  }
  for(let i=1;i<points.length-1;i++){
    if(area>0) indices.push(0,i+1,i);
    else indices.push(0,i,i+1);
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const mesh=new THREE.Mesh(geometry,material);
  mesh.receiveShadow=true;
  scene.add(mesh);
  return mesh;
}

function segmentBox(startX,startZ,endX,endZ,width,height,material,y=height/2){
  const dx=endX-startX;
  const dz=endZ-startZ;
  const length=Math.hypot(dx,dz);
  const mesh=box(
    width,height,length,material,
    (startX+endX)/2,y,(startZ+endZ)/2,
    true,true
  );
  mesh.rotation.y=Math.atan2(dx,dz);
  return mesh;
}

const approachLength=entranceStart-approachStart;
const approachCenterZ=(approachStart+entranceStart)/2;
box(plazaWidth,0.22,approachLength,floorMat,0,-0.11,approachCenterZ);
const entranceWallAngle=side=>Math.atan2(
  side*(wallX-entranceOuterX),
  tunnelStart-entranceStart
);

function entranceWallCenter(side,progress){
  return {
    x:side*(entranceOuterX+(wallX-entranceOuterX)*progress),
    z:entranceStart+(tunnelStart-entranceStart)*progress
  };
}

function entranceWallSurface(side,distance){
  const progress=distance/entranceWallLength;
  const center=entranceWallCenter(side,progress);
  const angle=entranceWallAngle(side);
  const inwardOffset=-side*(wallThickness/2+0.035);
  return {
    x:center.x+inwardOffset*Math.cos(angle),
    z:center.z-inwardOffset*Math.sin(angle),
    angle
  };
}

for(const side of [-1,1]){
  segmentBox(
    side*entranceOuterX,entranceStart,
    side*wallX,tunnelStart,
    wallThickness,wallHeight,concrete
  );
}

const laneEndOuterX=wallX;
const laneEndInnerX=0;
const portalMat = new THREE.MeshStandardMaterial({color:0x777c78, roughness:1});
for(const side of [-1,1]){
  const frontInnerX=side*islandFrontHalfWidth;
  const endInnerX=side*laneEndInnerX;
  const outerFrontX=side*entranceOuterX;
  const outerEndX=side*laneEndOuterX;
  groundPolygon([
    [outerFrontX,entranceStart],
    [frontInnerX,entranceStart],
    [endInnerX,entranceMergeZ],
    [outerEndX,entranceMergeZ]
  ],0.005,floorMat);

  segmentBox(
    frontInnerX,entranceStart,
    endInnerX,entranceMergeZ,
    0.18,0.34,concrete
  );
}

const islandApronMat=new THREE.MeshStandardMaterial({color:0x85857d,roughness:0.94});
const pondMat=new THREE.MeshStandardMaterial({
  color:0x477f87,roughness:0.28,metalness:0.12
});
groundPolygon([
  [-islandFrontHalfWidth,entranceStart],
  [islandFrontHalfWidth,entranceStart],
  [0,entranceMergeZ]
],0.025,islandApronMat);
groundPolygon([
  [-2.25,entranceStart+0.48],
  [2.25,entranceStart+0.48],
  [0,entranceMergeZ-0.28]
],0.065,pondMat);

const entranceMergeLength=tunnelStart-entranceMergeZ;
box(
  corridorWidth,0.22,entranceMergeLength+0.02,
  floorMat,0,-0.11,(entranceMergeZ+tunnelStart)/2
);

const tunnelCenterZ=(tunnelStart+tunnelEnd)/2;
box(corridorWidth,0.22,tunnelLength,floorMat,0,-0.11,tunnelCenterZ);
box(corridorWidth+1,0.24,tunnelLength+0.6,darkMat,
  0,wallHeight+0.12,tunnelCenterZ,true,true);
for(const side of [-1,1]){
  box(wallThickness,wallHeight,tunnelLength,concrete,
    side*wallX,wallHeight/2,tunnelCenterZ,true);
  box(0.025,0.42,tunnelLength-0.3,darkMat,
    side*(wallX-0.095),0.22,tunnelCenterZ);
  for(let z=tunnelStart+3;z<tunnelEnd;z+=4.5){
    box(0.02,wallHeight-0.6,0.035,
      new THREE.MeshStandardMaterial({color:0x96958e,roughness:1}),
      side*(wallX-0.085),1.65,z);
  }
}
for(let z=tunnelStart+1.2;z<tunnelEnd;z+=2.6){
  box(corridorWidth,0.18,0.28,stripeMat,0,wallHeight-0.02,z);
}

function addTunnelPortal(z){
  for(const side of [-1,1]){
    box(0.55,2.25,0.65,portalMat,side*wallX,1.12,z,true);
  }
}
addTunnelPortal(tunnelStart);
addTunnelPortal(tunnelEnd);

const trackBedMat=new THREE.MeshStandardMaterial({color:0x454a4b,roughness:1});
const sleeperMat=new THREE.MeshStandardMaterial({color:0x4c4034,roughness:0.95});
const railMat=new THREE.MeshStandardMaterial({color:0x777d80,metalness:0.65,roughness:0.4});
box(4.2,0.22,tunnelLength,trackBedMat,0,wallHeight+0.36,tunnelCenterZ,true,true);
for(let z=tunnelStart+0.5;z<tunnelEnd;z+=1.35){
  box(3.2,0.12,0.24,sleeperMat,0,wallHeight+0.52,z,true,true);
}
for(const x of [-0.78,0.78]){
  box(0.16,0.18,tunnelLength,railMat,x,wallHeight+0.64,tunnelCenterZ,true,true);
}

// Keep mural image aspect ratio inside the measured wall panel; no artwork redraw.
function imageTexture(url, panelAspect){
  return new Promise((resolve,reject)=>{
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const cw = 1536, ch = Math.max(256, Math.round(cw / panelAspect));
      canvas.width=cw; canvas.height=ch;
      const ctx=canvas.getContext('2d');
      ctx.fillStyle='#d0cec5'; ctx.fillRect(0,0,cw,ch);
      const scale=Math.min(cw/img.width,ch/img.height);
      const dw=img.width*scale, dh=img.height*scale;
      ctx.drawImage(img,(cw-dw)/2,(ch-dh)/2,dw,dh);
      const tex=new THREE.CanvasTexture(canvas);
      tex.colorSpace=THREE.SRGBColorSpace;
      tex.anisotropy=renderer.capabilities.getMaxAnisotropy();
      resolve(tex);
    };
    img.onerror=reject;
    img.src=url;
  });
}

const muralData = [
  {id:'01',school:'SMK NEGERI 1 SRAGEN',area:'entrance',side:-1,distance:entranceMuralDistance,w:5.67,h:2.00,file:import.meta.env.BASE_URL+'mural-01-smk1-sragen.jpeg'},
  {id:'02',school:'SMP NEGERI 1 SRAGEN',area:'entrance',side:1,distance:entranceMuralDistance,w:5.67,h:2.00,file:import.meta.env.BASE_URL+'mural-02-smp1-sragen.jpeg'},
  {id:'03',school:'SMA NEGERI 1 SRAGEN',area:'inside',side:-1,z:interiorFirstZ,w:5.65,h:1.57,file:import.meta.env.BASE_URL+'mural-03-sma1-sragen.png'},
  {id:'04',school:'SMP NEGERI 5 SRAGEN',area:'inside',side:1,z:interiorFirstZ,w:5.65,h:1.57,file:import.meta.env.BASE_URL+'mural-04-smp5-sragen.jpg'},
  {id:'05',school:'SMP NEGERI 2 SRAGEN',area:'inside',side:-1,z:interiorSecondZ,w:3.57,h:1.58,file:import.meta.env.BASE_URL+'mural-05-smp2-sragen.png'},
  {id:'06',school:'SMA NEGERI 3 SRAGEN',area:'inside',side:1,z:interiorSecondZ,w:3.57,h:1.58,file:import.meta.env.BASE_URL+'mural-06-sma3-sragen.png'}
];

const frameMaterial=new THREE.MeshStandardMaterial({color:0x4b4c48,roughness:0.95});
function createMuralFrame(width,height){
  const frame=new THREE.Group();
  const border=0.045;
  const depth=0.04;
  const front=0.025;
  const bars=[
    [width+border*2,border,0,height/2+border/2],
    [width+border*2,border,0,-height/2-border/2],
    [border,height, width/2+border/2,0],
    [border,height,-width/2-border/2,0]
  ];
  for(const [barWidth,barHeight,x,y] of bars){
    const bar=new THREE.Mesh(
      new THREE.BoxGeometry(barWidth,barHeight,depth),
      frameMaterial
    );
    bar.position.set(x,y,front);
    frame.add(bar);
  }
  return frame;
}

const loading=document.querySelector('#loading');
Promise.all(muralData.map(async (item)=>{
  try{
    const texture=await imageTexture(item.file,item.w/item.h);
    const mat=new THREE.MeshStandardMaterial({map:texture,roughness:0.88,metalness:0});
    const panel=new THREE.Mesh(new THREE.PlaneGeometry(item.w,item.h),mat);
    const entranceSurface=item.area==='entrance'
      ?entranceWallSurface(item.side,item.distance)
      :null;
    const wallAngle=entranceSurface?entranceSurface.angle:0;
    panel.position.set(
      entranceSurface?entranceSurface.x:item.side*(wallX-wallThickness/2-0.035),
      item.h/2+0.48,
      entranceSurface?entranceSurface.z:item.z
    );
    const panelAngle=wallAngle-item.side*Math.PI/2;
    panel.rotation.y=panelAngle;
    panel.castShadow=false; panel.receiveShadow=true; scene.add(panel);
    const frame=createMuralFrame(item.w,item.h);
    frame.position.copy(panel.position);
    frame.rotation.copy(panel.rotation);
    scene.add(frame);
  }catch(e){console.warn('Could not load mural:',item.file,e);}
})).then(()=>{
  loading.style.display='none';
});

// Light from outside falls across the entrance and tunnel.
const entranceLight = new THREE.PointLight(0xffdfb0, 22, 13);
entranceLight.position.set(0,2.7,entranceMergeZ); scene.add(entranceLight);
for(let z=tunnelStart+3;z<tunnelEnd-2;z+=6){
  const ceilingLight=new THREE.PointLight(0xffe7ca,8,9,2);
  ceilingLight.position.set(0,wallHeight-0.35,z);
  scene.add(ceilingLight);
}
const exitLight = new THREE.PointLight(0xc5dcff,16,12);
exitLight.position.set(0,2.6,tunnelEnd-1.5); scene.add(exitLight);

// Camera look and first-person movement.
let yaw=Math.PI, pitch=0, pointerLocked=false, dragLook=false;
let dragPointerId=null;
let lastDragX=0, lastDragY=0;
let pointerLockWarningShown=false;
const keys={};
const direction=new THREE.Vector3();
const startScreen=document.querySelector('#start-screen');
const startButton=document.querySelector('#start-button');
const panelInfo=document.querySelector('#panel-info');
const isTouchDevice=navigator.maxTouchPoints>0;

function updateLook(dx,dy){
  yaw-=dx*0.0022;
  pitch=THREE.MathUtils.clamp(pitch-dy*0.0018,-1.15,1.15);
}

function enableDragLook(error){
  dragLook=true;
  if(!pointerLockWarningShown){
    console.warn('Pointer lock is unavailable; drag the mouse over the scene to look around.',error);
    pointerLockWarningShown=true;
  }
}

function requestLock(){
  const request=renderer.domElement.requestPointerLock;
  if(typeof request!=='function'){
    enableDragLook();
    return;
  }
  try{
    const result=request.call(renderer.domElement);
    if(result&&typeof result.catch==='function') result.catch(enableDragLook);
  }catch(error){
    enableDragLook(error);
  }
}

startButton.addEventListener('click',()=>{
  startScreen.style.display='none';
  dragLook=true;
  if(!isTouchDevice) requestLock();
});
document.addEventListener('pointerlockchange',()=>{
  pointerLocked=document.pointerLockElement===renderer.domElement;
  if(pointerLocked) dragPointerId=null;
});
document.addEventListener('pointerlockerror',()=>enableDragLook());
document.addEventListener('mousemove',(e)=>{
  if(!pointerLocked)return;
  updateLook(e.movementX,e.movementY);
});
renderer.domElement.addEventListener('pointerdown',e=>{
  if(!pointerLocked){
    dragPointerId=e.pointerId;
    lastDragX=e.clientX;
    lastDragY=e.clientY;
    renderer.domElement.setPointerCapture(e.pointerId);
  }
});
document.addEventListener('pointermove',e=>{
  if(dragLook&&dragPointerId===e.pointerId){
    updateLook(e.clientX-lastDragX,e.clientY-lastDragY);
    lastDragX=e.clientX;
    lastDragY=e.clientY;
  }
});
document.addEventListener('pointerup',e=>{
  if(dragPointerId===e.pointerId) dragPointerId=null;
});
document.addEventListener('pointercancel',e=>{
  if(dragPointerId===e.pointerId) dragPointerId=null;
});
document.addEventListener('keydown',e=>{keys[e.code]=true;});
document.addEventListener('keyup',e=>{keys[e.code]=false;});
document.querySelectorAll('[data-move-key]').forEach(button=>{
  const key=button.dataset.moveKey;
  button.addEventListener('pointerdown',e=>{
    e.preventDefault();
    keys[key]=true;
    button.setPointerCapture(e.pointerId);
  });
  const releaseKey=()=>{keys[key]=false;};
  button.addEventListener('pointerup',releaseKey);
  button.addEventListener('pointercancel',releaseKey);
});
window.addEventListener('blur',()=>{
  Object.keys(keys).forEach(key=>{keys[key]=false;});
});
document.addEventListener('pointerdown',e=>{
  if(!pointerLocked&&!dragLook&&startScreen.style.display==='none'&&e.target===renderer.domElement) requestLock();
});

function updatePanelLabel(){
  const {x,z}=camera.position;
  let label='AREA DEPAN · BIDANG 01 & 02';
  if(z>=entranceStart && z<tunnelStart){
    if(x<-1.2) label='ENTRANCE · JALUR KANAN';
    else if(x>1.2) label='ENTRANCE · JALUR KIRI';
    else label='ENTRANCE · AREA KOLAM';
  }else if(z>=tunnelStart){
    if(z<=(interiorFirstZ+interiorSecondZ)/2){
      label='LORONG UTAMA · BIDANG 03 & 04';
    }else if(z<tunnelEnd-2){
      label='LORONG UTAMA · BIDANG 05 & 06';
    }else{
      label='MENDEKATI PINTU KELUAR';
    }
  }
  panelInfo.textContent=label;
}

function isInsideWalkway(x,z){
  const clearance=0.3;
  const absX=Math.abs(x);
  const inPlaza=z>=approachStart-clearance && z<=entranceStart+clearance &&
    absX<=plazaWidth/2-clearance;
  const splitProgress=THREE.MathUtils.clamp(
    (z-entranceStart)/(entranceMergeZ-entranceStart),
    0,
    1
  );
  const outerHalfWidth=THREE.MathUtils.lerp(entranceOuterX,wallX,splitProgress);
  const islandHalfWidth=THREE.MathUtils.lerp(islandFrontHalfWidth,0,splitProgress);
  const inSplit=z>=entranceStart-clearance && z<entranceMergeZ &&
    absX>=islandHalfWidth+clearance &&
    absX<=outerHalfWidth-clearance;
  const inMainPath=z>=entranceMergeZ && z<=tunnelEnd+clearance &&
    absX<=wallX-clearance;
  return inPlaza||inSplit||inMainPath;
}

const clock=new THREE.Clock();
function animate(){
  requestAnimationFrame(animate);
  const dt=Math.min(clock.getDelta(),0.04);
  direction.set(0,0,0);
  const forward=(keys['KeyW']||keys['ArrowUp']?1:0)-(keys['KeyS']||keys['ArrowDown']?1:0);
  const strafe=(keys['KeyD']||keys['ArrowRight']?1:0)-(keys['KeyA']||keys['ArrowLeft']?1:0);
  const speed=(keys['ShiftLeft']||keys['ShiftRight']?6.0:3.0);
  const forwardVec=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));
  const rightVec=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));
  direction.addScaledVector(forwardVec,forward).addScaledVector(rightVec,strafe);
  if(direction.lengthSq()>0){
    direction.normalize();
    const currentX=camera.position.x;
    const currentZ=camera.position.z;
    const nextX=currentX+direction.x*speed*dt;
    const nextZ=currentZ+direction.z*speed*dt;
    if(isInsideWalkway(nextX,nextZ)){
      camera.position.x=nextX;
      camera.position.z=nextZ;
    }else{
      if(isInsideWalkway(nextX,currentZ)) camera.position.x=nextX;
      if(isInsideWalkway(currentX,nextZ)) camera.position.z=nextZ;
    }
  }
  camera.position.y=1.65;
  camera.rotation.order='YXZ';
  camera.rotation.y=yaw;
  camera.rotation.x=pitch;
  updatePanelLabel();
  renderer.render(scene,camera);
}
animate();

window.addEventListener('resize',()=>{
  camera.aspect=window.innerWidth/window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth,window.innerHeight);
});
