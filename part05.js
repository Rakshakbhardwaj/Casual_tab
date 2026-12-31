
d.board=d.board||{};d.wcfg=d.wcfg||{};d.acct=d.acct||{gmail:[],drive:[]};d.binit=d.binit||{};
opts.wall.push('valley');Object.assign(W,{folder:'App folder',gmail:'Gmail',drive:'Drive'});
let menu='';
const prev=body;
body=k=>{
 if(k==='folder')return `<div class="folder">${appsFor().map(a=>`<a href="${esc(a.u)}" target="_blank" rel="noopener">${esc(a.n)}</a>`).join('')}</div>`;
 if(k==='gmail'||k==='drive'){const base=k==='gmail'?'https://mail.google.com/mail/?authuser=':'https://drive.google.com/drive/?authuser=';
  return d.acct[k].map(m=>`<a class="acct" href="${base+encodeURIComponent(m)}" target="_blank" rel="noopener">${esc(m)}</a>`).join('')+`<input type="email" aria-label="Account email" placeholder="Add account email"><button data-b="acct" data-k="${k}">Add</button>`}
 return prev(k)};
function boardOn(){const on=d.board[d.mode]!==false;document.documentElement.classList.toggle('board',on);
 if(on&&!d.binit[d.mode]){d.binit[d.mode]=true;const a=mine();['todo','cal','world','sticky','folder','gmail','drive'].forEach(k=>a.includes(k)||a.push(k));d.set[d.mode].wall='valley';save();render();draw()}
 $('#vb').textContent=on?'Scenic view':'Board view'}
function skin(){const cfg=d.wcfg[d.mode]||{},keys=mine();
 document.querySelectorAll('#wg .w').forEach((w,i)=>{const k=keys[i],c=cfg[k]||{};w.dataset.k=k;w.className=`w ${c.size||''} ${c.look||''}`;
  w.insertAdjacentHTML('beforeend',`<button class="gear" data-b="menu" aria-label="Widget settings">⋯</button>`);
  if(menu===k)showPop(w,c)})
 if(!keys.includes(menu))$('#wpop').hidden=true}
function showPop(w,c){const p=$('#wpop');p.dataset.k=menu;p.hidden=false;
 const seg=(t,list,cur)=>`<div class="seg">${list.map(([v,n])=>`<button data-b="${t}" data-v="${v}" aria-pressed="${v===cur}">${n}</button>`).join('')}</div>`;
 p.innerHTML=`<b>${W[menu]}</b><span>Size</span>${seg('size',[['s22','2×2'],['s24','2×4'],['s42','4×2'],['s44','4×4']],c.size||'')}<span>Appearance</span>${seg('look',[['light','Fill'],['glass','Glass'],['dark','Dark'],['clear','Clear']],c.look||'glass')}<button class="rm" data-b="remove">Remove widget</button>`;
 requestAnimationFrame(()=>{const r=w.getBoundingClientRect(),W0=p.offsetWidth,H=p.offsetHeight;
  p.style.left=Math.max(8,r.right+8+W0<innerWidth?r.right+8:r.left-W0-8)+'px';p.style.top=Math.max(8,Math.min(innerHeight-H-8,r.top))+'px'})}
document.body.insertAdjacentHTML('beforeend','<div id="wpop" hidden></div>');
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#wpop,.gear')){menu='';$('#wpop').hidden=true}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){menu='';$('#wpop').hidden=true}});
new MutationObserver(skin).observe($('#wg'),{childList:true});
$('#bar').insertAdjacentHTML('beforeend','<button id="vb" data-b="view"></button>');
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const t=b.dataset.b;
 if(!t){setTimeout(boardOn);return}
 const k=b.closest('.w,#wpop')?.dataset.k||menu;
 if(t==='view'){d.board[d.mode]=d.board[d.mode]===false;boardOn()}
 if(t==='menu')menu=menu===k?'':k;
 if(t==='size'||t==='look'){const m=d.wcfg[d.mode]||(d.wcfg[d.mode]={});(m[k]||(m[k]={}))[t]=b.dataset.v}
 if(t==='remove'){mine().splice(mine().indexOf(k),1);menu=''}
 if(t==='acct'){const v=b.previousElementSibling.value.trim();if(v.includes('@'))d.acct[b.dataset.k].push(v)}
 save();draw()},true);
boardOn();draw();
