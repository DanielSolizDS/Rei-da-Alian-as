import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
export function createScene(host,{onLost=()=>{},mobile=()=>false}={}){
 const renderer=new THREE.WebGLRenderer({alpha:true,antialias:false,powerPreference:'low-power'});
 const gl=renderer.getContext(),debug=gl.getExtension('WEBGL_debug_renderer_info');
 const software=debug&&/swiftshader|llvmpipe|software/i.test(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)||'');
 const pixelBudget=software?360000:mobile()?600000:1300000;
 let quality=1;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;
 renderer.toneMappingExposure=1.02;renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.setClearColor(0x000000,0);host.replaceChildren(renderer.domElement);
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(35,1,.1,50);
 const generator=new THREE.PMREMGenerator(renderer),room=new RoomEnvironment();
 const env=generator.fromScene(room,.04,.1,100,{size:128});scene.environment=env.texture;
 room.dispose();generator.dispose();
 const coinMaterial=new THREE.MeshPhysicalMaterial({color:0xc7a05f,metalness:1,roughness:.29,clearcoat:.10,clearcoatRoughness:.30,envMapIntensity:1.25});
 const silverMaterial=new THREE.MeshPhysicalMaterial({color:0xc9ced5,metalness:1,roughness:.22,clearcoat:.12,clearcoatRoughness:.24,envMapIntensity:1.25});
 const points=[],sign=Math.sign,pow=Math.pow;
 for(let i=0;i<=48;i++){
  const t=-Math.PI/2+i*Math.PI*2/48,c=Math.cos(t),s=Math.sin(t);
  points.push(new THREE.Vector2(.85+.14*sign(c)*pow(Math.abs(c),.60),.18*sign(s)*pow(Math.abs(s),.60)));
 }
 const geometry=new THREE.LatheGeometry(points,mobile()||software?80:128);
 const a=new THREE.Mesh(geometry,coinMaterial),b=new THREE.Mesh(geometry,silverMaterial);
 scene.add(a,b);
 const key=new THREE.DirectionalLight(0xfff1dc,1.3);key.position.set(3,5,5);scene.add(key);
 const fill=new THREE.DirectionalLight(0xffffff,.65);fill.position.set(-4,1,3);scene.add(fill);
 const rim=new THREE.DirectionalLight(0xe3e6ef,.9);rim.position.set(0,-3,-4);scene.add(rim);
 let lost=false,disposed=false,aspect=1,oldW=0,oldH=0,oldRatio=0,frames=0,lastFrameTime=0,slowFrames=0;
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;onLost()},{once:true});
 function resize(){
  const w=host.clientWidth,h=host.clientHeight;if(!w||!h||lost)return;
  const ratio=Math.min(devicePixelRatio||1,mobile()?1.25:1.5,Math.sqrt(pixelBudget/(w*h)))*quality;
  if(w===oldW&&h===oldH&&Math.abs(ratio-oldRatio)<.01)return;
  oldW=w;oldH=h;oldRatio=ratio;aspect=w/h;camera.aspect=aspect;camera.updateProjectionMatrix();renderer.setPixelRatio(ratio);renderer.setSize(w,h,false);
 }
 function draw({x=0,y=0,p=0,time=0,intensity=1}={}){
  if(lost||disposed)return;
  const now=performance.now();
  if(lastFrameTime&&now-lastFrameTime>90&&now-lastFrameTime<1500)slowFrames++;else slowFrames=Math.max(0,slowFrames-1);
  lastFrameTime=now;
  if(slowFrames>=8&&quality>.6){quality=Math.max(.6,quality*.82);slowFrames=0;resize()}
  const m=mobile(),arc=Math.sin(p*Math.PI),end=Math.sin(p*Math.PI*2);
  const fx=Math.sin(time*.72)*.16*intensity,fy=Math.sin(time*.59+1)*.12*intensity;
  const tilt=Math.sin(time*.48)*.12*intensity;
  const spread=(m?.55:aspect*.64)+arc*(m?.18:.24)*intensity;
  const scale=m?.73:1.14; a.scale.setScalar(scale);b.scale.setScalar(scale*.91);
  a.position.set(-spread+x*.18+fx,.11-y*.10+fy,.06);
  b.position.set(spread+x*.18+fx*.82,-.15-y*.10-fy*.7,-.14);
  a.rotation.set(1.44+y*.16+arc*.20+tilt,-.25+x*.23+end*.30,-.30+tilt);
  b.rotation.set(1.31+y*.16-arc*.19-tilt,.34+x*.24-end*.30,.35-tilt);
  const fit=m?Math.max(4.15,4.65/Math.max(.55,aspect)):4.65;
  camera.position.set(m?0:-.12,0,fit-arc*.32*intensity);
  camera.lookAt(0,0,0);renderer.render(scene,camera);host.dataset.frames=String(++frames);
 }
 function dispose(){if(disposed)return;disposed=true;geometry.dispose();coinMaterial.dispose();silverMaterial.dispose();env.dispose();renderer.dispose();host.replaceChildren();delete host.dataset.frames}
 resize();draw({});return {draw,resize,dispose};
}
