const $ = id => document.getElementById(id);
const svg = (body, size=24) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
const paths = {
  search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4.5 4.5"/>',
  target:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/>',
  pin:'<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  wind:'<path d="M3 8h12a3 3 0 1 0-3-3M2 12h17a3 3 0 1 1-3 3M4 16h7a3 3 0 1 1-3 3"/>',
  drop:'<path d="M12 2s-7 8-7 13a7 7 0 0 0 14 0c0-5-7-13-7-13Z"/>',
  pressure:'<path d="M4 19a10 10 0 1 1 16 0H4Z"/><path d="m12 14 4-5"/><circle cx="12" cy="14" r="1"/>',
  sun:'<circle cx="12" cy="12" r="4.5"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>',
  eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  rise:'<path d="M2 18h20M5 15a7 7 0 0 1 14 0M12 2v4m-8 3 3 2m13-2-3 2"/>'
};
Object.assign(paths,{
  shirt:'<path d="m8 3-6 4 3 5 3-2v11h8V10l3 2 3-5-6-4a4 4 0 0 1-8 0Z"/>',
  coat:'<path d="m8 3-4 3-2 9 4 1 2-7v12h8V9l2 7 4-1-2-9-4-3-4 3-4-3Zm4 3v15M8 3l4 6 4-6"/>',
  umbrella:'<path d="M2 12a10 10 0 0 1 20 0c-3-3-6-3-8 0-2-3-5-3-7 0-2-3-4-3-5 0ZM12 2v1m0 9v6a3 3 0 0 0 6 0"/>',
  glasses:'<path d="M2 11h8l-1 5a3.5 3.5 0 0 1-7 0v-5Zm12 0h8v5a3.5 3.5 0 0 1-7 0l-1-5Zm-4 2c1-2 3-2 4 0M2 11l2-5m18 5-2-5"/>',
  shoe:'<path d="m3 9 5 2 4-5 3 5 6 3v5H3a2 2 0 0 1-2-2v-4l2-4Zm-1 8h19m-8-7 3-1m-1 4 3-1"/>',
  scarf:'<path d="M6 4c2-2 10-2 12 0l-1 5c-2 2-8 2-10 0L6 4Zm3 6-2 11 5-1 1-10m2 0 2 8 4-2-4-8"/>',
  hat:'<path d="M5 15a7 7 0 0 1 14 0M3 15h18v4H3zM10 5c0-2 4-2 4 0"/>'
});
const icon = name => svg(paths[name] || paths.sun);
const cloud = '<path d="M7 19h11a4 4 0 0 0 .3-8A6.5 6.5 0 0 0 6 10.5 4.3 4.3 0 0 0 7 19Z"/>';
const sun = '<circle cx="12" cy="12" r="4.3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>';
function weatherIcon(code, day=true) {
  let body;
  if (code === 0) body = day ? `<g stroke="#ffca72">${sun}</g>` : '<path stroke="#c4d8ff" d="M20 15A8.5 8.5 0 0 1 9 3a8.5 8.5 0 1 0 11 12Z"/>';
  else if (code <= 2) body = `${day?`<g stroke="#ffca72" transform="translate(-1 -2) scale(.72)">${sun}</g>`:'<path stroke="#c4d8ff" d="M13 8A6 6 0 0 1 6 2a6 6 0 1 0 7 6Z"/>'}<g stroke="#d5e7f5" fill="#344b61">${cloud}</g>`;
  else if (code === 3) body = `<g stroke="#d5e7f5" fill="#344b61">${cloud}</g>`;
  else if (code === 45 || code === 48) body = '<g stroke="#c5d8e5" fill="#344b61" transform="translate(0 -3)">'+cloud+'</g><path stroke="#a7c1d4" d="M4 19h16M7 22h10"/>';
  else {
    body = `<g stroke="#d5e7f5" fill="#344b61" transform="translate(0 -4)">${cloud}</g>`;
    if (code >= 95) body += '<path stroke="#ffca72" d="m13 15-4 5h4l-2 4"/>';
    else if ((code >= 71 && code <= 77) || code === 85 || code === 86) body += '<g stroke="#d1e9ff"><path d="M8 17v5m-2-3 4 2m-4 0 4-2m6-2v5m-2-3 4 2m-4 0 4-2"/></g>';
    else body += '<path stroke="#77c7ff" d="m8 17-2 4m7-4-2 4m7-4-2 4"/>';
  }
  return svg(body);
}
function description(c) {
  if(c===0)return 'Clear sky';
  if(c===1)return 'Mostly clear';
  if(c===2)return 'Partly cloudy';
  if(c===3)return 'Overcast';
  if(c===45||c===48)return 'Foggy';
  if(c>=95)return 'Thunderstorm';
  if(c>=85)return 'Snow showers';
  if(c>=80)return 'Rain showers';
  if(c>=71)return 'Snow';
  if(c>=61)return 'Rain';
  if(c>=51)return 'Drizzle';
  return 'Cloudy';
}
$('brandmark').innerHTML = svg('<path d="M5 11a6 6 0 0 1 10-6M8 2v2M2 8h2M3 3l2 2"/><path d="M7 20h11a4 4 0 0 0 0-8 6 6 0 0 0-11-1 4.5 4.5 0 0 0 0 9Z"/>');
$('searchIcon').innerHTML=icon('search'); $('locate').innerHTML=icon('target'); $('pin').innerHTML=icon('pin');
let unit='C', data=null, selected={name:'New Delhi',admin1:'Delhi',country_code:'IN',latitude:28.6139,longitude:77.209}, request=0, pendingLoad=false;
const temp = n => Math.round(unit==='C'?n:n*9/5+32);
const localDate = (s, options) => new Intl.DateTimeFormat('en-US',{...options,timeZone:'UTC'}).format(new Date(s.length===10?s+'T12:00:00Z':s+'Z'));
const hourLabel = s => localDate(s,{hour:'numeric',hour12:true}).replace(' ', '');
const compass = d => ['N','NE','E','SE','S','SW','W','NW'][Math.round(d/45)%8];
function renderOutfit(c,h,i) {
  const t=c.apparent_temperature;
  let items, mood;
  if(t>=30) {
    mood='Hot weather';
    items=[['shirt','Breathable clothes','Loose, lightweight cotton or linen.'],['shoe','Light footwear','Breathable shoes or sandals.']];
  } else if(t>=24) {
    mood='Warm weather';
    items=[['shirt','Light layers','A breathable T-shirt and light trousers or shorts.'],['shoe','Comfortable shoes','Lightweight shoes for walking.']];
  } else if(t>=18) {
    mood='Mild weather';
    items=[['shirt','Everyday top','A T-shirt or light long-sleeved top.'],['coat','Light layer','Bring a thin jacket for cooler moments.']];
  } else if(t>=12) {
    mood='Cool weather';
    items=[['coat','Sweater or jacket','A sweater with a light or medium jacket.'],['shoe','Covered shoes','Closed shoes and comfortable socks.']];
  } else if(t>=5) {
    mood='Cold weather';
    items=[['coat','Warm jacket','Layer a sweater under an insulated coat.'],['scarf','Warm accessories','A scarf and warm socks can help.']];
  } else {
    mood='Very cold weather';
    items=[['coat','Insulated layers','A thermal base, warm mid-layer and insulated coat.'],['hat','Hat and gloves','Cover exposed skin and keep hands warm.']];
  }
  const code=c.weather_code, wet=(code>=51&&code<=67)||(code>=80&&code<=82)||code>=95;
  const snow=(code>=71&&code<=77)||code===85||code===86;
  if(wet)items.push(['umbrella','Rain protection','A waterproof jacket or umbrella is useful.']);
  else if(snow)items.push(['shoe','Winter footwear','Waterproof boots with good grip.']);
  else if(h.precipitation_probability[i]>=50)items.push(['umbrella','Pack an umbrella','Rain is possible in the next hour.']);
  if(c.wind_speed_10m>=25)items.push(['coat','Wind protection','Choose a wind-resistant outer layer.']);
  if(c.is_day && h.uv_index[i]>=3)items.push(['glasses','Sun protection','Sunglasses, a brimmed hat and sunscreen.']);
  $('outfitIntro').textContent=mood+' in '+selected.name+' · Feels like '+temp(t)+'°'+unit;
  $('outfitItems').innerHTML=items.map(([ic,title,copy])=>`<div class="outfit-card"><span class="outfit-icon">${icon(ic)}</span><div><h3>${title}</h3><p>${copy}</p></div></div>`).join('');
}
const motionPreference=window.matchMedia('(prefers-reduced-motion: reduce)');
let liveMotion=true;
function updateMotionControl() {
  $('hero').classList.toggle('motion-paused',!liveMotion);
  $('hero').classList.toggle('motion-enabled',liveMotion);
  $('motionToggle').setAttribute('aria-pressed',String(liveMotion));
  $('motionToggle').title=liveMotion?'Pause weather animation':'Start weather animation';
}
$('motionToggle').onclick=()=>{liveMotion=!liveMotion;updateMotionControl();};
const onMotionPreferenceChange=()=>{
  liveMotion=!motionPreference.matches;updateMotionControl();
};
if(motionPreference.addEventListener)motionPreference.addEventListener('change',onMotionPreferenceChange);
else if(motionPreference.addListener)motionPreference.addListener(onMotionPreferenceChange);
updateMotionControl();
const effectSamples={
  sun:[0,true,5,0],cloud:[3,true,18,0],rain:[63,true,22,1],
  snow:[73,true,14,1],fog:[45,true,4,0],wind:[2,true,42,0]
};
function refreshEffects() {
  const mode=$('effectMode').value;
  if(mode!=='auto'&&effectSamples[mode]) {scene(...effectSamples[mode]);return;}
  const c=data?.current;
  if(c)scene(c.weather_code,!!c.is_day,c.wind_speed_10m,c.precipitation);
  else scene(...effectSamples.wind);
}
$('effectMode').onchange=refreshEffects;
function scene(code,day,wind=0,precip=0) {
  const snowy=(code>=71&&code<=77)||code===85||code===86;
  const rainy=(code>=51&&code<=67)||(code>=80&&code<=82)||code>=95;
  const foggy=code===45||code===48;
  const cloudy=(code>=2&&!foggy)||rainy||snowy;
  const heavy=[55,57,65,67,75,77,82,86,99].includes(code)||Number(precip)>=1.5;
  const speed=Math.max(0,Math.min(60,Number(wind)||0));
  const sky=$('liveSky');
  sky.className='live-sky'+(day?' sky-day':' sky-night')+
    (cloudy?' sky-cloudy':'')+(foggy?' sky-foggy':'')+
    (rainy?' sky-rainy':'')+(code>=95?' sky-storm':'')+
    (!day&&!cloudy&&!foggy?' sky-clear-night':'');
  sky.style.setProperty('--cloud-duration',Math.max(9,42-speed*.5)+'s');
  const photo=snowy?'snow':rainy?'rain':!day?'night':code>=2?'cloudy':'landscape';
  $('heroPhoto').style.backgroundImage=`url('assets/${photo}.jpg')`;
  $('heroPhoto').style.backgroundPosition=photo==='night'?'center 80%':'center 48%';
  const p=$('particles');
  p.className='particles'+(snowy?' snow':'');
  p.replaceChildren();
  p.style.setProperty('--wind-drift',(-15-speed*1.5)+'px');
  if(rainy||snowy) {
    const count=heavy?64:code>=51&&code<=57?18:36;
    for(let i=0;i<count;i++) {
      const el=document.createElement('i');
      el.style.left=((i*37)%101)+'%';
      el.style.animationDelay=(-(i%19)*.37)+'s';
      el.style.animationDuration=(snowy?3+(i%5)*.65:Math.max(.55,1.2-speed*.007)+(i%5)*.09)+'s';
      el.style.setProperty('--drop-size',(snowy?3+i%4:12+i%14)+'px');
      p.append(el);
    }
  } else if(speed>=20&&!foggy) {
    for(let i=0;i<9;i++) {
      const el=document.createElement('i');
      el.className='wind-streak';
      el.style.top=(12+i*9)+'%';
      el.style.animationDelay=(-i*1.7)+'s';
      el.style.animationDuration=Math.max(3,12-speed*.13)+'s';
      p.append(el);
    }
  }
}
function render() {
  if(!data)return;
  const c=data.current, h=data.hourly, d=data.daily;
  $('place').textContent=selected.name;
  $('localDate').textContent=localDate(c.time,{weekday:'long',month:'long',day:'numeric',hour:'numeric',minute:'2-digit'});
  $('temperature').textContent=temp(c.temperature_2m)+'°';
  $('feels').textContent='Feels like '+temp(c.apparent_temperature)+'°'+unit+'  ·  '+c.relative_humidity_2m+'% humidity';
  $('conditionIcon').innerHTML=weatherIcon(c.weather_code,!!c.is_day);
  $('conditionText').textContent=description(c.weather_code);
  refreshEffects();
  let start=h.time.findIndex(t=>t.slice(0,13)===c.time.slice(0,13)); if(start<0)start=0;
  renderOutfit(c,h,start);
  uvUI.render(data,selected);
  moonUI.render(data,selected);
  const indices=Array.from({length:Math.min(8,h.time.length-start)},(_,i)=>start+i);
  const vals=indices.map(i=>h.temperature_2m[i]);
  const lo=Math.min(...vals), hi=Math.max(...vals);
  const points=vals.map((v,i)=>[ (i+.5)*100/vals.length, 58-(v-lo)/Math.max(hi-lo,2)*42 ]);
  const line=points.map(([x,y],i)=>`${i?'L':'M'}${x*10},${y}`).join(' ');
  const area=line+` L${points.at(-1)[0]*10},78 L${points[0][0]*10},78 Z`;
  const hours=indices.map((i,n)=>`<div class="hour"><span class="time" title="${localDate(h.time[i],{weekday:'long',month:'short',day:'numeric'})}">${n===0?'Now':hourLabel(h.time[i])}</span><span class="weather-icon" role="img" aria-label="${description(h.weather_code[i])}">${weatherIcon(h.weather_code[i],h.is_day[i])}</span><strong>${temp(h.temperature_2m[i])}°</strong></div>`).join('');
  const dots=points.map(([x,y])=>`<circle cx="${x*10}" cy="${y}" r="4" fill="#80e4d4" stroke="#1a2a3e" stroke-width="2" vector-effect="non-scaling-stroke"/>`).join('');
  const rain=indices.map(i=>`<span title="Chance of precipitation" aria-label="${h.precipitation_probability[i]}% chance of precipitation">${icon('drop')}${h.precipitation_probability[i]}%</span>`).join('');
  $('hourlyContent').innerHTML=`<div class="hours">${hours}</div><svg class="chart" viewBox="0 0 1000 84" preserveAspectRatio="none" role="img" aria-label="Hourly temperature trend"><defs><linearGradient id="fill" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#69e1ce" stop-opacity=".3"/><stop offset="1" stop-color="#69e1ce" stop-opacity="0"/></linearGradient></defs><path d="${area}" fill="url(#fill)"/><path d="${line}" fill="none" stroke="#80e4d4" stroke-width="2.5" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round"/>${dots}</svg><div class="hour-rain">${rain}</div>`;
  const crossesMidnight=indices.some(i=>h.time[i].slice(0,10)!==h.time[start].slice(0,10));
  $('hourlyNote').textContent=(data.timezone||'City local time').replaceAll('_',' ')+' · '+(crossesMidnight?'Includes tomorrow · ':'')+'Rain percentages show chance of precipitation.';
  const min=Math.min(...d.temperature_2m_min), max=Math.max(...d.temperature_2m_max), span=Math.max(max-min,1);
  $('weeklyContent').innerHTML=d.time.map((t,i)=>{
    const low=d.temperature_2m_min[i], high=d.temperature_2m_max[i];
    return `<div class="day"><span class="day-name">${i===0?'Today':localDate(t,{weekday:'short'})}<small>${localDate(t,{month:'short',day:'numeric'})}</small></span><span class="weather-icon" role="img" aria-label="${description(d.weather_code[i])}" title="${description(d.weather_code[i])}">${weatherIcon(d.weather_code[i],true)}</span><span class="range" aria-label="Low ${temp(low)} degrees, high ${temp(high)} degrees"><span>${temp(low)}°</span><span class="track"><i style="left:${(low-min)/span*100}%;width:${Math.max((high-low)/span*100,3)}%"></i></span><b>${temp(high)}°</b></span><span class="day-rain" title="Maximum hourly chance of precipitation" aria-label="${d.precipitation_probability_max[i]}% maximum hourly chance of precipitation">${d.precipitation_probability_max[i]}%</span></div>`;
  }).join('');
  const vis=h.visibility[start]/1000;
  const cards=[
    ['wind','Wind',Math.round(c.wind_speed_10m)+' km/h',compass(c.wind_direction_10m)],
    ['drop','Humidity',c.relative_humidity_2m+'%',''],
    ['pressure','Pressure',Math.round(c.pressure_msl)+' hPa',''],
    ['sun','UV index',String(Math.round(h.uv_index[start])),''],
    ['eye','Visibility',Math.round(vis)+' km',''],
    ['rise','Sunrise',hourLabel(d.sunrise[0]),''],
    ['sun','Sunset',hourLabel(d.sunset[0]),''],
    ['drop','Rain chance',h.precipitation_probability[start]+'%','']
  ];
  $('details').innerHTML=cards.map(([ic,label,val,extra])=>`<div class="detail-card"><span class="detail-icon">${icon(ic)}</span><div class="detail-label">${label}</div><div class="detail-value">${val} <small>${extra}</small></div></div>`).join('');
}
async function load(place) {
  const token=++request;
  pendingLoad=true;
  $('status').textContent=data?'Updating forecast…':'Loading forecast · effects preview';
  const params=new URLSearchParams({
    latitude:place.latitude,longitude:place.longitude,timezone:'auto',forecast_days:'7',
    current:'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,pressure_msl,wind_speed_10m,wind_direction_10m',
    hourly:'temperature_2m,apparent_temperature,wind_speed_10m,weather_code,is_day,precipitation_probability,visibility,uv_index',
    daily:'weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max'
  });
  try{
    const res=await fetch('https://api.open-meteo.com/v1/forecast?'+params);
    if(!res.ok)throw Error('Forecast unavailable');
    const result=await res.json();
    if(token!==request)return;
    if(!result.current||!result.hourly||!result.daily)throw Error('Incomplete forecast');
    if(!place.country_code && ['Asia/Kolkata','Asia/Calcutta'].includes(result.timezone))place.country_code='IN';
    data=result; selected=place; render(); $('status').textContent='';
    loadAir(place,result.current.time,token);
    updateNotices(place,result);
  }catch(e){
    if(token===request){
      $('status').textContent='Forecast unavailable. Effects are in preview mode. Check your connection and try searching again.';
      markForecastStale();
    }
  }finally{
    if(token===request)pendingLoad=false;
  }
}
const pollenTypes=[['alder_pollen','Alder'],['birch_pollen','Birch'],['grass_pollen','Grass'],['mugwort_pollen','Mugwort'],['olive_pollen','Olive'],['ragweed_pollen','Ragweed']];
const aqiLabel = n => n<=50?'Good':n<=100?'Moderate':n<=150?'Unhealthy for sensitive groups':n<=200?'Unhealthy':n<=300?'Very unhealthy':'Hazardous';
async function loadAir(place, time, token) {
  $('airStatus').textContent='Loading local air data…';
  $('airContent').replaceChildren();
  const params=new URLSearchParams({
    latitude:place.latitude,longitude:place.longitude,timezone:'auto',forecast_days:'1',
    hourly:['us_aqi','pm2_5','pm10',...pollenTypes.map(p=>p[0])].join(',')
  });
  try {
    const res=await fetch('https://air-quality-api.open-meteo.com/v1/air-quality?'+params);
    if(!res.ok)throw Error('Air data unavailable');
    const json=await res.json(), h=json.hourly;
    if(token!==request)return;
    const i=h.time.findIndex(t=>t.slice(0,13)===time.slice(0,13));
    if(i<0)throw Error('Current hour unavailable');
    const value=k=>Number.isFinite(h[k]?.[i])?h[k][i]:null;
    const aqi=value('us_aqi'), fine=value('pm2_5'), coarse=value('pm10');
    $('airStatus').textContent='Modelled for '+localDate(h.time[i],{hour:'numeric',minute:'2-digit'})+' local time';
    let html='<div class="air-metrics">';
    html+='<div><span>US AQI</span><strong>'+(aqi===null?'—':Math.round(aqi))+'</strong><small>'+(aqi===null?'Unavailable':aqiLabel(aqi))+'</small></div>';
    html+='<div><span>PM2.5</span><strong>'+(fine===null?'—':fine.toFixed(1))+'</strong><small>µg/m³</small></div>';
    html+='<div><span>PM10</span><strong>'+(coarse===null?'—':coarse.toFixed(1))+'</strong><small>µg/m³</small></div></div>';
    const available=pollenTypes.filter(([k])=>value(k)!==null);
    html+='<h4>Pollen forecast</h4>';
    if(available.length){
      html+='<div class="pollen-grid">'+pollenTypes.map(([k,label])=>'<div><span>'+label+'</span><b>'+(value(k)===null?'—':value(k).toFixed(1))+'</b></div>').join('')+'</div><p class="air-foot">Grains/m³ · Modelled concentrations</p>';
    }else{
      html+='<p class="allergy-copy">Pollen readings are unavailable here. This source provides pollen forecasts for parts of Europe during pollen season.</p>';
    }
    $('airContent').innerHTML=html;
  }catch(e){
    if(token===request)$('airStatus').textContent='Local air and pollen data are currently unavailable.';
  }
}
function setUnit(u){
  unit=u;
  for(const [id,v] of [['celsius','C'],['fahrenheit','F']]){
    $(id).classList.toggle('active',u===v); $(id).setAttribute('aria-pressed',String(u===v));
  }
  render();
}
$('celsius').onclick=()=>setUnit('C'); $('fahrenheit').onclick=()=>setUnit('F');
let timer, searchToken=0, locationAttempt=0;
function closeResults(){ $('results').hidden=true; $('cityInput').setAttribute('aria-expanded','false'); }
function choose(p){ $('cityInput').value=''; closeResults(); ++searchToken; ++locationAttempt; load(p); }
$('cityInput').addEventListener('input',()=>{
  clearTimeout(timer); const q=$('cityInput').value.trim(); const token=++searchToken;
  closeResults(); if(q.length<2)return;
  timer=setTimeout(async()=>{
    try{
      const res=await fetch('https://geocoding-api.open-meteo.com/v1/search?count=30&language=en&format=json&name='+encodeURIComponent(q));
      if(!res.ok)throw Error();
      const json=await res.json(); if(token!==searchToken)return;
      const box=$('results'); box.replaceChildren();
      for(const p of json.results||[]){
        const b=document.createElement('button'); b.type='button'; b.textContent=p.name;
        const sub=document.createElement('small'); sub.textContent=[...new Set([p.admin2,p.admin1,p.country].filter(Boolean))].join(', '); b.append(sub);
        b.onclick=()=>choose(p); box.append(b);
      }
      if(!box.children.length){const msg=document.createElement('small');msg.textContent='No places found. Try a postal code or Local places.';msg.style.padding='10px';box.append(msg);}
      box.hidden=false; $('cityInput').setAttribute('aria-expanded','true');
    }catch(e){ if(token===searchToken){$('status').textContent='Place search is unavailable. Try Local places or try again.';} }
  },300);
});
$('cityInput').addEventListener('keydown',e=>{
  if(e.key==='Escape')closeResults();
  if(e.key==='ArrowDown'){e.preventDefault();$('results').querySelector('button')?.focus();}
  if(e.key==='Enter'){const b=$('results').querySelector('button');if(!$('results').hidden&&b)b.click();}
});
$('results').addEventListener('keydown',e=>{
  const bs=[...$('results').querySelectorAll('button')], i=bs.indexOf(document.activeElement);
  if(e.key==='ArrowDown'){e.preventDefault();bs[(i+1)%bs.length]?.focus();}
  if(e.key==='ArrowUp'){e.preventDefault();if(i<=0)$('cityInput').focus();else bs[i-1]?.focus();}
  if(e.key==='Escape'){closeResults();$('cityInput').focus();}
});
document.addEventListener('click',e=>{if(!$('searchBox').contains(e.target))closeResults();});
// Saved places stay in this browser. Coordinates are sent to the forecast API when used.
const savedKey='cirrus.savedPlaces.v1';
let savedPlaces=[];
try {
  const stored=JSON.parse(localStorage.getItem(savedKey)||'[]');
  if(Array.isArray(stored))savedPlaces=stored.filter(p=>p&&typeof p.name==='string'&&
    Number.isFinite(p.latitude)&&Math.abs(p.latitude)<=90&&Number.isFinite(p.longitude)&&Math.abs(p.longitude)<=180);
} catch(e) {}
function storePlaces() {
  try {localStorage.setItem(savedKey,JSON.stringify(savedPlaces));return true;}
  catch(e){return false;}
}
function samePlace(a,b) {
  return Math.abs(a.latitude-b.latitude)<0.0001&&Math.abs(a.longitude-b.longitude)<0.0001;
}
function renderSavedPlaces() {
  const box=$('savedPlaces');box.replaceChildren();
  if(!savedPlaces.length) {
    const empty=document.createElement('p');empty.textContent='No saved places yet.';box.append(empty);return;
  }
  for(const p of savedPlaces) {
    const row=document.createElement('div');row.className='saved-place-row';
    const open=document.createElement('button');open.type='button';open.textContent=p.name;
    open.onclick=()=>{$('localPlacesDialog').close();choose(p);};
    const remove=document.createElement('button');remove.type='button';remove.textContent='Remove';
    remove.setAttribute('aria-label','Remove '+p.name);
    remove.onclick=()=>{savedPlaces=savedPlaces.filter(x=>x!==p);storePlaces();renderSavedPlaces();};
    row.append(open,remove);box.append(row);
  }
}
$('localPlacesOpen').onclick=()=>{
  closeResults();$('localPlacesStatus').textContent='';renderSavedPlaces();$('localPlacesDialog').showModal();
};
$('localPlacesClose').onclick=()=>$('localPlacesDialog').close();
$('coordinateForm').onsubmit=e=>{
  e.preventDefault();
  const lat=Number($('coordinateLat').value),lon=Number($('coordinateLon').value);
  if(!$('coordinateLat').value.trim()||!$('coordinateLon').value.trim()||
    !Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180) {
    $('localPlacesStatus').textContent='Enter a latitude from -90 to 90 and a longitude from -180 to 180.';return;
  }
  const name=$('coordinateName').value.trim()||lat.toFixed(3)+', '+lon.toFixed(3);
  $('localPlacesDialog').close();choose({name,latitude:lat,longitude:lon});
};
$('saveCurrentPlace').onclick=()=>{
  if(savedPlaces.some(p=>samePlace(p,selected))) {
    $('localPlacesStatus').textContent='This place is already saved.';return;
  }
  savedPlaces.push({...selected});
  const persisted=storePlaces();renderSavedPlaces();
  $('localPlacesStatus').textContent=persisted?'Place saved in this browser.':'Place saved for this session only.';
};
async function resolveDevicePlace(coords) {
  const place={name:'My location',latitude:coords.latitude,longitude:coords.longitude};
  const params=new URLSearchParams({latitude:coords.latitude,longitude:coords.longitude,localityLanguage:'en'});
  const controller=new AbortController(), timeout=setTimeout(()=>controller.abort(),8000);
  try {
    const res=await fetch('https://api.bigdatacloud.net/data/reverse-geocode-client?'+params,{signal:controller.signal});
    if(!res.ok)throw Error('Location lookup unavailable');
    const info=await res.json();
    place.name=info.city||info.locality||'My location';
    place.admin1=info.principalSubdivision||'';
    place.country_code=info.countryCode||'';
    place.country=info.countryName||'';
    if(!place.country_code)place.locationLookupFailed=true;
  } catch(e) {
    place.locationLookupFailed=true;
  } finally { clearTimeout(timeout); }
  return place;
}
$('locate').onclick=()=>{
  if(!navigator.geolocation){$('status').textContent='Location is unavailable in this browser. Search for a town or village instead.';return;}
  $('locationDialog').showModal();
};
$('locationClose').onclick=$('locationCancel').onclick=()=>$('locationDialog').close();
$('locationConfirm').onclick=()=>{
  $('locationDialog').close();
  const attempt=++locationAttempt;
  $('status').textContent='Finding your location…';
  navigator.geolocation.getCurrentPosition(async p=>{
    if(attempt!==locationAttempt)return;
    const place=await resolveDevicePlace(p.coords);
    if(attempt===locationAttempt)load(place);
  },()=>{
    if(attempt===locationAttempt)$('status').textContent='Location access was unavailable. Search for a town or village instead.';
  },{timeout:10000});
};
refreshEffects();
load(selected);
setInterval(()=>{ if(!pendingLoad) load(selected); }, 15*60*1000);
