
d.act=d.act||{};d.watch=d.watch||[];d.v3=d.v3||{};d.drawer={};
Object.assign(W,{github:'Contributions',watch:'Keep watching',world:'World clock'});
const old3=body;
body=k=>{const n=new Date();
 if(k==='todo')return d.todo.map((x,i)=>`<div class="row2"><input type="checkbox" data-wt="${i}" aria-label="${esc(x.t)}" ${x.done?'checked':''}><span class="${x.done?'done':''}">${esc(x.t)}</span><button data-z="tdel" data-i="${i}" aria-label="Delete">✕</button></div>`).join('')+'<input id="wt" placeholder="+ Add task…" aria-label="New task"><button data-w="task" hidden>Add</button>';
 if(k==='world')return `<b>New York</b><br><small>America/New_York</small><div class="clk"><i>●</i> <span id="wclk">${ny()}</span></div>`;
 if(k==='cal'){const y=n.getFullYear(),m=n.getMonth();let c='<span></span>'.repeat(new Date(y,m,1).getDay());for(let a=1;a<=new Date(y,m+1,0).getDate();a++)c+=a===n.getDate()?`<b>${a}</b>`:`<span>${a}</span>`;return `<div class="mon">${n.toLocaleString('en',{month:'short'})}<strong>${n.getDate()}</strong></div><div class="cal">${c}</div>`}
 if(k==='github'){let c='';for(let i=111;i>=0;i--){const x=new Date(n);x.setDate(x.getDate()-i);const key=x.toLocaleDateString('en-CA');c+=`<button data-z="act" data-i="${key}" aria-label="${key}" aria-pressed="${!!d.act[key]}"></button>`}return `<div class="act">${c}</div><small>${Object.values(d.act).filter(Boolean).length} days marked. Tap a square to mark it.</small>`}
 if(k==='watch')return `<div class="kw">${d.watch.map((x,i)=>`<div><a href="${esc(x.u)}" target="_blank" rel="noopener">▶ ${esc(x.t)}</a><progress max="100" value="${x.p}" aria-label="Watched"></progress><small>${x.p}% watched</small><button data-z="wdel" data-i="${i}" aria-label="Delete">✕</button></div>`).join('')}</div><input id="kt" placeholder="Title and episode" aria-label="Title"><input id="ku" type="url" placeholder="Video link" aria-label="Link"><input id="kp" type="number" min="0" max="100" placeholder="% watched" aria-label="Percent watched"><button data-z="wadd">Add</button>`;
 return old3(k)};
const ny=()=>new Date().toLocaleTimeString('en-US',{timeZone:'America/New_York',hour:'2-digit',minute:'2-digit'});
setInterval(()=>{const e=$('#wclk');if(e)e.textContent=ny()},1000);
function corners(){document.querySelectorAll('#wg .w').forEach(w=>{const g=w.querySelector('.gear');if(!g||w.querySelector('.g2'))return;g.textContent='⤢';
 g.insertAdjacentHTML('afterend','<button class="gear g2" data-z="surf" aria-label="Change surface">◐</button><button class="gear g3" data-z="rm" aria-label="Remove widget">✕</button>');
 if(w.dataset.k==='sticky'&&d.mode==='chill')w.querySelector('h3').textContent='Chill Notes'})}
new MutationObserver(corners).observe($('#wg'),{childList:true});
const icons={youtube:'▶️',netflix:'🎬',primevideo:'🍿',spotify:'🎵',instagram:'📷',reddit:'💬',pinterest:'📌',mail:'✉️',github:'🐙',notion:'📝',drive:'🗂️',calendar:'📅',linkedin:'💼',slack:'#️⃣'};
function dock(){const box=$('#apps');box.querySelectorAll('a').forEach(a=>{const k=Object.keys(icons).find(k=>a.href.includes(k)),v=k?icons[k]:(a.textContent.trim()[0]||'?');if(a.dataset.l!==v)a.dataset.l=v;a.title=a.textContent.trim()});
 if(!box.querySelector('[data-z=add]'))box.insertAdjacentHTML('beforeend','<button data-z="add" aria-label="Add app">＋</button>')}
