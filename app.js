// ---- part01.js ----

const $=s=>document.querySelector(s);
const day=()=>new Date().toLocaleDateString('en-CA');
let d={mode:'chill',tab:'Expenses',todo:[],exp:[],health:{},habit:[]};
try{Object.assign(d,JSON.parse(localStorage.getItem('dash'))||{})}catch(e){}
const save=()=>{try{localStorage.setItem('dash',JSON.stringify(d))}catch(e){}};
if(d.mode==='focus')d.mode='reading';
d.book=d.book||[];
const defs={chill:{clock:true,large:false,out:6},work:{clock:true,large:false,hide:false},reading:{clock:true,large:false,mins:25},tracker:{clock:true,large:false,cur:'₹'}};
d.set=d.set||{};
d.notes=d.notes||{};
const walls={chill:'dusk',work:'mist',reading:'glen',tracker:'mountains'};
for(const m in defs)Object.assign(defs[m],{wall:walls[m],size:22,weight:'700',custom:false,color:'#ffffff',h24:false,night:false,search:true,engine:'Google'});
const opts={wall:['dusk','glen','mist','mountains'],weight:['300','500','700','900'],engine:['Google','Claude','ChatGPT','Perplexity']};
const urls={Google:'https://www.google.com/search?q=',Claude:'https://claude.ai/new?q=',ChatGPT:'https://chatgpt.com/?q=',Perplexity:'https://www.perplexity.ai/search?q='};
for(const m in defs)d.set[m]={...defs[m],...d.set[m]};
const names={wall:'Wallpaper',size:'Clock size',weight:'Clock weight',custom:'Use my clock colour',color:'Clock colour',h24:'24-hour time',night:'Night mode',search:'Show search bar',engine:'Search with',clock:'Show clock',large:'Larger text',out:'Breathe out (seconds)',hide:'Hide finished tasks',mins:'Timer length (minutes)',cur:'Currency symbol'};
let left=d.set.reading.mins*60,end=0,open=false;
d.apps=d.apps||{};
const appsFor=()=>d.apps[d.mode]||(d.apps[d.mode]=[{n:'Gmail',u:'https://mail.google.com'},{n:'YouTube',u:'https://youtube.com'}]);
const mmss=()=>String(Math.floor(left/60)).padStart(2,'0')+':'+String(left%60).padStart(2,'0');
const esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const btns=(list,cur,attr)=>list.map(x=>`<button data-${attr}="${x}" aria-pressed="${x===cur}">${x[0].toUpperCase()+x.slice(1)}</button>`).join('');
const form=(fields,label)=>`<form class="row">${fields}<button>${label}</button></form>`;
const items=(list,fn)=>`<ul>${list.map((x,i)=>`<li>${fn(x,i)}<button data-del="${i}" aria-label="Delete">✕</button></li>`).join('')}</ul>`;
const text=(ph)=>`<input name="t" placeholder="${ph}" aria-label="${ph}" required>`;
const num=(n,ph)=>`<input name="${n}" type="number" min="0" step="any" placeholder="${ph}" aria-label="${ph}" required>`;
const check=(on,i,name)=>`<label><input type="checkbox" data-check="${i}" ${on?'checked':''}> ${esc(name)}</label>`;
function list(){return d.mode==='work'?d.todo:d.mode==='reading'?d.book:d.tab==='Expenses'?d.exp:d.habit}
function render(){
 document.documentElement.dataset.mode=d.mode;
 $('#modes').innerHTML=btns(['chill','work','reading','tracker'],d.mode,'mode')+`<button data-open="1" aria-pressed="${open}">${open?'Close':'Open tools'}</button>`;
 $('main').hidden=!open;
 $('#apps').innerHTML=appsFor().map(a=>`<a href="${esc(a.u)}" target="_blank" rel="noopener">${esc(a.n)}</a>`).join('');
 const s=d.set[d.mode];
 const root=document.documentElement;root.dataset.wall=s.wall;root.classList.toggle('night',s.night);
 $('#search').hidden=!s.search;
 $('#note').value=d.notes[d.mode]||'';
 Object.assign($('#clock').style,{fontSize:`min(${s.size}vw,${s.size*.65}rem)`,fontWeight:s.weight,color:s.custom?s.color:''});
 tick();
 $('#clock').hidden=$('#hello').hidden=!s.clock;
 $('#view').style.fontSize=s.large?'1.25rem':'';
 $('#view').className=s.hide?'hide':'';
 $('#setname').textContent=d.mode[0].toUpperCase()+d.mode.slice(1)+' mode settings';
 $('#set').innerHTML=Object.entries(s).map(([k,v])=>`<label>${names[k]}${opts[k]?`<select data-set="${k}">${opts[k].map(o=>`<option ${o===v?'selected':''}>${o}</option>`).join('')}</select>`:`<input data-set="${k}" ${k==='color'?`type="color" value="${esc(v)}"`:typeof v==='boolean'?'type="checkbox" '+(v?'checked':''):typeof v==='number'?`type="number" min="1" max="180" value="${v}"`:`maxlength="3" value="${esc(v)}"`}>`}</label>`).join('')+'<p>Apps for this mode</p><form id="appform" class="row"><input name="n" placeholder="App name" aria-label="App name" required><input name="u" type="url" placeholder="https://…" aria-label="App address" pattern="https?://.*" required><button>Add app</button></form><ul>'+appsFor().map((a,i)=>`<li>${esc(a.n)}<button data-app="${i}" aria-label="Remove ${esc(a.n)}">✕</button></li>`).join('')+'</ul>';
 let h='';
 if(d.mode==='chill')h='<h2>Take a slow breath</h2><p>Breathe in for 4 seconds, hold for 4, and breathe out for '+s.out+'. Repeat five times.</p>';
 if(d.mode==='work')h='<h2>Today’s tasks</h2>'+form(text('New task'),'Add task')+items(d.todo,(x,i)=>check(x.done,i,x.t));
 if(d.mode==='reading')h=`<h2>Reading time</h2><p class="big" id="timer">${mmss()}</p><div class="row"><button data-timer="go">${end?'Pause':'Start'}</button><button data-timer="reset">Reset</button></div><br><h2>Reading list</h2>`+form(text('Book or article'),'Add to list')+items(d.book,(x,i)=>check(x.done,i,x.t));
 if(d.mode==='tracker'){
  h=`<div class="row">${btns(['Expenses','Health','Habits'],d.tab,'tab')}</div><br>`;
  if(d.tab==='Expenses')h+=`<h2>Total spent</h2><p class="big">${esc(s.cur)}${d.exp.reduce((a,x)=>a+x.n,0).toLocaleString('en-IN')}</p>`+form(text('What was it?')+num('n','Amount'),'Add expense')+items(d.exp,x=>`<span>${esc(x.t)}</span><span>${esc(s.cur)}${x.n}</span>`);
  if(d.tab==='Health'){const v=d.health[day()];h+='<h2>Today’s health</h2>'+(v?`<p>Water: ${v.w} glasses. Sleep: ${v.s} hours. Steps: ${v.p}.</p>`:'<p>Nothing logged today. Add your numbers below.</p>')+form(num('w','Water (glasses)')+num('s','Sleep (hours)')+num('p','Steps'),'Save')}
  if(d.tab==='Habits')h+='<h2>Daily habits</h2>'+form(text('New habit'),'Add habit')+items(d.habit,(x,i)=>check(x.days.includes(day()),i,x.t)+`<span>${x.days.length} days done</span>`);
 }
 $('#view').innerHTML=h;
}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset;
 if(k.open)open=!open;else if(k.app)appsFor().splice(+k.app,1);else if(k.mode)d.mode=k.mode;else if(k.tab)d.tab=k.tab;else if(k.del)list().splice(+k.del,1);
 else if(k.timer==='go')end=end?0:Date.now()+(left||(left=d.set.reading.mins*60))*1000;
 else if(k.timer==='reset'){end=0;left=d.set.reading.mins*60}else return;
 save();render()});
