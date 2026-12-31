
{let g='';for(let x=-2400;x<=4000;x+=130)g+=`M800 500L${x} 900`;
for(let y=560,s=8;y<900;y+=s,s*=1.22)g+=`M0 ${y}H1600`;
let stars='';for(let i=0;i<90;i++)stars+=`<circle cx="${i*379%1600}" cy="${i*157%520}" r="${i%3?1:1.8}"/>`;
const art=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="a" x2="0" y2="1"><stop stop-color="#0b0a24"/><stop offset="1" stop-color="#3b1a63"/></linearGradient><linearGradient id="b" x2="0" y2="1"><stop stop-color="#ffe08a"/><stop offset="1" stop-color="#d6338a"/></linearGradient></defs><rect width="1600" height="900" fill="url(#a)"/><g fill="#fff" opacity=".7">${stars}</g><circle cx="800" cy="520" r="200" fill="url(#b)"/><rect y="560" width="1600" height="340" fill="#070b1f"/><path d="${g}M0 560H1600" stroke="#3aa6b8" stroke-width="1.5" fill="none" opacity=".75"/></svg>`;
const st=document.createElement('style');st.textContent=`html[data-wall=grid] body{background:url("data:image/svg+xml,${encodeURIComponent(art)}") center/cover fixed}`;document.head.append(st)}
opts.wall.push('grid');document.querySelector('#cfg select[data-set="wall"]').add(new Option('grid'));
function neon(){if(d.mode==='work'&&!d.gridSet&&(d.binit.work||d.board.work===false)){d.gridSet=1;d.set.work.wall='grid';save();render()}}
document.addEventListener('click',()=>setTimeout(neon),true);setTimeout(neon);
