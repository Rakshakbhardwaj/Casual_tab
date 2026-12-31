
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
