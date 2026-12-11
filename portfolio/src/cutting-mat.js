'use strict';
(()=>{
const board=document.getElementById('cut-stickers'),status=document.getElementById('cut-board-status');
if(!board||!Array.isArray(projects))return;
const byId=id=>document.getElementById(id);
const find=id=>projects.find(p=>p.id===id);
const data=[
{project:'study-studio',label:'STUDY STUDIO',kind:'study',x:.04,y:.02,r:-9},
{label:'DESIGN + AI',kind:'burst',x:.51,y:.02,r:10,link:'#toolkit'},
{label:'Ai / Ps',kind:'adobe',x:.99,y:.03,r:7,link:'#toolkit'},
{project:'soul',label:'SOUL COFFEE',kind:'soul',x:.01,y:.42,r:8},
{project:'challenge-box',label:'DOUBLE A',kind:'challenge',x:.51,y:.42,r:-7},
{label:'UI / UX',kind:'ui',x:1,y:.43,r:10,link:'#ui-lab'},
{label:'MAKE / IT BOLD',kind:'bold',x:.04,y:1,r:-7,link:'#services'},
{project:'shebak',label:'SHEBAK',kind:'shebak',x:.51,y:1,r:8},
{label:'FIGMA + GPT',kind:'tools',x:1,y:1,r:-9,link:'#toolkit'}
];
const slots=data.map(d=>({x:d.x,y:d.y,r:d.r}));
const items=[];let z=10,active=null,suppress=null,suppressUntil=0;
function artwork(kind){
 const designs={
 burst:'<svg viewBox="0 0 200 156" aria-hidden="true"><path d="M100 8 118 35 152 19 159 49 193 56 174 80 190 109 156 114 145 145 115 128 95 149 76 124 41 139 37 109 8 99 25 76 9 49 42 43 52 13 81 32Z" fill="#ffc52c" stroke="#fff8e7" stroke-width="12" stroke-linejoin="round"/><path d="M100 8 118 35 152 19 159 49 193 56 174 80 190 109 156 114 145 145 115 128 95 149 76 124 41 139 37 109 8 99 25 76 9 49 42 43 52 13 81 32Z" fill="#ffc52c" stroke="#16291e" stroke-width="3" stroke-linejoin="round"/><text x="100" y="68" text-anchor="middle" font-size="31" font-weight="800" fill="#172b21">DESIGN</text><text x="100" y="102" text-anchor="middle" font-size="40" font-weight="800" fill="#172b21">+ AI</text></svg>',
 adobe:'<svg viewBox="0 0 195 142" aria-hidden="true"><g transform="rotate(-9 52 70)"><rect x="10" y="20" width="90" height="105" rx="20" fill="#342009" stroke="#fff8e7" stroke-width="10"/><rect x="10" y="20" width="90" height="105" rx="20" fill="#342009" stroke="#15251d" stroke-width="2"/><text x="55" y="89" text-anchor="middle" font-size="46" font-weight="800" fill="#ff9b22">Ai</text></g><g transform="rotate(8 139 67)"><rect x="91" y="12" width="91" height="105" rx="20" fill="#162e4c" stroke="#fff8e7" stroke-width="10"/><rect x="91" y="12" width="91" height="105" rx="20" fill="#162e4c" stroke="#15251d" stroke-width="2"/><text x="137" y="82" text-anchor="middle" font-size="43" font-weight="800" fill="#69cbff">Ps</text></g></svg>',
 ui:'<svg viewBox="0 0 180 151" aria-hidden="true"><path d="M23 12H156Q169 12 169 25V111Q169 123 156 123H112L87 143 81 123H23Q10 123 10 110V25Q10 12 23 12Z" fill="#d4b6f6" stroke="#fff8e7" stroke-width="12" stroke-linejoin="round"/><path d="M23 12H156Q169 12 169 25V111Q169 123 156 123H112L87 143 81 123H23Q10 123 10 110V25Q10 12 23 12Z" fill="#d4b6f6" stroke="#172b21" stroke-width="3" stroke-linejoin="round"/><path d="M11 36H168" stroke="#172b21" stroke-width="3"/><circle cx="25" cy="24" r="3.5" fill="#172b21"/><circle cx="37" cy="24" r="3.5" fill="#172b21"/><text x="90" y="78" text-anchor="middle" font-size="30" font-weight="800" fill="#172b21">UI/UX</text><path d="M38 92h104" stroke="#172b21" stroke-width="2" stroke-dasharray="4 4"/><text x="90" y="110" text-anchor="middle" font-size="10" font-weight="700" fill="#172b21">MAKE IT WORK.</text></svg>',
 bold:'<svg viewBox="0 0 204 150" aria-hidden="true"><path d="M15 39Q9 20 32 16L174 8Q192 8 192 29L190 119Q190 136 171 138L34 143Q13 143 13 121Z" fill="#ff643e" stroke="#fff8e7" stroke-width="12" stroke-linejoin="round"/><path d="M15 39Q9 20 32 16L174 8Q192 8 192 29L190 119Q190 136 171 138L34 143Q13 143 13 121Z" fill="#ff643e" stroke="#182a20" stroke-width="3"/><text x="102" y="67" text-anchor="middle" font-size="39" font-weight="800" fill="#fff7df">MAKE IT</text><text x="102" y="114" text-anchor="middle" font-size="52" font-weight="800" fill="#fff7df">BOLD.</text></svg>',
 tools:'<svg viewBox="0 0 180 160" aria-hidden="true"><path d="M90 8C138 8 171 38 171 80S138 152 90 152 9 122 9 80 42 8 90 8Z" fill="#f8f1dd" stroke="#fff8e7" stroke-width="10"/><path d="M90 8C138 8 171 38 171 80S138 152 90 152 9 122 9 80 42 8 90 8Z" fill="#f8f1dd" stroke="#16291e" stroke-width="3"/><g transform="translate(25 30) scale(1.2)"><path d="M12 0h8v16h-8a8 8 0 0 1 0-16" fill="#f24e1e"/><path d="M20 0h8a8 8 0 0 1 0 16h-8" fill="#ff7262"/><path d="M12 16h8v16h-8a8 8 0 0 1 0-16" fill="#a259ff"/><circle cx="28" cy="24" r="8" fill="#1abcfe"/><path d="M12 32h8v8a8 8 0 1 1-8-8" fill="#0acf83"/></g><rect x="87" y="31" width="64" height="58" rx="14" fill="#1b7155"/><text x="119" y="68" text-anchor="middle" font-size="22" font-weight="800" fill="#fff">GPT</text><text x="90" y="119" text-anchor="middle" font-size="19" font-weight="800" fill="#172b21">MY TOOLS</text><path d="M62 130h56" stroke="#172b21" stroke-width="2" stroke-linecap="round"/></svg>'
 };return designs[kind]||'';
}
function place(item){
 const maxX=Math.max(0,board.clientWidth-item.node.offsetWidth),maxY=Math.max(0,board.clientHeight-item.node.offsetHeight);
 item.node.style.left=Math.round(item.x*maxX)+'px';item.node.style.top=Math.round(item.y*maxY)+'px';item.node.style.setProperty('--cut-rotate',item.r+'deg');
}
function resize(){items.forEach(place)}
function activate(item){if(item.data.project){const p=find(item.data.project);if(p)detail(p)}else if(item.data.link){document.querySelector(item.data.link)?.scrollIntoView({behavior:document.documentElement.dataset.motion==='off'?'instant':'smooth'});history.replaceState(null,'',location.pathname+location.search+item.data.link)}}
data.forEach(d=>{
 const node=document.createElement('button');node.type='button';node.className='cut-sticker cut-sticker-'+d.kind+(d.project?' is-project':' is-graphic');node.setAttribute('aria-label',d.label+(d.project?' — open case study':' — explore section')+'. Arrow keys move sticker.');node.dataset.sticker=d.kind;
 if(d.project){const p=find(d.project),face=document.createElement('span');face.className='cut-sticker-face';face.style.background=p.bg;const pic=image(p.cover,p.name,false);pic.draggable=false;face.append(pic);const label=document.createElement('strong');label.textContent=d.label;node.append(face,label)}else node.innerHTML=artwork(d.kind);
 const item={data:d,node,x:d.x,y:d.y,r:d.r};items.push(item);board.append(node);
 node.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0||active)return;node.focus({preventScroll:true});active={item,id:e.pointerId,startX:e.clientX,startY:e.clientY,originX:node.offsetLeft,originY:node.offsetTop,moved:false};node.setPointerCapture(e.pointerId);node.style.zIndex=String(++z)});
 node.addEventListener('pointermove',e=>{if(!active||active.item!==item||active.id!==e.pointerId)return;const dx=e.clientX-active.startX,dy=e.clientY-active.startY;if(!active.moved&&Math.hypot(dx,dy)<7)return;active.moved=true;node.classList.add('is-dragging');const maxX=Math.max(0,board.clientWidth-node.offsetWidth),maxY=Math.max(0,board.clientHeight-node.offsetHeight);item.x=maxX?Math.max(0,Math.min(1,(active.originX+dx)/maxX)):0;item.y=maxY?Math.max(0,Math.min(1,(active.originY+dy)/maxY)):0;place(item)});
 function end(e){if(!active||active.item!==item||active.id!==e.pointerId)return;const moved=active.moved;active=null;node.classList.remove('is-dragging');if(moved){suppress=node;suppressUntil=performance.now()+450;status.textContent=d.label+' repositioned.'}if(node.hasPointerCapture(e.pointerId))node.releasePointerCapture(e.pointerId)}
 node.addEventListener('pointerup',end);node.addEventListener('pointercancel',end);node.addEventListener('lostpointercapture',end);
 node.addEventListener('click',e=>{if(suppress===node&&performance.now()<suppressUntil&&e.detail!==0){e.preventDefault();return}activate(item)});
 node.addEventListener('keydown',e=>{const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!delta)return;e.preventDefault();const step=e.shiftKey?24:10,maxX=Math.max(1,board.clientWidth-node.offsetWidth),maxY=Math.max(1,board.clientHeight-node.offsetHeight);item.x=Math.max(0,Math.min(1,item.x+delta[0]*step/maxX));item.y=Math.max(0,Math.min(1,item.y+delta[1]*step/maxY));node.style.zIndex=String(++z);place(item);status.textContent=d.label+' moved.'});
});
function rearrange(shuffle){const next=slots.map(s=>({...s}));if(shuffle){for(let i=next.length-1;i>0;i--){const k=Math.floor(Math.random()*(i+1));[next[i],next[k]]=[next[k],next[i]]}if(next.every((s,i)=>s.x===items[i].x&&s.y===items[i].y))next.push(next.shift());}items.forEach((item,i)=>{Object.assign(item,next[i]);item.node.style.zIndex=String(i+1);place(item)});z=10;status.textContent=shuffle?'Stickers shuffled.':'Stickers restored to their original positions.'}
byId('cut-shuffle').addEventListener('click',()=>rearrange(true));byId('cut-tidy').addEventListener('click',()=>rearrange(false));
if('ResizeObserver'in window)new ResizeObserver(resize).observe(board);else addEventListener('resize',resize);
document.addEventListener('portfolio:theme',()=>requestAnimationFrame(resize));document.fonts?.ready.then(resize);resize();
})();