document.addEventListener('change',e=>{const k=e.target.dataset.set;
 if(k){const s=d.set[d.mode],t=e.target;s[k]=t.type==='checkbox'?t.checked:t.type==='number'?Math.min(180,Math.max(1,Math.round(+t.value)||defs[d.mode][k])):t.value;
  if(k==='mins'){end=0;left=s.mins*60}save();render();return}
 const i=e.target.dataset.check;if(i===undefined)return;const x=list()[i];
 if(d.mode!=='tracker')x.done=e.target.checked;else{x.days=x.days.filter(a=>a!==day());if(e.target.checked)x.days.push(day())}
 save();render()});
document.addEventListener('submit',e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target));
 if(e.target.id==='search'){window.open(urls[d.set[d.mode].engine]+encodeURIComponent(f.q),'_blank','noopener');e.target.reset();return}
 if(e.target.id==='appform')appsFor().push({n:f.n,u:f.u});
 else if(d.mode==='work')d.todo.push({t:f.t,done:false});
 else if(d.mode==='reading')d.book.push({t:f.t,done:false});
 else if(d.tab==='Expenses')d.exp.push({t:f.t,n:+f.n});
 else if(d.tab==='Health')d.health[day()]=f;
 else d.habit.push({t:f.t,days:[]});
 save();render()});
