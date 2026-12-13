
const $=id=>document.getElementById(id),page=$('page'),host=$('stage'),N=66000,MODEL="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20261115_071021_742152ba-5554-4270-9dc5-286bcff36a1a.glb";
const ns='http://www.w3.org/2000/svg',circles=[];
for(let i=0;i<96;i++){const a=i/96*Math.PI*2-Math.PI/2,c=document.createElementNS(ns,'circle');c.setAttribute('cx',(92*Math.cos(a)).toFixed(2));c.setAttribute('cy',(92*Math.sin(a)).toFixed(2));c.setAttribute('r','1.6');$('ring').append(c);circles.push(c)}
function progress(f,label){const n=Math.round(Math.max(0,Math.min(1,f))*100);$('load-number').textContent=String(n).padStart(3,'0');$('loader').setAttribute('aria-valuenow',n);if(label)$('load-label').textContent=label;circles.forEach((c,i)=>c.toggleAttribute('data-on',i/96<f))}
const media=matchMedia('(prefers-reduced-motion: reduce)');let preference=true;try{preference=localStorage.getItem('omar-motion')!=='off'}catch(e){}let reduced=media.matches||!preference;
function motionUI(){document.documentElement.dataset.reduced=String(reduced);$('motion').textContent=reduced?'Motion off':'Motion on';$('motion').setAttribute('aria-pressed',String(!reduced));$('motion').disabled=media.matches;$('orbit').disabled=reduced}motionUI();
function fail(e){console.error('Particle study:',e);page.dataset.phase='error';$('error').hidden=false;$('error-text').textContent='The 3D model or WebGL renderer could not be initialized. Your portfolio remains available.';$('state').textContent='Motion study unavailable.'}
$('retry').onclick=()=>location.reload();
async function run(){
const [THREE,{GLTFLoader},{MeshSurfaceSampler}]=await Promise.all([import('three'),import('three/addons/loaders/GLTFLoader.js'),import('three/addons/math/MeshSurfaceSampler.js')]);
const response=await fetch(MODEL);if(!response.ok)throw Error('Model HTTP '+response.status);const size=Number(response.headers.get('content-length'))||0;let bytes;
if(response.body){const reader=response.body.getReader(),chunks=[];let received=0;for(;;){const {done,value}=await reader.read();if(done)break;chunks.push(value);received+=value.length;progress(size?Math.min(.99,received/size):Math.min(.95,received/1500000))}bytes=new Uint8Array(received);let off=0;for(const c of chunks){bytes.set(c,off);off+=c.length}}else bytes=new Uint8Array(await response.arrayBuffer());
progress(1,'Preparing point cloud');
const gltf=await new GLTFLoader().parseAsync(bytes.buffer,MODEL.slice(0,MODEL.lastIndexOf('/')+1));gltf.scene.updateMatrixWorld(true);let mesh=null;gltf.scene.traverse(o=>{if(o.isMesh&&!mesh)mesh=o});if(!mesh)throw Error('No mesh found');
const geo=mesh.geometry.clone().applyMatrix4(mesh.matrixWorld);if(!geo.attributes.normal)geo.computeVertexNormals();
const sampler=new MeshSurfaceSampler(new THREE.Mesh(geo)).build(),v=new THREE.Vector3(),n=new THREE.Vector3(),M=N*5,cand=new Float32Array(M*6),voxel=new Map(),leaves=[],keys=new Int32Array(M),heightMap=new Map();
const pack=(x,y,z)=>(x+128)*65536+(y+128)*256+(z+128),cell=(x,y)=>Math.round((x+.5)*100)*200+Math.round((y+.5)*100);
for(let i=0;i<M;i++){sampler.sample(v,n);const a=i*6;cand[a]=v.x;cand[a+1]=v.y;cand[a+2]=v.z;cand[a+3]=n.x;cand[a+4]=n.y;cand[a+5]=n.z;const k=pack(Math.floor(v.x/.022),Math.floor(v.y/.022),Math.floor(v.z/.022));keys[i]=k;const leaf=v.x>.13&&v.y>.6&&(v.x-.02)**2+(v.z+.06)**2>.035;if(leaf){if(Math.random()<.6)leaves.push(i)}else voxel.set(k,(voxel.get(k)||0)+1);if(n.z>=.2&&Math.abs(v.x)<=.32&&v.y>=.2&&v.y<=.45){const h=cell(v.x,v.y);heightMap.set(h,Math.max(heightMap.get(h)??-1,v.z))}}
const pos=[],norm=[],rand=[],parts=[],shade=[];
function push(x,y,z,nx,ny,nz,part,ridge=0,thin=0){pos.push(x*2.8,y*2.8-.68,z*2.8);norm.push(nx,ny,nz);rand.push(Math.random());parts.push(part);shade.push(ridge,thin)}
const height=(x,y)=>{let m=-1;for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)m=Math.max(m,heightMap.get(cell(x+i*.01,y+j*.01))??-1);return m};
const W=.215,clear=.028,top=x=>.378-.022*(x/W)**2,low=x=>.282+.032*Math.exp(-((x/.034)**2))+.026*(x/W)**4;
let front=-1;for(let x=-.06;x<=.061;x+=.01)for(let y=.30;y<=.361;y+=.01)front=Math.max(front,height(x,y));front=(front>-.5?front:.38)+clear;let wrap=Infinity;
for(let x=-W;x<=W;x+=.01){if(Math.abs(x)<.05)continue;let need=-1;for(let y=low(x);y<=top(x)+.001;y+=.01)need=Math.max(need,height(x,y));if(need>-.5)wrap=Math.min(wrap,(front-need-.7*clear)/(x*x))}if(!Number.isFinite(wrap)||wrap<.3)wrap=2.4;wrap=Math.min(wrap,4);
const R=Math.random;function visor(x,y,d,part){const nx=2*wrap*x,l=Math.hypot(nx,1);push(x+(R()-.5)*.002,y+(R()-.5)*.002,front-wrap*x*x+d,nx/l,0,1/l,part,0,.1)}
for(let i=0;i<950;i++){const x=(R()*2-1)*W;visor(x,top(x)-R()**2*.016,.004,3)}
for(let i=0;i<380;i++){const x=(R()*2-1)*W;visor(x,low(x)+R()*.006,.002,3)}
for(const sign of [-1,1])for(let i=0;i<70;i++){const x=sign*W;visor(x,low(x)+R()*(top(x)-low(x)),.003,3)}
for(let i=0;i<1500;i++){const x=(R()*2-1)*W;visor(x,low(x)+R()*(top(x)-low(x)),.001,4)}
for(const sign of [-1,1])for(let i=0;i<70;i++){const t=R(),x=sign*(W+.03*t);push(x,top(sign*W)-.008+(R()-.5)*.006,front-wrap*W*W-.15*t,sign,0,0,3,0,.1)}
const target=N-parts.length,leafCount=Math.min(leaves.length,Math.floor(target*.16));for(let i=0;i<leafCount;i++){const q=leaves[i]*6;push(...cand.subarray(q,q+6),2,0,.3)}
let cap=1;const needed=N-parts.length;while(cap<256){let total=0;for(const count of voxel.values())total+=Math.min(count,cap);if(total>=needed*1.8)break;cap++}const used=new Map(),pool=[];for(let i=0;i<M;i++){const q=i*6,x=cand[q],y=cand[q+1],z=cand[q+2];if(x>.13&&y>.6&&(x-.02)**2+(z+.06)**2>.035)continue;const k=keys[i],c=used.get(k)||0;if(c>=cap)continue;used.set(k,c+1);pool.push(i)}
for(let i=pool.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
if(!pool.length)throw Error('Empty surface sample');for(let i=0;parts.length<N;i++){const j=pool[i%pool.length],q=j*6,count=voxel.get(keys[j])||1;push(...cand.subarray(q,q+6),0,0,Math.max(0,1-count/22)*.32)}

// Surface-neighbour shading: local ridge and density values from the original mesh samples.
const shadeR=.03,shadeR2=shadeR*shadeR,shadeGrid=new Map(),half=M>>1,chain=new Int32Array(half);chain.fill(-1);
for(let i=0;i<half;i++){const a=i*6,k=pack(Math.floor(cand[a]/shadeR),Math.floor(cand[a+1]/shadeR),Math.floor(cand[a+2]/shadeR));chain[i]=shadeGrid.get(k)??-1;shadeGrid.set(k,i)}
const ridgeValues=new Float32Array(N),densityValues=new Uint16Array(N);
for(let i=0;i<N;i++){const a=i*3,x=pos[a]/2.8,y=(pos[a+1]+.68)/2.8,z=pos[a+2]/2.8,gx=Math.floor(x/shadeR),gy=Math.floor(y/shadeR),gz=Math.floor(z/shadeR);let sx=0,sy=0,sz=0,count=0;
for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)for(let dz=-1;dz<=1;dz++){let j=shadeGrid.get(pack(gx+dx,gy+dy,gz+dz))??-1;while(j>=0){const q=j*6,ox=cand[q]-x,oy=cand[q+1]-y,oz=cand[q+2]-z;if(ox*ox+oy*oy+oz*oz<=shadeR2){sx+=ox;sy+=oy;sz+=oz;count++}j=chain[j]}}
densityValues[i]=Math.min(65535,count);ridgeValues[i]=count?-(sx*norm[a]+sy*norm[a+1]+sz*norm[a+2])/(count*shadeR):0}
const absR=Float32Array.from(ridgeValues,Math.abs).sort(),dens=Uint16Array.from(densityValues).sort(),r90=Math.max(.015,absR[Math.floor(N*.9)]),median=Math.max(1,dens[N>>1]);let glintMin=Infinity,glintMax=-Infinity;
for(let i=0;i<N;i++){shade[i*2]=Math.max(-1,Math.min(1,ridgeValues[i]/r90));shade[i*2+1]=Math.max(0,Math.min(1,1-densityValues[i]/(.55*median)));if(parts[i]>1.5){glintMin=Math.min(glintMin,pos[i*3]);glintMax=Math.max(glintMax,pos[i*3])}}
geo.dispose();
const geometry=new THREE.BufferGeometry();geometry.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geometry.setAttribute('aNormal',new THREE.Float32BufferAttribute(norm,3));geometry.setAttribute('aRand',new THREE.Float32BufferAttribute(rand,1));geometry.setAttribute('aPart',new THREE.Float32BufferAttribute(parts,1));geometry.setAttribute('aShade',new THREE.Float32BufferAttribute(shade,2));
const renderer=new THREE.WebGLRenderer({antialias:false,powerPreference:'high-performance'});renderer.setClearColor(0x0f110d,1);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));host.append(renderer.domElement);const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(30,1,.1,100),targetV=new THREE.Vector3(0,-.15,0),light=new THREE.Vector3(-1.4,1.2,2.6),lightTarget=light.clone(),head=new THREE.Vector2(),headTarget=new THREE.Vector2(),pointer=new THREE.Vector2(),plane=new THREE.Plane(new THREE.Vector3(0,0,1),-2.6),ray=new THREE.Raycaster();
const uniforms={uTime:{value:0},uAssemble:{value:reduced?1:0},uSize:{value:26*renderer.getPixelRatio()},uGlint:{value:-9},uShine:{value:99},uHead:{value:head},uLight:{value:light},uRingCenter:{value:new THREE.Vector3(0,-.15,0)},uRingRadius:{value:1},uInk:{value:new THREE.Color('#c9d4b8')},uBlue:{value:new THREE.Color('#7fa8a3')},uCream:{value:new THREE.Color('#f0e5c8')}};
const material=new THREE.ShaderMaterial({uniforms,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:`
attribute vec3 aNormal;attribute float aRand,aPart;attribute vec2 aShade;
uniform float uTime,uAssemble,uSize,uGlint,uShine,uRingRadius;uniform vec2 uHead;uniform vec3 uLight,uRingCenter;
varying float vB,vShine,vGlint,vPart,vAlpha;
mat3 ry(float a){float c=cos(a),s=sin(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);}
mat3 rx(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}
void main(){float h=smoothstep(-1.3,-.6,position.y);mat3 rot=ry(uHead.x*(.25+.75*h))*rx(uHead.y*h);vec3 p=rot*(position-vec3(0.,-1.,0.))+vec3(0.,-1.,0.);vec3 n=normalize(rot*aNormal);p+=n*sin(uTime*1.4+aRand*60.)*.006;
float r2=fract(sin(aRand*91.7)*43758.5453),t=clamp((uAssemble-aRand*.45)/.55,0.,1.),e=t<.5?4.*t*t*t:1.-pow(-2.*t+2.,3.)*.5;
vec3 start=uRingCenter+vec3(cos(aRand*6.283185),sin(aRand*6.283185),0.)*uRingRadius*(1.+(r2-.5)*.06);vec3 pp=mix(start,p,e)+vec3(sin(aRand*40.+uTime*.3),cos(aRand*31.),.9+r2*1.4)*sin(e*3.14159)*.45;
vec3 L=uLight-p;float lit=max(dot(n,normalize(L)),0.)/(1.+dot(L,L)*.32),key=max(dot(n,normalize(vec3(-.5,.6,.7))),0.),facing=(mat3(viewMatrix)*n).z,rim=pow(1.-abs(facing),3.);
float b=(.30+key*.22+lit*1.5+rim*.14)*mix(.55,1.,smoothstep(-.3,.25,facing));b*=1.+aShade.x*(aShade.x>0.?.7:.5);b+=aShade.y*(.26+key*.3);if(aPart>1.5)b*=.88;if(aPart>2.5)b*=.82;if(aPart>3.5)b*=.7;b*=.7+r2*.5;
float g=aPart>1.5?1.-smoothstep(0.,.09,abs(position.x-uGlint)):0.;float band=p.y-p.x*.5-uShine;float sh=exp(-band*band*4.);vB=b+g*1.2+sh*1.3;vShine=sh;vGlint=g;vPart=aPart;vAlpha=mix(.24,1.,e);
vec4 mv=viewMatrix*vec4(pp,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(uSize*(.45+r2*r2*1.3)*(1.+sh*.6)/max(1.,-mv.z),.65,7.5);}
`,fragmentShader:`uniform vec3 uInk,uBlue,uCream;varying float vB,vShine,vGlint,vPart,vAlpha;void main(){float r=length(gl_PointCoord-.5);if(r>.5)discard;float a=exp(-16.*r*r)*vAlpha;vec3 c=mix(uInk,uCream,vShine*.6);if(vPart>3.5)c=mix(c,uBlue,.6);c=mix(c,uBlue,vGlint*.7);gl_FragColor=vec4(c*vB,a);}`});
const bust=new THREE.Points(geometry,material);bust.frustumCulled=false;scene.add(bust);
const dustGeo=new THREE.BufferGeometry(),dp=[],dr=[];for(let i=0;i<900;i++){dp.push((R()-.5)*18,(R()-.5)*12,-6+R()*8);dr.push(R())}dustGeo.setAttribute('position',new THREE.Float32BufferAttribute(dp,3));dustGeo.setAttribute('aRand',new THREE.Float32BufferAttribute(dr,1));
const dustMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{t:{value:0},on:{value:0},sz:{value:22*renderer.getPixelRatio()}},vertexShader:`attribute float aRand;uniform float t,on,sz;varying float b;void main(){vec3 p=position;p.y=mod(p.y+6.+t*(.03+aRand*.05),12.)-6.;p.x+=sin(t*.2+aRand*40.)*.15;vec4 mv=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=sz*(.5+aRand)/max(1.,-mv.z);b=(.1+aRand*.18)*on;}`,fragmentShader:`varying float b;void main(){float r=length(gl_PointCoord-.5);if(r>.5)discard;gl_FragColor=vec4(.79,.83,.72,exp(-16.*r*r)*b);}`});
const dust=new THREE.Points(dustGeo,dustMat);dust.frustumCulled=false;scene.add(dust);
const lightGeo=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute([0,0,0],3)),lightMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{sz:{value:240*renderer.getPixelRatio()},on:{value:0}},vertexShader:`uniform float sz,on;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=sz*on/max(1.,-mv.z);}`,fragmentShader:`void main(){float r=2.*length(gl_PointCoord-.5);float a=(1.-smoothstep(.08,.14,r))*.9+exp(-4.*r)*.45+exp(-12.*r)*.7;gl_FragColor=vec4(.92,1.,.89,a);}`});
const lightPoint=new THREE.Points(lightGeo,lightMat);lightPoint.frustumCulled=false;scene.add(lightPoint);
let baseDistance=8.77,baseTarget=-.15,active=false,touchActive=false,lastPointer=0,orbitStart=-1,clock=reduced?2.6:0,last=performance.now(),settled=false,frameId=0;
function resize(){const w=host.clientWidth,h=host.clientHeight,a=w/h;camera.aspect=a;baseDistance=Math.max(2.35/Math.tan(Math.PI/12),1.7/(Math.tan(Math.PI/12)*a));if(w<850)baseDistance=Math.max(baseDistance,2.6/Math.tan(Math.PI/12));baseTarget=w<850?.15:-.15;camera.position.set(0,baseTarget,baseDistance);camera.lookAt(0,baseTarget,0);camera.updateProjectionMatrix();renderer.setSize(w,h,false);uniforms.uRingCenter.value.set(0,baseTarget,0);uniforms.uRingRadius.value=92*2*baseDistance*Math.tan(Math.PI/12)/h}resize();addEventListener('resize',resize);
function track(e){const b=host.getBoundingClientRect();pointer.set((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2);active=true;touchActive=e.pointerType==='touch';lastPointer=performance.now()}
host.addEventListener('pointermove',track,{passive:true});host.addEventListener('pointerdown',track,{passive:true});host.addEventListener('pointerleave',()=>active=false);host.addEventListener('pointerup',e=>{if(e.pointerType==='touch')lastPointer=performance.now()});
function stopOrbit(){orbitStart=-1;$('orbit').setAttribute('aria-pressed','false');$('orbit').innerHTML='▶ <span>Cinematic orbit</span>';$('orbit-fill').style.transform='scaleX(0)'}
$('orbit').onclick=()=>{if(reduced)return;if(orbitStart>=0){stopOrbit();return}orbitStart=clock;$('orbit').setAttribute('aria-pressed','true');$('orbit').innerHTML='■ <span>Stop orbit</span>';$('state').textContent='Cinematic camera sequence started.'};
function motionChange(){reduced=media.matches||!preference;motionUI();if(reduced){stopOrbit();clock=Math.max(2.6,clock);uniforms.uAssemble.value=1;page.dataset.phase='ready';settled=true}}
$('motion').onclick=()=>{preference=!preference;try{localStorage.setItem('omar-motion',preference?'on':'off')}catch(e){}motionChange()};media.addEventListener('change',motionChange);
const smooth=(dt,k)=>1-Math.exp(-dt*k),mix=(a,b,t)=>a+(b-a)*t;
function draw(now){frameId=requestAnimationFrame(draw);const dt=Math.min(.05,(now-last)/1000);last=now;if(!reduced)clock+=Math.max(0,dt);const t=clock;uniforms.uTime.value=reduced?0:t;uniforms.uAssemble.value=reduced?1:Math.min(1,t/2.6);
if(!settled&&uniforms.uAssemble.value>.55){settled=true;page.dataset.phase='ready';page.dataset.points=String(N);$('state').textContent='66,000 points ready.'}
let angle=0,dolly=1,ty=baseTarget;if(orbitStart>=0&&!reduced){const p=Math.min(1,(t-orbitStart)/12),e=.5-.5*Math.cos(p*Math.PI*2);angle=Math.sin(p*Math.PI*2)*.25;dolly=1-.19*e;ty=baseTarget+.3*e;$('orbit-fill').style.transform='scaleX('+p+')';if(p>=1)stopOrbit()}
const ca=reduced?1:smooth(dt,3);camera.position.lerp(new THREE.Vector3(Math.sin(angle)*baseDistance*dolly,ty,Math.cos(angle)*baseDistance*dolly),ca);targetV.y=mix(targetV.y,ty,ca);camera.lookAt(targetV);camera.updateMatrixWorld();
if(active&&touchActive&&now-lastPointer>1500)active=false;if(active){ray.setFromCamera(pointer,camera);ray.ray.intersectPlane(plane,lightTarget);headTarget.set(pointer.x*.43,-pointer.y*.17)}else{lightTarget.set(1.9*Math.sin(.45*t),.5+.8*Math.cos(.33*t),2.6);headTarget.set(.25*Math.sin(.45*t),-.1*Math.cos(.33*t))}
light.lerp(lightTarget,reduced?1:smooth(dt,5));head.lerp(reduced?new THREE.Vector2():headTarget,reduced?1:smooth(dt,3));
const sh=(t-2.34)/2.2;uniforms.uShine.value=!reduced&&sh>=0&&sh<=1?2.8-(1-(1-sh)**2)*7.4:99;const g=(t-4.6)%4.2;uniforms.uGlint.value=!reduced&&t>=4.6&&g<.9?glintMin-.15+(glintMax-glintMin+.3)*g/.9:-9;
dustMat.uniforms.t.value=reduced?0:t;dustMat.uniforms.on.value=reduced?1:Math.min(1,t*.8);lightMat.uniforms.on.value=reduced?1:Math.min(1,uniforms.uAssemble.value*1.6);lightPoint.position.copy(light);renderer.render(scene,camera)}
progress(1,'66,000 dots');if(!reduced)await new Promise(r=>setTimeout(r,380));last=performance.now();page.dataset.points=String(N);frameId=requestAnimationFrame(draw);document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frameId);frameId=0}else if(!frameId){last=performance.now();frameId=requestAnimationFrame(draw)}});renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();cancelAnimationFrame(frameId);fail(Error('WebGL context lost'))});
}
run().catch(fail);
