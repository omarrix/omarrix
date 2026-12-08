'use strict';
(()=>{const lab=document.getElementById('ui-lab');if(!lab)return;
const q=(s)=>lab.querySelector(s),qa=(s)=>[...lab.querySelectorAll(s)];
const byId=(id)=>document.getElementById(id);
const state={motifs:new Set(),ticket:'branding',progress:0,stack:'identity',align:'left',accent:false,ready:false,glass:'home'};
const labels={shape:'Shape',energy:'Energy',bloom:'Bloom'};
const ticketCopy={branding:'Identity systems · visual language',web:'Digital experiences · responsive interfaces',product:'Product design · thoughtful interactions'};
const progressCopy=['Brief received','Design in progress','Ready for review'];
const stackCopy={overview:'Overview · workspace dashboard',identity:'Identity · profile and visual preferences',assets:'Assets · creative library',preferences:'Preferences · workspace settings',activity:'Activity · recent updates'};
const glassCopy={home:['Your creative space','Home · an overview of your workspace'],goals:['Set your next goal','Goals · plan what you want to create'],wallet:['Your project wallet','Wallet · a concept for managing resources'],activity:['What is happening','Activity · explore recent creative updates'],search:['Find your next idea','Search · explore your saved inspiration']};
function select(group,val){qa('[data-lab-group="'+group+'"]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.value===val)))}
function motifs(apply=false){qa('[data-lab-group="motif"]').forEach(b=>b.setAttribute('aria-pressed',String(state.motifs.has(b.dataset.value))));byId('lab-count').textContent=String(state.motifs.size);const names=[...state.motifs].map(k=>labels[k]);byId('lab-filter-result').textContent=apply?(names.length?'Filter applied · '+names.join(' + '):'All motifs · no filters applied'):names.length?names.join(' + ')+' selected · tap Filter':'Select a shape to customize your mix.';byId('lab-filter-result').classList.toggle('is-applied',apply)}
function ticket(){select('ticket',state.ticket);byId('lab-ticket-result').textContent=ticketCopy[state.ticket]}
function progress(){select('progress',String(state.progress));qa('[data-lab-group="progress"]').forEach((b,i)=>b.classList.toggle('is-done',i<state.progress));byId('lab-progress-title').textContent=progressCopy[state.progress];byId('lab-progress-note').textContent='Stage '+(state.progress+1)+' of 3';byId('lab-progress-fill').style.width=(state.progress*50)+'%';byId('lab-progress-next').setAttribute('aria-label',state.progress===2?'Restart progress':'Next progress stage');byId('lab-progress-next').firstChild.textContent=state.progress===2?'Restart ':'Next '}
function stack(){select('stack',state.stack);const rows=qa('[data-lab-group="stack"]');const active=rows.findIndex(b=>b.dataset.value===state.stack);rows.forEach((b,i)=>{b.style.setProperty('--distance',String(Math.abs(i-active)));b.style.setProperty('--stack-z',String(7-Math.abs(i-active)))});byId('lab-stack-result').textContent=stackCopy[state.stack]}
function soft(){select('align',state.align);byId('lab-soft-preview').dataset.align=state.align;byId('lab-soft-preview').classList.toggle('has-accent',state.accent);byId('lab-accent').setAttribute('aria-pressed',String(state.accent));byId('lab-soft-status').textContent=state.ready?'Ready':'In progress';byId('lab-soft-preview').classList.toggle('is-ready',state.ready);byId('lab-status').lastChild.textContent=state.ready?' Mark in progress':' Mark ready';}
function glass(){select('glass',state.glass);const v=glassCopy[state.glass];byId('lab-glass-title').textContent=v[0];byId('lab-glass-note').textContent=v[1];const icon=q('[data-lab-group="glass"][aria-pressed="true"] svg');if(icon)byId('lab-glass-icon').replaceChildren(icon.cloneNode(true))}
function reset(announce=true){state.motifs.clear();Object.assign(state,{ticket:'branding',progress:0,stack:'identity',align:'left',accent:false,ready:false,glass:'home'});motifs();ticket();progress();stack();soft();glass();byId('lab-key-result').textContent=announce?'All seven demos reset.':'A little click goes a long way.'}
lab.addEventListener('click',e=>{const b=e.target.closest('button[data-lab-group]');if(!b||!lab.contains(b))return;const {labGroup:g,value:v}=b.dataset;switch(g){case 'motif':state.motifs.has(v)?state.motifs.delete(v):state.motifs.add(v);motifs();break;case 'ticket':state.ticket=v;ticket();break;case 'progress':state.progress=Number(v);progress();break;case 'stack':state.stack=v;stack();break;case 'align':state.align=v;soft();break;case 'glass':state.glass=v;glass();break;}});
byId('lab-apply').addEventListener('click',()=>motifs(true));
byId('lab-key').addEventListener('click',()=>reset());byId('lab-reset').addEventListener('click',()=>reset());
byId('lab-progress-next').addEventListener('click',()=>{state.progress=(state.progress+1)%3;progress()});
byId('lab-accent').addEventListener('click',()=>{state.accent=!state.accent;soft()});
byId('lab-status').addEventListener('click',()=>{state.ready=!state.ready;soft()});
reset(false);
})();
