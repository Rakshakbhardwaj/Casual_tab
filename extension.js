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
