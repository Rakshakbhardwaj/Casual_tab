
const q=s=>document.querySelector(s);
d.drawer=d.drawer||{};
let drawerOpen=false,drag=null;
function decorate(){
 const box=q('#apps'),apps=appsFor(),isDrawer=d.drawer[d.mode];
 box.querySelectorAll('a:not([data-n])').forEach((a,i)=>{a.dataset.n=i;a.draggable=true;
  a.hidden=isDrawer&&!drawerOpen});
 if(!box.querySelector('[data-dr]')){
  box.insertAdjacentHTML('beforeend',`<button data-dr="style">${isDrawer?'Use bar':'Use drawer'}</button>`+(isDrawer?`<button data-dr="open">${drawerOpen?'Hide apps':'Show apps'}</button>`:''))}
 const n=q('#appform [name=n]');if(n){n.required=false;n.placeholder='Name (optional)'}
 document.querySelectorAll('#wg h3').forEach((h,i)=>{h.draggable=true;h.dataset.w3=i;h.style.cursor='grab'});
}
new MutationObserver(decorate).observe(document.body,{childList:true,subtree:true});
document.addEventListener('click',e=>{const b=e.target.closest('[data-dr]');if(!b)return;
 if(b.dataset.dr==='style')d.drawer[d.mode]=!d.drawer[d.mode];else drawerOpen=!drawerOpen;save();render()});
document.addEventListener('dragstart',e=>{const t=e.target.closest('[data-n],[data-w3]');drag=t&&{...t.dataset}});
document.addEventListener('dragover',e=>{if(drag)e.preventDefault()});
document.addEventListener('drop',e=>{if(!drag)return;e.preventDefault();
 const move=(list,from,to)=>list.splice(to,0,...list.splice(from,1));
 const a=e.target.closest('[data-n]'),w=e.target.closest('.w');
 if(drag.n!==undefined&&a){move(appsFor(),+drag.n,+a.dataset.n);save();render()}
 if(drag.w3!==undefined&&w){move(mine(),+drag.w3,+w.querySelector('h3').dataset.w3);save();draw()}
 drag=null});
document.addEventListener('submit',e=>{
 if(e.target.id==='appform'){const f=e.target.elements;if(!f.n.value.trim())try{const h=new URL(f.u.value).hostname.replace(/^www\./,'').split('.')[0];f.n.value=h[0].toUpperCase()+h.slice(1)}catch(x){}}
 if(e.target.id==='search'){const v=e.target.elements.q.value.trim().toLowerCase(),app=appsFor().find(a=>a.n.toLowerCase()===v);
  if(app){e.preventDefault();e.stopPropagation();e.target.reset();window.open(app.u,'_blank','noopener')}}
},true);
document.addEventListener('keydown',e=>{const a=document.activeElement;if(!a||!a.dataset.n||!e.key.startsWith('Arrow'))return;
 const l=[...document.querySelectorAll('#apps a')],s=e.key==='ArrowRight'||e.key==='ArrowDown'?1:-1;e.preventDefault();l[(l.indexOf(a)+s+l.length)%l.length].focus()});
function tint(m){const c=document.createElement('canvas');c.width=c.height=16;const x=c.getContext('2d');x.drawImage(m,0,0,16,16);
 const p=x.getImageData(0,0,16,16).data,v=[0,0,0];for(let i=0;i<p.length;i+=4)for(let j=0;j<3;j++)v[j]+=p[i+j]/256;
 const light=.3*v[0]+.6*v[1]+.1*v[2]>140;
 document.documentElement.style.setProperty('--sc',`rgb(${v.map(n=>Math.round(light?n*.2:255-(255-n)*.25))})`)}
for(const ev of ['load','loadeddata'])document.addEventListener(ev,e=>{if(e.target.classList&&e.target.classList.contains('bg'))tint(e.target)},true);
new MutationObserver(()=>{if(!q('.bg'))document.documentElement.style.removeProperty('--sc')}).observe(document.body,{childList:true});
render();draw();
