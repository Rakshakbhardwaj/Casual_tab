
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
