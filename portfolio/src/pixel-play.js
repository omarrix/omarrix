'use strict';
(()=>{
const root=document.documentElement,screen=document.getElementById('retro-boot-screen'),boot=document.getElementById('retro-boot'),small=document.getElementById('retro-small-play'),launch=document.getElementById('game-launch');let bootTimer=0;
function cancelBoot(){clearTimeout(bootTimer);bootTimer=0;screen.hidden=true;boot.disabled=false}
function bootGame(){if(bootTimer)return;if(root.dataset.motion==='off'||matchMedia('(prefers-reduced-motion: reduce)').matches){launch.click();return}screen.hidden=false;boot.disabled=true;bootTimer=setTimeout(()=>{cancelBoot();launch.click()},520)}
boot.addEventListener('click',bootGame);small?.addEventListener('click',bootGame);document.addEventListener('portfolio:theme',cancelBoot);
const groups=[...document.querySelectorAll('#toolkit .toolkit-group')],labels=['DESIGN','AI / CODE','DEVELOP'],tags=['MAKE GOOD THINGS','IDEAS INTO CODE','BUILD & SHIP'];
groups.forEach((group,i)=>{
 const items=group.querySelector('.toolkit-items'),title=group.querySelector('h3'),name=title.textContent;items.id='locker-content-'+i;
 const header=el('button','locker-toggle');header.type='button';header.setAttribute('aria-controls',items.id);const text=el('span','locker-toggle-text');header.append(text,uiIcon('arrowUR'));title.after(header);
 const bay=el('div','locker-bay');items.before(bay);bay.append(items);const door=el('button','locker-door');door.type='button';door.tabIndex=-1;door.setAttribute('aria-label','Open '+name+' locker');const upper=el('span','locker-vents locker-vents-top'),lower=el('span','locker-vents locker-vents-bottom');for(let n=0;n<4;n++){upper.append(el('i'));lower.append(el('i'))}const label=el('span','locker-door-label',labels[i]),sticker=el('span','locker-decal',tags[i]),handle=el('span','locker-handle');door.append(upper,label,sticker,lower,handle);bay.append(door);
 let opened=i===0;function sync(){const pixel=root.dataset.theme==='pixel';group.classList.toggle('locker-is-open',opened);header.setAttribute('aria-expanded',String(opened));header.setAttribute('aria-label',(opened?'Close ':'Open ')+name+' locker');text.textContent=opened?'CLOSE LOCKER':'OPEN LOCKER';door.disabled=opened||!pixel;items.inert=pixel&&!opened;if(pixel&&!opened)items.setAttribute('aria-hidden','true');else items.removeAttribute('aria-hidden')}
 function toggle(){opened=!opened;sync()}header.addEventListener('click',toggle);door.addEventListener('click',()=>{if(!opened){toggle();header.focus({preventScroll:true})}});document.addEventListener('portfolio:theme',sync);sync();
});
})();