document.addEventListener('input',e=>{if(e.target.id==='note'){d.notes[d.mode]=e.target.value;save()}});
document.addEventListener('keydown',e=>{if(e.target===document.body&&e.key.length===1&&e.key!==' '&&!e.ctrlKey&&!e.metaKey&&d.set[d.mode].search)$('#search input').focus()});
function tick(){const n=new Date();$('#clock').textContent=n.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit',hour12:!d.set[d.mode].h24});
 $('#hello').textContent=n.toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'});
 if(end){left=Math.max(0,Math.round((end-Date.now())/1000));if(!left){end=0;render()}else if($('#timer'))$('#timer').textContent=mmss()}}
render();tick();setInterval(tick,1000);
;
// ---- part02.js ----

const W={todo:'To-do',sticky:'Sticky note',pomo:'Pomodoro',word:'Word of the day',world:'World clock',cal:'Calendar',events:'Events',tip:'Daily AI tip'};
d.wg=d.wg||{};d.sticky=d.sticky||{};d.events=d.events||[];
const mine=()=>d.wg[d.mode]||(d.wg[d.mode]={chill:['word','cal'],work:['todo','pomo','world'],reading:['sticky','word'],tracker:['events','tip']}[d.mode]);
const words=['Serene: calm and peaceful','Diligent: careful and hard-working','Lucid: clear and easy to understand','Tenacious: not giving up easily','Candid: honest and direct','Ephemeral: lasting a very short time','Resilient: able to recover quickly'];
const tips=['Tell the AI who the answer is for.','Give an example of the output you want.','Ask for one step at a time on hard tasks.','Check facts and figures before using them.','Say what to avoid and why.','Paste the exact error message when debugging.','Ask the AI to list its assumptions.'];
let pl=1500,pe=0;
const pt=()=>Math.floor(pl/60)+':'+String(pl%60).padStart(2,'0');
const zones=()=>[['London','Europe/London'],['New York','America/New_York'],['Tokyo','Asia/Tokyo']].map(([n,z])=>`<li>${n}<span>${new Date().toLocaleTimeString([],{timeZone:z,hour:'2-digit',minute:'2-digit'})}</span></li>`).join('');
function body(k){const n=new Date(),i=Math.floor((n-n.getTimezoneOffset()*6e4)/864e5)%7;
 if(k==='word')return words[i];if(k==='tip')return tips[i];
 if(k==='sticky')return `<textarea data-st aria-label="Sticky note">${esc(d.sticky[d.mode]||'')}</textarea>`;
 if(k==='pomo')return `<p class="big" id="pomo">${pt()}</p><button data-w="go">${pe?'Pause':'Start'}</button> <button data-w="reset">Reset</button>`;
 if(k==='world')return `<ul id="world">${zones()}</ul>`;
 if(k==='todo')return `<input id="wt" placeholder="New task" aria-label="New task"><button data-w="task">Add</button>`+d.todo.map((x,j)=>`<label><input style="width:auto" type="checkbox" data-wt="${j}" ${x.done?'checked':''}> ${esc(x.t)}</label>`).join('');
 if(k==='events')return `<input id="en" placeholder="Event" aria-label="Event name"><input id="ed" type="date" aria-label="Event date"><button data-w="event">Add</button><ul>${d.events.map((x,j)=>`<li>${esc(x.t)}, ${esc(x.on)}<button data-wd="${j}" aria-label="Delete">✕</button></li>`).join('')}</ul>`;
 const y=n.getFullYear(),m=n.getMonth();let c='SMTWTFS'.split('').map(x=>`<span>${x}</span>`).join('')+'<span></span>'.repeat(new Date(y,m,1).getDay());
 for(let a=1;a<=new Date(y,m+1,0).getDate();a++)c+=a===n.getDate()?`<b>${a}</b>`:`<span>${a}</span>`;return `<div class="cal">${c}</div>`}
