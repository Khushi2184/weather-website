const uvUI=(()=>{
  const el=id=>document.getElementById(id);
  const colors=['#5acb72','#f4dc52','#ff9b42','#f35252','#a983ff'];
  let weather=null, placeKey='', day=0, hour=0, followNow=true, days=[], chartReady=false;
  function level(value) {
    if(!Number.isFinite(value))return {name:'Unavailable',color:'#8295aa',advice:'UV data is unavailable for this hour.'};
    const n=Math.round(value), i=n<3?0:n<6?1:n<8?2:n<11?3:4;
    const advice=[
      'UV exposure is low at this hour. Consider protection for long periods outdoors.',
      'Seek shade around midday. Use a hat, sunglasses, protective clothing and sunscreen.',
      'Protect exposed skin and eyes. Seek shade, especially around midday.',
      'Avoid strong midday sun where possible. Use shade, clothing, sunglasses and sunscreen.',
      'Take extra care outdoors. Avoid midday sun where possible and use full sun protection.'
    ][i];
    return {name:['Low','Moderate','High','Very high','Extreme'][i],color:colors[i],advice};
  }
  function formatHour(t) {
    return new Intl.DateTimeFormat('en-US',{timeZone:'UTC',hour:'numeric',minute:'2-digit',hour12:true})
      .format(new Date(t+'Z'));
  }
  function nowHour() {
    return weather?Number(weather.current.time.slice(11,13)):0;
  }
  function drawChart() {
    const chart=el('uvChart'); chart.replaceChildren();
    const entries=days[day]||[];
    for(const [i,entry] of entries.entries()) {
      const v=entry.value, info=level(v);
      const col=document.createElement('div'); col.className='uv-column';
      col.title=formatHour(entry.time)+' · '+(Number.isFinite(v)?Math.round(v):'Unavailable');
      const bar=document.createElement('span'); bar.className='uv-bar';
      bar.style.setProperty('--uv-height',Math.max(3,Number.isFinite(v)?Math.min(100,v/11*100):3)+'%');
      bar.style.setProperty('--uv-color',info.color);
      bar.style.setProperty('--delay',Math.min(i,23)*15+'ms');
      col.append(bar);
      col.onclick=()=>{hour=i;followNow=false;update();};
      chart.append(col);
    }
    chartReady=true;
  }
  function update() {
    const entry=days[day]?.[hour];
    if(!entry)return;
    const value=entry.value, info=level(value), n=Number.isFinite(value)?Math.round(value):null;
    el('uvValue').textContent=n===null?'—':String(n);
    el('uvValue').style.color=info.color;
    el('uvRing').style.stroke=info.color;
    const offset=308*(1-Math.min(Math.max(Number.isFinite(value)?value:0,0)/11,1));
    el('uvRing').style.strokeDashoffset=String(offset);
    el('uvTime').textContent=(day===0?'Today':'Tomorrow')+' · '+formatHour(entry.time)+(followNow?' · Current hour':'');
    el('uvLevel').textContent=info.name+' UV';
    el('uvLevel').style.color=info.color;
    el('uvAdvice').textContent=info.advice;
    el('uvHour').value=String(hour);
    el('uvHour').setAttribute('aria-valuetext',formatHour(entry.time)+' · '+info.name+' UV');
    [...el('uvChart').children].forEach((col,i)=>col.classList.toggle('selected',i===hour));
    el('uvToday').setAttribute('aria-pressed',String(day===0));
    el('uvTomorrow').setAttribute('aria-pressed',String(day===1));
  }
  function render(w,place) {
    weather=w;
    const key=place.latitude+','+place.longitude+':'+w.current.time.slice(0,10);
    if(key!==placeKey) {placeKey=key;day=0;hour=nowHour();followNow=true;}
    if(followNow)hour=nowHour();
    const date=w.current.time.slice(0,10);
    const dates=[...new Set(w.hourly.time.filter(t=>t.slice(0,10)>=date).map(t=>t.slice(0,10)))].slice(0,2);
    days=dates.map(d=>w.hourly.time.map((time,i)=>({time,value:w.hourly.uv_index[i]})).filter(x=>x.time.startsWith(d)));
    el('uvTomorrow').disabled=days.length<2;
    if(day>=days.length)day=0;
    hour=Math.min(hour,Math.max(0,(days[day]?.length||1)-1));
    el('uvHour').max=String(Math.max(0,(days[day]?.length||1)-1));
    drawChart(); update();
  }
  function changeDay(d) {
    if(!days[d])return;
    day=d; followNow=d===0; hour=d===0?nowHour():Math.min(12,days[d].length-1);
    el('uvHour').max=String(days[d].length-1);
    drawChart(); update();
  }
  el('uvToday').onclick=()=>changeDay(0);
  el('uvTomorrow').onclick=()=>changeDay(1);
  el('uvNow').onclick=()=>changeDay(0);
  el('uvHour').oninput=e=>{hour=Number(e.target.value);followNow=false;update();};
  return {render};
})();