new MutationObserver(()=>setTimeout(dock)).observe($('#apps'),{childList:true});
let at=-1;const dm=$('#dm');
const show=(x,y,h)=>{dm.innerHTML=h;dm.hidden=false;dm.style.left=Math.max(8,Math.min(x,innerWidth-208))+'px';dm.style.top=Math.max(8,Math.min(y,innerHeight-dm.offsetHeight-8))+'px'};
const editor=(x,y)=>{const a=appsFor()[at]||{n:'',u:''};show(x,y,`<input id="an" placeholder="Name" aria-label="App name" value="${esc(a.n)}"><input id="au" placeholder="https://…" aria-label="App link" value="${esc(a.u)}"><button data-z="save">Save</button>`)};
document.addEventListener('contextmenu',e=>{const a=e.target.closest('#apps a');if(!a)return;e.preventDefault();at=[...document.querySelectorAll('#apps a')].indexOf(a);show(e.clientX,e.clientY-90,'<button data-z="edit">✎ Edit</button><button data-z="del">✕ Remove</button>')});
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#dm'))dm.hidden=true});
document.addEventListener('keydown',e=>{if(e.key==='Escape')dm.hidden=true;if(e.key==='Enter'&&e.target.id==='wt')e.target.nextElementSibling.click()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-z]');if(!b)return;const z=b.dataset.z,i=b.dataset.i,k=b.closest('.w')?.dataset.k,r=b.getBoundingClientRect();
 if(z==='add'){at=-1;editor(r.left,r.top-140);return}
 if(z==='edit'){editor(parseFloat(dm.style.left),parseFloat(dm.style.top));return}
 if(z==='del'){appsFor().splice(at,1);dm.hidden=true;save();render();return}
 if(z==='save'){let u=$('#au').value.trim();if(!u)return;if(!/^https?:\/\//i.test(u))u='https://'+u;const app={n:$('#an').value.trim()||u.replace(/^https?:\/\/(www\.)?/i,'').split('.')[0],u};at<0?appsFor().push(app):appsFor()[at]=app;dm.hidden=true;save();render();return}
 if(z==='tdel')d.todo.splice(+i,1);if(z==='act')d.act[i]=!d.act[i];if(z==='wdel')d.watch.splice(+i,1);
 if(z==='wadd'){const t=$('#kt').value.trim(),u=$('#ku').value.trim();if(!t||!/^https?:\/\//i.test(u))return;d.watch.push({t,u,p:Math.max(0,Math.min(100,+$('#kp').value||0))})}
 if(z==='rm')mine().splice(mine().indexOf(k),1);
 if(z==='surf'){const m=d.wcfg[d.mode]||(d.wcfg[d.mode]={}),c=m[k]||(m[k]={}),l=['glass','light','dark','clear'];c.look=l[(l.indexOf(c.look||'glass')+1)%4]}
 save();draw()},true);
function setup(){if(d.v3[d.mode])return;const want={chill:['todo','sticky','watch'],work:['todo','world','cal','github']}[d.mode];if(want){const a=mine();want.forEach(k=>a.includes(k)||a.push(k))}d.v3[d.mode]=1;save();draw()}
document.addEventListener('click',()=>setTimeout(setup),true);
const old4=body;
body=k=>k!=='folder'?old4(k):`<div class="folder">${appsFor().map(a=>{const h=Object.keys(icons).find(x=>a.u.includes(x));return `<a href="${esc(a.u)}" target="_blank" rel="noopener" title="${esc(a.n)}"><i>${h?icons[h]:esc(a.n[0]||'?')}</i>${esc(a.n)}</a>`}).join('')}</div>`;
const old5=body;
const services=[['netflix','Netflix','N','#1b0d0d','#e50914'],['primevideo','Prime Video','▶','#1a98ff','#fff'],['hotstar','JioHotstar','★','#10235c','#fff'],['youtube','YouTube','▶','#c4161c','#fff']];
body=k=>{
 if(k==='watch')return `<div class="kc">${d.watch.map((x,i)=>{const s=services.find(s=>x.u.includes(s[0]))||['','Video','▶','#333','#fff'];return `<div><a href="${esc(x.u)}" target="_blank" rel="noopener"><i style="background:${s[3]};color:${s[4]}">${s[2]}</i><span>${s[1].toUpperCase()}<b>${esc(x.t)}</b>${x.p}% watched<progress max="100" value="${x.p}" aria-label="Watched"></progress></span></a><button data-z="wdel" data-i="${i}" aria-label="Delete">✕</button></div>`}).join('')}</div><details ${d.watch.length?'':'open'}><summary>Add a video</summary><div class="row2"><input id="kt" placeholder="Title and episode" aria-label="Title"><input id="ku" type="url" placeholder="Video link" aria-label="Link"><input id="kp" type="number" min="0" max="100" placeholder="% watched" aria-label="Percent watched"><button data-z="wadd">Add</button></div></details>`;
 if(k==='github')return old5(k)+`<input data-gh placeholder="GitHub username" aria-label="GitHub username" value="${esc(d.gh||'')}">${d.gh?`<a href="https://github.com/${encodeURIComponent(d.gh)}" target="_blank" rel="noopener">Open my real graph on GitHub</a>`:''}`;
 return old5(k)};
document.addEventListener('change',e=>{if(e.target.dataset.gh!==undefined){d.gh=e.target.value.trim().replace(/^@/,'');save();draw()}});
function glow(m){try{const c=document.createElement('canvas');c.width=c.height=8;const x=c.getContext('2d');x.drawImage(m,0,0,8,8);const p=x.getImageData(0,0,8,8).data,v=[0,0,0];for(let i=0;i<p.length;i++)if(i%4<3)v[i%4]+=p[i];const f=255/Math.max(1,...v);document.documentElement.style.setProperty('--mglow',`rgb(${v.map(n=>Math.round(n*f))})`)}catch(e){}}
for(const ev of ['load','loadeddata'])document.addEventListener(ev,e=>{if(e.target.classList?.contains('bg'))glow(e.target)},true);
new MutationObserver(()=>{if(!document.querySelector('.bg'))document.documentElement.style.removeProperty('--mglow')}).observe(document.body,{childList:true});
setTimeout(()=>{const m=document.querySelector('.bg');if(m)glow(m)},1500);
d.size=d.size||{};
document.head.insertAdjacentHTML('beforeend','<style>html #wg .w[data-k=watch]{resize:none}html #wg .w .rz{position:absolute;right:5px;bottom:5px;width:18px;height:18px;padding:0;border:0;border-right:3px solid #7a8494;border-bottom:3px solid #7a8494;border-radius:0 0 10px 0;background:none;cursor:nwse-resize;touch-action:none;opacity:.8}@media(hover:hover){html #wg .w .rz{right:2px;bottom:2px;width:24px;height:24px;opacity:0}html #wg .w .rz:hover,html #wg .w .rz:active{opacity:1}}</style>');
function sizes(){const all=d.size[d.mode]||{};document.querySelectorAll('#wg .w').forEach(w=>{if(!w.querySelector('.rz'))w.insertAdjacentHTML('beforeend','<button class="rz" aria-label="Resize widget"></button>');const s=all[w.dataset.k];if(s){w.style.setProperty('width',s.w+'px','important');w.style.setProperty('height',s.h+'px','important')}})}
new MutationObserver(sizes).observe($('#wg'),{childList:true});
let rs=null;
document.addEventListener('pointerdown',e=>{if(!e.target.classList.contains('rz'))return;e.preventDefault();const w=e.target.closest('.w'),r=w.getBoundingClientRect();rs={w,x:e.clientX,y:e.clientY,W:r.width,H:r.height}});
document.addEventListener('pointermove',e=>{if(!rs)return;rs.w.style.setProperty('width',Math.max(160,rs.W+e.clientX-rs.x)+'px','important');rs.w.style.setProperty('height',Math.max(120,rs.H+e.clientY-rs.y)+'px','important')});
function endSize(){if(!rs)return;const {w}=rs;rs=null;const r=w.getBoundingClientRect();
 if(document.documentElement.classList.contains('board')){const p=d.pos[d.mode]||(d.pos[d.mode]={});document.querySelectorAll('#wg .w').forEach(el=>{const b=el.getBoundingClientRect(),old=p[el.dataset.k]||{};p[el.dataset.k]={x:b.left/innerWidth,y:b.top/innerHeight,pw:b.width,ph:b.height,z:old.z||1}})}
 (d.size[d.mode]||(d.size[d.mode]={}))[w.dataset.k]={w:r.width,h:r.height};save();draw()}
document.addEventListener('pointerup',endSize);document.addEventListener('pointercancel',endSize);
document.addEventListener('click',e=>{const t=e.target.closest('button')?.dataset.b;if(t==='size'&&d.size[d.mode])delete d.size[d.mode][menu];if(t==='layout')delete d.size[d.mode];if(t==='size'||t==='layout'){save();draw()}},true);
render();draw();setTimeout(()=>{setup();dock()});