function draw(){$('#wg').innerHTML=mine().map(k=>`<div class="w"><h3>${W[k]}</h3>${body(k)}</div>`).join('');
 $('#pick').innerHTML=Object.entries(W).map(([k,v])=>`<label><input type="checkbox" data-pick="${k}" ${mine().includes(k)?'checked':''}> ${v}</label>`).join('')}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset;
 if(k.w==='go')pe=pe?0:Date.now()+(pl||1500)*1000;if(k.w==='reset'){pe=0;pl=1500}
 if(k.w==='task'&&$('#wt').value.trim())d.todo.push({t:$('#wt').value.trim(),done:false});
 if(k.w==='event'&&$('#en').value&&$('#ed').value)d.events.push({t:$('#en').value,on:$('#ed').value});
 if(k.wd)d.events.splice(+k.wd,1);save();if(k.w==='task')render();draw()});
document.addEventListener('change',e=>{const t=e.target,k=t.dataset;
 if(k.pick){const a=mine();t.checked?a.push(k.pick):a.splice(a.indexOf(k.pick),1)}else if(k.wt){d.todo[k.wt].done=t.checked;render()}else if(k.check===undefined)return;save();draw()});
document.addEventListener('input',e=>{if(e.target.dataset.st!==undefined){d.sticky[d.mode]=e.target.value;save()}});
document.addEventListener('submit',()=>draw());
setInterval(()=>{if(pe){pl=Math.max(0,Math.round((pe-Date.now())/1000));if(!pl){pe=0;draw()}else if($('#pomo'))$('#pomo').textContent=pt()}if($('#world'))$('#world').innerHTML=zones()},1000);
draw();
;
// ---- part03.js ----

d.fx=d.fx||{};d.pad=d.pad||[];d.chat=d.chat||[];
const fx=()=>d.fx[d.mode]||(d.fx[d.mode]={blur:0,bright:100,vol:0,pos:50,fade:100});
let view='',busy=false,media,url,shown;
const idb=(mode,fn)=>new Promise((ok,no)=>{const o=indexedDB.open('dash',1);o.onupgradeneeded=()=>o.result.createObjectStore('w');o.onerror=no;o.onsuccess=()=>{const t=o.result.transaction('w',mode),r=fn(t.objectStore('w'));t.oncomplete=()=>ok(r.result);t.onerror=no}});
function style(){const f=fx();$('#clock').style.bottom=`calc(${f.pos}vh - 30px)`;$('#clock').style.opacity=f.fade/100;
 if(media){media.style.filter=`blur(${f.blur}px) brightness(${f.bright}%)`;if(media.tagName==='VIDEO'){media.volume=f.vol/100;media.muted=!f.vol}}}
async function wall(force){const m=d.mode;if(shown===m&&!force)return style();shown=m;let file;try{file=await idb('readonly',s=>s.get(m))}catch(e){}
 if(m!==d.mode)return;if(media){media.remove();URL.revokeObjectURL(url);media=null}
 if(file){const v=file.type.startsWith('video');media=document.createElement(v?'video':'img');media.className='bg';url=URL.createObjectURL(file);media.src=url;if(v){media.autoplay=media.loop=media.muted=media.playsInline=true}document.body.prepend(media)}
 document.documentElement.classList.toggle('media',!!file);style()}
