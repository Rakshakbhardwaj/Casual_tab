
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
