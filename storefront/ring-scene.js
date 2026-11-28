import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
export function createScene(host,{onLost=()=>{},mobile=()=>false}={}){
 const renderer=new THREE.WebGLRenderer({alpha:true,antialias:!mobile(),powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,mobile()?1.35:1.75));
 renderer.toneMapping=THREE.ACESFilmicToneMapping;
 renderer.toneMappingExposure=1.16;renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.setClearColor(0x000000,0);host.replaceChildren(renderer.domElement);
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(35,1,.1,50);
 const generator=new THREE.PMREMGenerator(renderer),room=new RoomEnvironment();
 const env=generator.fromScene(room,.04);scene.environment=env.texture;
 room.dispose();generator.dispose();
 const material=new THREE.MeshPhysicalMaterial({color:0xe6b451,metalness:1,roughness:.18,clearcoat:.22,clearcoatRoughness:.22,envMapIntensity:1.5});
 const points=[],sign=Math.sign,pow=Math.pow;
 for(let i=0;i<=48;i++){
  const t=-Math.PI/2+i*Math.PI*2/48,c=Math.cos(t),s=Math.sin(t);
  points.push(new THREE.Vector2(.85+.14*sign(c)*pow(Math.abs(c),.60),.18*sign(s)*pow(Math.abs(s),.60)));
 }
 const geometry=new THREE.LatheGeometry(points,mobile()?80:144);
 const a=new THREE.Mesh(geometry,material),b=new THREE.Mesh(geometry,material);
 scene.add(a,b);
 const key=new THREE.DirectionalLight(0xfff1dc,2.3);key.position.set(3,5,5);scene.add(key);
 const fill=new THREE.DirectionalLight(0xffffff,1.2);fill.position.set(-4,1,3);scene.add(fill);
 const rim=new THREE.DirectionalLight(0xffc477,1.7);rim.position.set(0,-3,-4);scene.add(rim);
 let lost=false,aspect=1;
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;onLost()},{once:true});
 function resize(){
  const w=host.clientWidth,h=host.clientHeight;if(!w||!h||lost)return;
  aspect=w/h;camera.aspect=aspect;camera.updateProjectionMatrix();renderer.setSize(w,h,false);
 }
 function draw({x=0,y=0,p=0,time=0,intensity=1}={}){
  if(lost)return;
  const m=mobile(),arc=Math.sin(p*Math.PI),end=Math.sin(p*Math.PI*2);
  const fx=Math.sin(time*.72)*.16*intensity,fy=Math.sin(time*.59+1)*.12*intensity;
  const tilt=Math.sin(time*.48)*.12*intensity;
  const spread=(m?.64:.76)+arc*(m?.23:.38)*intensity;
  const scale=m?1:1.16; a.scale.setScalar(scale);b.scale.setScalar(scale);
  a.position.set(-spread+x*.18+fx,.14-y*.13+fy,.06);
  b.position.set(spread+x*.18+fx*.82,-.14-y*.13-fy*.7,-.14);
  a.rotation.set(1.46+y*.24+arc*.32+tilt,-.36+x*.36+end*.58,-.33+tilt);
  b.rotation.set(1.34+y*.22-arc*.27-tilt,.41+x*.34-end*.54,.38-tilt);
  const fit=m?Math.max(4.45,5.6/Math.max(.55,aspect)):Math.max(4.7,4.5/Math.max(.6,aspect));
  camera.position.set(m?0:-.12,0,fit-arc*.32*intensity);
  camera.lookAt(0,0,0);renderer.render(scene,camera);
 }
 function dispose(){geometry.dispose();material.dispose();env.dispose();renderer.dispose();host.replaceChildren()}
 resize();draw({});return {draw,resize,dispose};
}