const range=(k,n,a,b)=>`<label>${n}<input type="range" data-fx="${k}" min="${a}" max="${b}" value="${fx()[k]}"></label>`;
function pop(){const p=$('#pop');p.hidden=!view;if(!view)return;let h='<button data-x="close">Close</button>';
 if(view==='paper')h+=`<h2>Wallpaper for this mode</h2><input type="file" id="file" accept="image/*,video/*" aria-label="Photo or video"><p id="msg"></p><button data-x="nofile">Remove my wallpaper</button>`+range('blur','Blur',0,20)+range('bright','Brightness',30,130)+range('vol','Video volume',0,100)+range('pos','Clock height',30,70)+range('fade','Clock fade',10,100);
 if(view==='notes'){const order=d.pad.map((n,i)=>[n,i]).sort((a,b)=>b[0].star-a[0].star);h+='<h2>Notes</h2><textarea id="new" aria-label="New note" placeholder="New note"></textarea><button data-x="add">Save note</button><ul>'+order.map(([n,i])=>`<li><span>${esc(n.t)}</span><span><button data-x="star" data-i="${i}" aria-pressed="${n.star}" aria-label="Star">★</button> <button data-x="del" data-i="${i}" aria-label="Delete">✕</button></span></li>`).join('')+'</ul>'}
 if(view==='ai')h+='<h2>AI assistant</h2>'+d.chat.map(c=>`<p><b>${c.role==='user'?'You':'AI'}:</b> ${esc(c.content)}</p>`).join('')+`<textarea id="ask" aria-label="Your message" placeholder="Ask anything"></textarea><button data-x="send">${busy?'Thinking…':'Send'}</button> <button data-x="clear">Clear chat</button><p id="msg"></p>`;
 p.innerHTML=h}
async function send(){const q=$('#ask').value.trim();if(!q||busy)return;const ai=await window.claude?.use('sample');if(!ai){$('#msg').textContent='The assistant is not connected in the extension yet.';return}
 d.chat.push({role:'user',content:q});busy=true;pop();let fail='';
 try{const r=await ai(d.chat.slice(-9),{cache:false});d.chat.push({role:'assistant',content:r.text})}catch(e){d.chat.pop();fail='Could not get an answer. Please try again later.'}
 busy=false;save();pop();if(fail&&view==='ai'){$('#msg').textContent=fail;$('#ask').value=q}}
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const x=b.dataset.x,i=+b.dataset.i;
 if(!x){wall();return}
 if(x==='send')return send();
 if(x==='add'){const t=$('#new').value.trim();if(t)d.pad.push({t,star:false})}
 else if(x==='star')d.pad[i].star=!d.pad[i].star;else if(x==='del')d.pad.splice(i,1);else if(x==='clear')d.chat=[];
 else if(x==='nofile'){try{await idb('readwrite',s=>s.delete(d.mode))}catch(e){}wall(true)}
 else view=x==='close'?'':x;save();pop()});
document.addEventListener('change',async e=>{if(e.target.id!=='file'){style();return}const f=e.target.files[0];if(!f)return;try{await idb('readwrite',s=>s.put(f,d.mode));wall(true)}catch(err){$('#msg').textContent='This file could not be saved. Try a smaller one.'}});
document.addEventListener('input',e=>{const k=e.target.dataset.fx;if(k){fx()[k]=+e.target.value;save();style()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){view='';pop()}});
const mini=()=>$('#mini').textContent=$('#clock').textContent;setInterval(mini,1000);mini();wall();
;
// ---- part04.js ----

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
;
// ---- part05.js ----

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
;
// ---- part06.js ----

