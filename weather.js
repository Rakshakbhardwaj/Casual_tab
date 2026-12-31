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
