'use strict';
(()=>{
 const game=document.getElementById('portfolio-game'),launch=document.getElementById('game-launch'),viewport=document.getElementById('game-viewport'),world=document.getElementById('game-world'),stations=document.getElementById('game-stations'),walker=document.getElementById('game-walker'),targetMarker=document.getElementById('game-target');
 if(!game||!launch||!viewport||!world||!Array.isArray(projects))return;
 const get=id=>document.getElementById(id),W=1960,H=1360,start={x:980,y:681},mini=get('game-mini-map'),dot=get('game-mini-player'),nearby=get('game-nearby'),openBtn=get('game-open'),announce=get('game-announcement');
 const points=[{x:245,y:320,r:-6},{x:735,y:320,r:4},{x:1225,y:320,r:-4},{x:1715,y:320,r:6},{x:245,y:1050,r:4},{x:735,y:1050,r:-5},{x:1225,y:1050,r:5},{x:1715,y:1050,r:-4}];
 const entries=[],visited=new Set(),keys=new Set(),held=new Map(),directions={w:'up',arrowup:'up',a:'left',arrowleft:'left',s:'down',arrowdown:'down',d:'right',arrowright:'right'};
 let x=start.x,y=start.y,scale=1,camX=0,camY=0,nearest=null,frame=0,last=0,waypoint=null,jumpTimer=0,jumping=false,previousFocus=null,previousOverflow='',pendingHash=null,rendered=false;
 const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
 function motion(){return document.documentElement.dataset.motion!=='off'&&!matchMedia('(prefers-reduced-motion: reduce)').matches}
 function stationButton(e,i){
  const b=el('button','game-station'+(e.p?'':' game-landmark'));b.type='button';b.style.left=e.x+'px';b.style.top=e.y+'px';b.style.setProperty('--station-r',e.r+'deg');b.setAttribute('aria-label',(e.p?'Open project: ':'Visit section: ')+e.name);b.dataset.station=e.id;
  if(e.p){
   const art=el('div','game-station-image');art.style.setProperty('--station-bg',e.p.bg);art.append(el('span','game-station-fallback',e.name),image(e.p.cover,e.name,true));const cap=el('div','game-station-caption'),text=el('span');text.append(el('strong','',e.name),el('small','',e.p.category));cap.append(text,el('span','game-station-arrow','↗'));b.append(el('span','game-station-index','0'+(i+1)),art,cap);
  }else{b.style.setProperty('--landmark',e.color);const text=el('span');text.append(el('strong','',e.name),el('small','','EXPLORE ↗'));b.append(el('span','game-landmark-symbol',e.symbol),text)}
  b.addEventListener('click',()=>{if(!game.open||dialog.open)return;activate(e)});stations.append(b);e.node=b;
  const m=el('span','game-mini-marker'+(e.p?'':' is-landmark'));m.style.left=(e.x/W*100)+'%';m.style.top=(e.y/H*100)+'%';mini.append(m);e.marker=m;
 }
 function build(){
  if(rendered)return;rendered=true;
  projects.forEach((p,i)=>{const pos=points[i];if(!pos)return;const e={...pos,id:p.id,name:p.name,p};entries.push(e);stationButton(e,i)});
  [{id:'services',name:'Services',x:270,y:680,r:-5,symbol:'✳',color:'#ffca43'},{id:'ui-lab',name:'UI / UX Lab',x:665,y:680,r:4,symbol:'⌘',color:'#d8c2fa'},{id:'toolkit',name:'My tools',x:1295,y:680,r:-4,symbol:'✦',color:'#b5ec83'},{id:'contact',name:'Contact',x:1690,y:680,r:5,symbol:'↗',color:'#ffad94'}].forEach(e=>{entries.push(e);stationButton(e,0)});
 }
 function measure(){
  if(!game.open)return;const vw=viewport.clientWidth,vh=viewport.clientHeight;
  scale=vw<480?.68:vw<820?.78:.95;
  scale=Math.max(scale,vw/W,vh/H);render();
 }
 function render(){
  const vw=viewport.clientWidth,vh=viewport.clientHeight;
  camX=clamp(x*scale-vw/2,0,Math.max(0,W*scale-vw));camY=clamp(y*scale-vh/2,0,Math.max(0,H*scale-vh));
  world.style.transform='translate3d('+(-camX)+'px,'+(-camY)+'px,0) scale('+scale+')';
  walker.style.transform='translate3d('+(x-33)+'px,'+(y-88)+'px,0)';
  dot.style.left=(x/W*100)+'%';dot.style.top=(y/H*100)+'%';get('game-coords').textContent=Math.round(x)+' / '+Math.round(y);
  let next=null,best=Infinity;for(const e of entries){const d=Math.hypot(x-e.x,y-e.y);if(d<best&&d<185){next=e;best=d}}
  if(next!==nearest){nearest?.node.classList.remove('is-near');nearest=next;nearest?.node.classList.add('is-near');nearby.textContent=nearest?nearest.name:'Explore the creative map';openBtn.disabled=!nearest;openBtn.setAttribute('aria-label',nearest?'Open '+nearest.name:'Move near a destination to open it');if(nearest)announce.textContent='Near '+nearest.name+'. Press E or Open.'}
 }
 function clearInput(){keys.clear();held.clear();waypoint=null;targetMarker.hidden=true;walker.classList.remove('is-moving');document.querySelectorAll('[data-game-dir]').forEach(b=>b.classList.remove('is-held'))}
 function activate(e){
  if(!e||dialog.open)return;clearInput();
  if(e.p){
   visited.add(e.id);e.node.classList.add('is-visited');e.marker.classList.add('is-visited');get('game-visited').textContent=String(visited.size).padStart(2,'0')+' / '+String(projects.length).padStart(2,'0')+' explored';
   detail(e.p);announce.textContent='Opened '+e.name;
  }else{pendingHash='#'+e.id;game.close()}
 }
 function jump(){
  if(!game.open||dialog.open||jumping)return;jumping=true;walker.classList.add('is-jumping');
  clearTimeout(jumpTimer);jumpTimer=setTimeout(()=>{jumping=false;walker.classList.remove('is-jumping')},motion()?450:90);
  announce.textContent='Jump!';
 }
 function move(dx,dy){x=clamp(x+dx,38,W-38);y=clamp(y+dy,104,H-32)}
 function tick(now){
  if(!game.open)return;const dt=Math.min(.045,(now-last||0)/1000);last=now;
  let dx=0,dy=0;const activeDirs=new Set([...Array.from(keys).map(k=>directions[k]),...held.values()]);
  if(!dialog.open){dx=Number(activeDirs.has('right'))-Number(activeDirs.has('left'));dy=Number(activeDirs.has('down'))-Number(activeDirs.has('up'));const len=Math.hypot(dx,dy);
   if(len){waypoint=null;targetMarker.hidden=true;move(dx/len*365*dt,dy/len*365*dt)}
   else if(waypoint){const tx=waypoint.x-x,ty=waypoint.y-y,d=Math.hypot(tx,ty),step=365*dt;if(d<=step+2){x=waypoint.x;y=waypoint.y;waypoint=null;targetMarker.hidden=true}else{move(tx/d*step,ty/d*step)}}
  }
  walker.classList.toggle('is-moving',!dialog.open&&(dx!==0||dy!==0||!!waypoint));render();frame=requestAnimationFrame(tick);
 }
 function begin(){
  if(game.open||dialog.open)return;build();previousFocus=document.activeElement;previousOverflow=document.body.style.overflow;pendingHash=null;game.showModal();document.body.style.overflow='hidden';clearInput();viewport.focus({preventScroll:true});measure();last=performance.now();cancelAnimationFrame(frame);frame=requestAnimationFrame(tick);announce.textContent='Game started. Use arrow keys or W A S D to move, Space to jump.';
 }
 function reset(){clearInput();x=start.x;y=start.y;walker.classList.remove('is-jumping');jumping=false;render();viewport.focus({preventScroll:true});announce.textContent='Returned to the starting point.'}
 launch.addEventListener('click',begin);get('game-exit').addEventListener('click',()=>game.close());get('game-reset').addEventListener('click',reset);get('game-jump').addEventListener('click',jump);openBtn.addEventListener('click',()=>activate(nearest));
 game.addEventListener('cancel',()=>clearInput());game.addEventListener('close',()=>{cancelAnimationFrame(frame);clearTimeout(jumpTimer);jumping=false;walker.classList.remove('is-jumping');clearInput();document.body.style.overflow=previousOverflow;if(pendingHash){const dest=document.querySelector(pendingHash);history.replaceState(null,'',location.pathname+location.search+pendingHash);dest?.scrollIntoView({behavior:motion()?'smooth':'auto'});pendingHash=null}else if(previousFocus?.isConnected)previousFocus.focus({preventScroll:true})});
 dialog.addEventListener('close',()=>{if(game.open){document.body.style.overflow='hidden';viewport.focus({preventScroll:true});clearInput()}});
 function isControl(t){return t instanceof Element&&!!t.closest('input,textarea,select,button,a,[contenteditable]:not([contenteditable=false]),[role=button]')}
 document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return;
  const k=e.key.toLowerCase();if(dialog.open)return;
  if(!game.open){if(k===' '&&!e.repeat&&!isControl(e.target)){e.preventDefault();begin()}return}
  if(k in directions){e.preventDefault();keys.add(k);waypoint=null;targetMarker.hidden=true;return}
  if(k===' '&&!isControl(e.target)){e.preventDefault();if(!e.repeat)jump();return}
  if((k==='e'||k==='enter')&&!isControl(e.target)){e.preventDefault();if(!e.repeat)activate(nearest)}
 },true);
 document.addEventListener('keyup',e=>{keys.delete(e.key.toLowerCase())});window.addEventListener('blur',clearInput);
 viewport.addEventListener('click',e=>{if(e.target.closest('button')||dialog.open)return;const b=viewport.getBoundingClientRect();waypoint={x:clamp((e.clientX-b.left+camX)/scale,38,W-38),y:clamp((e.clientY-b.top+camY)/scale,104,H-32)};targetMarker.style.left=waypoint.x+'px';targetMarker.style.top=waypoint.y+'px';targetMarker.hidden=false;viewport.focus({preventScroll:true})});
 for(const b of document.querySelectorAll('[data-game-dir]')){
  const dir=b.dataset.gameDir;function release(e){held.delete(e.pointerId);b.classList.remove('is-held')}
  b.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();b.setPointerCapture(e.pointerId);held.set(e.pointerId,dir);b.classList.add('is-held');waypoint=null;targetMarker.hidden=true;const delta={up:[0,-18],down:[0,18],left:[-18,0],right:[18,0]}[dir];move(...delta);render()});
  b.addEventListener('pointerup',release);b.addEventListener('pointercancel',release);b.addEventListener('lostpointercapture',release);
  b.addEventListener('click',e=>{if(e.detail!==0)return;const d={up:[0,-65],down:[0,65],left:[-65,0],right:[65,0]}[dir];move(...d);render()});
 }
 if('ResizeObserver'in window)new ResizeObserver(measure).observe(viewport);else addEventListener('resize',measure);
})();