const art=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="s" x2="0" y2="1"><stop stop-color="#5d8fbe"/><stop offset=".6" stop-color="#e3eef0"/></linearGradient><linearGradient id="g" x2="0" y2="1"><stop stop-color="#8fb04c"/><stop offset="1" stop-color="#2c4a1e"/></linearGradient><filter id="b"><feGaussianBlur stdDeviation="16"/></filter></defs><rect width="1600" height="900" fill="url(#s)"/><path d="M0 470L230 250L390 390L560 300L800 500L1040 280L1200 370L1390 210L1600 400V900H0Z" fill="#6c8794"/><g fill="#fff" filter="url(#b)" opacity=".75"><ellipse cx="420" cy="210" rx="190" ry="34"/><ellipse cx="1130" cy="150" rx="230" ry="40"/><ellipse cx="820" cy="470" rx="340" ry="30"/></g><path d="M0 390C220 370 430 520 780 560V900H0Z" fill="#4d7334"/><path d="M1600 350C1330 360 1120 540 800 560V900H1600Z" fill="#5f8a39"/><path d="M0 610C300 540 620 560 800 570C1050 560 1320 580 1600 620V900H0Z" fill="url(#g)"/><path d="M790 565C900 610 640 640 700 700C780 770 1000 780 900 900H1140C1190 760 850 740 790 690C750 645 960 615 810 565Z" fill="#a9d3df"/></svg>`;
const st=document.createElement('style');st.textContent=`html.board[data-wall=valley] body{background:url("data:image/svg+xml,${encodeURIComponent(art)}") center/cover fixed}`;document.head.append(st);
d.dock=d.dock||{};
function desk(){const on=document.documentElement.classList.contains('board'),nav=$('#modes'),home=on?$('#bar'):$('footer');
 if(nav.parentNode!==home)on?home.prepend(nav):home.append(nav);
 if(on&&!d.dock[d.mode]){d.dock[d.mode]=1;const a=appsFor();[['GitHub','github.com'],['Notion','notion.so'],['Drive','drive.google.com'],['Calendar','calendar.google.com'],['LinkedIn','linkedin.com'],['Slack','slack.com']].forEach(([n,h])=>a.some(x=>x.n===n)||a.push({n,u:'https://'+h}));save();render();draw()}
 document.querySelectorAll('#apps a:not([data-l])').forEach(a=>{const t=a.textContent.trim();a.dataset.l=t[0]||'?';a.title=t;a.setAttribute('aria-label',t);a.style.setProperty('--hue',[...t].reduce((h,c)=>h*31+c.charCodeAt(0),7)%360)})}
new MutationObserver(desk).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
new MutationObserver(desk).observe($('#apps'),{childList:true});
setInterval(()=>{if(d.set[d.mode]&&document.documentElement.classList.contains('board'))$('#mini').textContent=$('#clock').textContent+'  '+$('#hello').textContent},1000);
desk();
;
// ---- part07.js ----

d.pos=d.pos||{};let mv=null;
const isBoard=()=>document.documentElement.classList.contains('board');
const fitRows=()=>Math.max(2,Math.floor((document.querySelector('aside').clientHeight+10)/102));
function place(){const p=d.pos[d.mode]||{};
 document.querySelectorAll('#wg .w').forEach(w=>{const x=p[w.dataset.k];if(!x||x.x===undefined||!isBoard())return;
  const W=Math.min(x.pw,innerWidth),H=Math.min(x.ph,innerHeight);
  Object.assign(w.style,{position:'fixed',width:W+'px',height:H+'px',zIndex:x.z||1,
   left:Math.max(0,Math.min(innerWidth-W,x.x*innerWidth))+'px',top:Math.max(0,Math.min(innerHeight-H,x.y*innerHeight))+'px'})})}
new MutationObserver(place).observe($('#wg'),{childList:true});
addEventListener('resize',()=>draw());
document.addEventListener('dragstart',e=>{if(isBoard()&&e.target.closest('.w'))e.preventDefault()});
document.addEventListener('pointerdown',e=>{const w=e.target.closest('#wg .w');if(!w||!isBoard()||e.button||e.target.closest('input,textarea,button,a,label'))return;
 if(e.pointerType!=='mouse'&&!e.target.closest('h3'))return;e.preventDefault();mv={w,x:e.clientX,y:e.clientY};w.classList.add('moving')});
document.addEventListener('pointermove',e=>{if(mv)mv.w.style.transform=`translate(${e.clientX-mv.x}px,${e.clientY-mv.y}px)`});
const drop=e=>{if(!mv)return;const {w,x,y}=mv;mv=null;w.classList.remove('moving');
 const dx=e.clientX-x,dy=e.clientY-y;w.style.transform='';
 if(e.type==='pointercancel'||Math.abs(dx)+Math.abs(dy)<6)return;
 const p=d.pos[d.mode]||(d.pos[d.mode]={});
 const all=[...document.querySelectorAll('#wg .w')],rects=all.map(el=>el.getBoundingClientRect());
 all.forEach((el,i)=>{const r=rects[i],old=p[el.dataset.k]||{},me=el===w;
  p[el.dataset.k]={x:(r.left+(me?dx:0))/innerWidth,y:(r.top+(me?dy:0))/innerHeight,pw:r.width,ph:r.height,z:me?(d.zc=(d.zc||1)+1):old.z||1}});
 save();draw()};
document.addEventListener('pointerup',drop);document.addEventListener('pointercancel',drop);
document.addEventListener('click',e=>{const t=e.target.closest('button')?.dataset;if(!t)return;
 if(t.b==='size'){const k=menu,o=d.pos[d.mode]?.[k],v=e.target.dataset.v;
  if(o){o.pw=v[1]==='4'?340:162;o.ph=v[2]==='4'?398:194}save();draw()}
 if(t.b==='layout'){delete d.pos[d.mode];delete d.wcfg[d.mode];save();draw()}},true);
$('#bar').insertAdjacentHTML('beforeend','<button data-b="layout">Reset layout</button>');
draw();
;
// ---- part08.js ----

{const box=$('#cfg'),pick=document.querySelector('aside>details');box.append(pick);pick.open=true;
box.insertAdjacentHTML('beforeend',`<label>Wallpaper <select data-set="wall">${opts.wall.map(o=>`<option>${o}</option>`).join('')}</select></label>`);
box.append(document.querySelector('#bar [data-x="paper"]'));box.lastElementChild.textContent='Your photo or video';
box.append($('#vb'),document.querySelector('#bar [data-b="layout"]'));
const toggle=on=>{box.hidden=!on;$('#cog').setAttribute('aria-expanded',on);if(on)box.querySelector('select').value=d.set[d.mode].wall};
$('#cog').addEventListener('click',()=>toggle(box.hidden));
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#cfg,#cog'))toggle(false)});
document.addEventListener('click',e=>{if(e.target.closest('#cfg [data-x="paper"]'))toggle(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)})}
;
// ---- part09.js ----

{let g='';for(let x=-2400;x<=4000;x+=130)g+=`M800 500L${x} 900`;
for(let y=560,s=8;y<900;y+=s,s*=1.22)g+=`M0 ${y}H1600`;
let stars='';for(let i=0;i<90;i++)stars+=`<circle cx="${i*379%1600}" cy="${i*157%520}" r="${i%3?1:1.8}"/>`;
const art=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="a" x2="0" y2="1"><stop stop-color="#0b0a24"/><stop offset="1" stop-color="#3b1a63"/></linearGradient><linearGradient id="b" x2="0" y2="1"><stop stop-color="#ffe08a"/><stop offset="1" stop-color="#d6338a"/></linearGradient></defs><rect width="1600" height="900" fill="url(#a)"/><g fill="#fff" opacity=".7">${stars}</g><circle cx="800" cy="520" r="200" fill="url(#b)"/><rect y="560" width="1600" height="340" fill="#070b1f"/><path d="${g}M0 560H1600" stroke="#3aa6b8" stroke-width="1.5" fill="none" opacity=".75"/></svg>`;
const st=document.createElement('style');st.textContent=`html[data-wall=grid] body{background:url("data:image/svg+xml,${encodeURIComponent(art)}") center/cover fixed}`;document.head.append(st)}
opts.wall.push('grid');document.querySelector('#cfg select[data-set="wall"]').add(new Option('grid'));
function neon(){if(d.mode==='work'&&!d.gridSet&&(d.binit.work||d.board.work===false)){d.gridSet=1;d.set.work.wall='grid';save();render()}}
document.addEventListener('click',()=>setTimeout(neon),true);setTimeout(neon);
;
// ---- part10.js ----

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
;
// ---- weather.js ----
W.weather='Weather';let wx='Enter your city.';
const base=body;
body=k=>k!=='weather'?base(k):`<p>${esc(wx)}</p><input id="city" placeholder="City" aria-label="City" value="${esc(d.city||'')}"><button data-wx="1">Show weather</button>`;
async function weather(){if(!d.city)return;
 try{const g=await (await fetch('https://geocoding-api.open-meteo.com/v1/search?count=1&name='+encodeURIComponent(d.city))).json();
  const p=g.results&&g.results[0];
  if(!p)wx='City not found. Check the spelling.';
  else{const r=await (await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${p.latitude}&longitude=${p.longitude}&current=temperature_2m`)).json();wx=`${p.name}: ${r.current.temperature_2m} °C now. Data: Open-Meteo.`}
 }catch(e){wx='Could not load the weather. Check your connection.'}
 draw()}
document.addEventListener('click',e=>{if(!e.target.closest('[data-wx]'))return;d.city=document.querySelector('#city').value.trim();save();weather()});
draw();weather();
;
// ---- extension.js ----
// Features that only work as a Chrome extension: real site icons and the GitHub graph.
const icon=u=>{const i=document.createElement('img');i.src=chrome.runtime.getURL('/_favicon/')+'?size=64&pageUrl='+encodeURIComponent(u);i.alt='';i.draggable=false;i.width=i.height=28;return i};
document.head.insertAdjacentHTML('beforeend','<style>#apps a:has(img)::after{content:none!important}.gh{display:grid;grid-auto-flow:column;grid-template-rows:repeat(7,9px);grid-auto-columns:9px;gap:2px;overflow:hidden;justify-content:end}.gh i{border-radius:2px;background:#0000001f}.gh i[data-l="1"]{background:#9be9a8}.gh i[data-l="2"]{background:#40c463}.gh i[data-l="3"]{background:#30a14e}.gh i[data-l="4"]{background:#216e39}</style>');
function icons2(){document.querySelectorAll('#apps a').forEach(a=>{if(!a.querySelector('img'))a.append(icon(a.href))});
 document.querySelectorAll('#wg .folder a').forEach(a=>{const i=a.querySelector('i');if(i&&!i.querySelector('img'))i.replaceChildren(icon(a.href))})}
new MutationObserver(icons2).observe(document.querySelector('#apps'),{childList:true});
new MutationObserver(icons2).observe(document.querySelector('#wg'),{childList:true});
const graphs={};
async function load(user){graphs[user]={msg:'Loading…'};
 try{const r=await fetch(`https://github.com/users/${encodeURIComponent(user)}/contributions`,{credentials:'omit'});if(!r.ok)throw 0;
  const doc=new DOMParser().parseFromString(await r.text(),'text/html');
  const days=[...doc.querySelectorAll('[data-date][data-level]')].map(c=>({date:c.dataset.date,l:+c.dataset.level})).sort((a,b)=>a.date.localeCompare(b.date));
  if(!days.length)throw 0;graphs[user]={days}}catch(e){graphs[user]={msg:'Could not load the graph. Check the username.'}}
 draw()}
const before=body;
body=k=>{if(k!=='github')return before(k);const u=d.gh;
 if(u&&!graphs[u])load(u);
 const g=u&&graphs[u];let h='<p>Enter your GitHub username.</p>';
 if(g)h=g.days?`<div class="gh">${'<i style="visibility:hidden"></i>'.repeat(new Date(g.days.slice(-182)[0].date+'T00:00').getDay())}${g.days.slice(-182).map(x=>`<i data-l="${x.l}" title="${x.date}"></i>`).join('')}</div>`:`<p>${g.msg}</p>`;
 return h+`<input data-gh placeholder="GitHub username" aria-label="GitHub username" value="${esc(u||'')}">${u?`<a href="https://github.com/${encodeURIComponent(u)}" target="_blank" rel="noopener">@${esc(u)}</a>`:''}`};
render();draw();icons2();
;
