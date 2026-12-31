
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
