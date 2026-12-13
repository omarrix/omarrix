'use strict';
(()=>{const panel=document.getElementById('arcade-cards');if(!panel||!Array.isArray(projects)||!projects.length)return;
const prev=document.getElementById('arcade-prev'),next=document.getElementById('arcade-next'),counter=document.getElementById('arcade-count');let current=0;
prev.replaceChildren(uiIcon('arrowL'));next.replaceChildren(uiIcon('arrowR'));
function render(){panel.replaceChildren();for(let i=0;i<Math.min(3,projects.length);i++){const index=(current+i)%projects.length,p=projects[index],b=el('button','arcade-card');b.type='button';b.dataset.arcadeProject=p.id;b.setAttribute('aria-label','Open '+p.name+' case study');
const art=visual(p,true),cart=el('div','retro-cartridge'),cartLabel=el('span','retro-cart-label','OMAR / '+String(index+1).padStart(2,'0'));cart.append(art,cartLabel,el('span','retro-cart-pins'));const caption=el('div','arcade-card-copy'),heading=el('div','arcade-card-heading'),tag=el('span','arcade-level','LVL '+String(index+1).padStart(2,'0'));heading.append(tag,el('span','arcade-category',p.category));caption.append(heading,el('strong','arcade-card-title',p.name));const action=el('span','arcade-card-action','View project');action.append(uiIcon('arrowUR'));b.style.setProperty('--cart-color',['#cf8b39','#328b98','#8161cb','#b34b6b','#3f9c75','#b98739','#567dbd','#b65f42'][index%8]);b.append(cart,caption,action);b.addEventListener('click',()=>detail(p));panel.append(b)}
counter.textContent=String(current+1).padStart(2,'0')+' / '+String(projects.length).padStart(2,'0');panel.scrollLeft=0}
prev.addEventListener('click',()=>{current=(current+projects.length-1)%projects.length;render()});next.addEventListener('click',()=>{current=(current+1)%projects.length;render()});render();
})();

(()=>{document.querySelectorAll('[data-retro-icon]').forEach(e=>{if(e.querySelector('.retro-folder'))return;const host=e.querySelector('.retro-pixel-icon,.retro-route-icon')||e.querySelector('span');if(host)host.append(uiIcon(e.dataset.retroIcon))});document.getElementById('retro-boot')?.addEventListener('click',()=>document.getElementById('game-launch').click());})();

document.getElementById('retro-small-play')?.addEventListener('click',()=>document.getElementById('game-launch').click());
