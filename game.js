import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

const scene=new THREE.Scene();
scene.background=new THREE.Color(0x91c8ed);
scene.fog=new THREE.Fog(0x91c8ed,75,230);
const camera=new THREE.PerspectiveCamera(65,innerWidth/innerHeight,.1,500);
const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setSize(innerWidth,innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.15;
document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xc8e7ff,0x52613a,2));
const sun=new THREE.DirectionalLight(0xffe2b0,2.7);
sun.position.set(-35,55,25);sun.castShadow=true;
sun.shadow.mapSize.set(1024,1024);scene.add(sun);

const materials={};
function mat(color,roughness=1){const key=color+':'+roughness;if(!materials[key])materials[key]=new THREE.MeshStandardMaterial({color,roughness});return materials[key];}
function mesh(geo,color,x,y,z,cast=true){const m=new THREE.Mesh(geo,mat(color));m.position.set(x,y,z);m.castShadow=cast;m.receiveShadow=true;scene.add(m);return m;}
function box(x,y,z,sx,sy,sz,color){return mesh(new THREE.BoxGeometry(sx,sy,sz),color,x,y,z);}
function tree(x,z,s=1){
 mesh(new THREE.CylinderGeometry(.18*s,.32*s,3.8*s,7),0x62462c,x,1.9*s,z);
 for(let i=0;i<5;i++){const leaf=mesh(new THREE.SphereGeometry(1.65*s,8,7),i%2?0x235d31:0x347b3c,x+(Math.random()-.5)*1.2*s,3.8*s+Math.random()*1.4*s,z+(Math.random()-.5)*1.2*s);leaf.scale.y=.7;}
}
function house(x,z,color){
 box(x,1.5,z,7,3,6,color);
 const roof=mesh(new THREE.ConeGeometry(5.5,2.5,4),0x71442c,x,4,z);roof.rotation.y=Math.PI/4;
 box(x,1,z+3.06,1.2,2,.12,0x382a1c);
 box(x-2,1.5,z+3.08,1.3,1,.12,0x91b9c7);
 box(x+2,1.5,z+3.08,1.3,1,.12,0x91b9c7);
}
const ground=mesh(new THREE.PlaneGeometry(400,400),0x597d42,0,0,0,false);ground.rotation.x=-Math.PI/2;
box(0,.025,0,9,.05,250,0x454947);box(-5.5,.03,0,2,.06,250,0x8c876f);box(5.5,.03,0,2,.06,250,0x8c876f);
for(let z=-115;z<120;z+=12)box(0,.06,z,.15,.02,5,0xd7d2a5);
for(let i=0;i<170;i++){const side=Math.random()<.5?-1:1;tree(side*(9+Math.random()*70),Math.random()*270-135,.65+Math.random()*1.45);}
house(-15,-15,0xd2b58a);house(16,-32,0xb7a080);house(-18,18,0xd8c5a3);house(18,30,0xc5a57d);house(-13,55,0xbda78c);

// Player: simple stylized 3D avatar; replaceable later with a GLB character.
const player=new THREE.Group();scene.add(player);
const body=mesh(new THREE.CapsuleGeometry(.42,.9,4,8),0x2364ad,0,1.2,0);body.position.set(0,1.2,0);body.parent=player;scene.remove(body);player.add(body);
const head=new THREE.Mesh(new THREE.SphereGeometry(.32,16,12),mat(0xb98058));head.position.y=2.05;head.castShadow=true;player.add(head);
const hair=new THREE.Mesh(new THREE.SphereGeometry(.33,12,8),mat(0x211b17));hair.scale.y=.55;hair.position.y=2.25;player.add(hair);
for(const side of [-1,1]){const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.14,.65,4,6),mat(0xb98058));arm.position.set(side*.55,1.25,0);arm.rotation.z=side*.15;player.add(arm);}

const keys={};addEventListener('keydown',e=>keys[e.key.toLowerCase()]=true);addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
const base=document.getElementById('joyBase'),knob=document.getElementById('joyKnob');
let joyX=0,joyY=0,active=false;
base.addEventListener('pointerdown',e=>{active=true;base.setPointerCapture(e.pointerId);updateJoy(e);});
base.addEventListener('pointermove',e=>{if(active)updateJoy(e);});
function updateJoy(e){const r=base.getBoundingClientRect();let x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,d=Math.hypot(x,y),max=38;if(d>max){x=x/d*max;y=y/d*max;}joyX=x/max;joyY=y/max;knob.style.left=38+x+'px';knob.style.top=38+y+'px';}
function resetJoy(){active=false;joyX=joyY=0;knob.style.left='38px';knob.style.top='38px';}
base.addEventListener('pointerup',resetJoy);base.addEventListener('pointercancel',resetJoy);
document.getElementById('action').addEventListener('click',()=>{document.getElementById('mission').innerHTML='MISI PERTAMA<br><b>Petualangan dimulai! Jelajahi jalan dan rumah di desa.</b>';});

const clock=new THREE.Clock(),look=new THREE.Vector3();
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.05);let x=joyX,z=joyY;
if(keys.w||keys.arrowup)z=-1;if(keys.s||keys.arrowdown)z=1;if(keys.a||keys.arrowleft)x=-1;if(keys.d||keys.arrowright)x=1;
const l=Math.hypot(x,z);if(l){x/=l;z/=l;player.position.x+=x*7.5*dt;player.position.z+=z*7.5*dt;player.rotation.y=Math.atan2(x,z);}
const desired=new THREE.Vector3(player.position.x,player.position.y+5,player.position.z+9);camera.position.lerp(desired,dt*3);look.set(player.position.x,1.2,player.position.z);camera.lookAt(look);renderer.render(scene,camera);}
animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
document.getElementById('loading').style.display='none';
