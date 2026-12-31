
{const box=$('#cfg'),pick=document.querySelector('aside>details');box.append(pick);pick.open=true;
box.insertAdjacentHTML('beforeend',`<label>Wallpaper <select data-set="wall">${opts.wall.map(o=>`<option>${o}</option>`).join('')}</select></label>`);
box.append(document.querySelector('#bar [data-x="paper"]'));box.lastElementChild.textContent='Your photo or video';
box.append($('#vb'),document.querySelector('#bar [data-b="layout"]'));
const toggle=on=>{box.hidden=!on;$('#cog').setAttribute('aria-expanded',on);if(on)box.querySelector('select').value=d.set[d.mode].wall};
$('#cog').addEventListener('click',()=>toggle(box.hidden));
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#cfg,#cog'))toggle(false)});
document.addEventListener('click',e=>{if(e.target.closest('#cfg [data-x="paper"]'))toggle(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)})}
