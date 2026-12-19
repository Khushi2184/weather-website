// Approximate geocentric lunar phase from truncated ecliptic longitude series.
// Dates are computed locally; phase drawings are schematic.
const moonUI=(()=>{
  const names=['New Moon','Waxing Crescent','First Quarter','Waxing Gibbous',
    'Full Moon','Waning Gibbous','Last Quarter','Waning Crescent'];
  const radians=Math.PI/180, norm=x=>((x%360)+360)%360;
  const sin=x=>Math.sin(x*radians);
  const day=86400000;
  const byId=id=>document.getElementById(id);
  let zone, south=false;
  let artAngle=null, artFlip=false, frame=0;
  const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function angleAt(time) {
    const t=(time/day+2440587.5-2451545)/36525, t2=t*t;
    const d=norm(297.8501921+445267.1114034*t-0.0018819*t2);
    const m=norm(357.5291092+35999.0502909*t-0.0001536*t2);
    const mp=norm(134.9633964+477198.8675055*t+0.0087414*t2);
    const f=norm(93.2720950+483202.0175233*t-0.0036539*t2);
    const moon=218.3164477+481267.88123421*t-0.0015786*t2
      +6.288774*sin(mp)+1.274027*sin(2*d-mp)+0.658314*sin(2*d)
      +0.213618*sin(2*mp)-0.185116*sin(m)-0.114332*sin(2*f)
      +0.058793*sin(2*d-2*mp)+0.057066*sin(2*d-m-mp)
      +0.053322*sin(2*d+mp)+0.045758*sin(2*d-m)
      -0.040923*sin(m-mp)-0.034720*sin(d)-0.030383*sin(m+mp)
      +0.015327*sin(2*d-2*f)-0.012528*sin(mp+2*f)+0.010980*sin(mp-2*f);
    const sun=280.46646+36000.76983*t+0.0003032*t2
      +(1.914602-0.004817*t-0.000014*t2)*sin(m)
      +(0.019993-0.000101*t)*sin(2*m)+0.000289*sin(3*m);
    return norm(moon-sun);
  }
  function nextPhase(target,now) {
    let lo=now, a=angleAt(lo), remaining=norm(target-a);
    if(remaining<0.0001)remaining=360;
    for(let i=0;i<36;i++) {
      let hi=lo+day, b=angleAt(hi), advance=norm(b-a);
      if(advance>=remaining) {
        const baseAngle=a;
        for(let j=0;j<35;j++) {
          const mid=(lo+hi)/2;
          if(norm(angleAt(mid)-baseAngle)<remaining)lo=mid; else hi=mid;
        }
        return (lo+hi)/2;
      }
      remaining-=advance; lo=hi; a=b;
    }
    return null;
  }
  function phaseName(a) {
    if(a<6||a>=354)return names[0];
    if(a<84)return names[1];
    if(a<96)return names[2];
    if(a<174)return names[3];
    if(a<186)return names[4];
    if(a<264)return names[5];
    if(a<276)return names[6];
    return names[7];
  }
  const illumination=a=>Math.round((1-Math.cos(a*radians))*50);
  function shapeFor(a) {
    const lit=illumination(a), waxing=a<=180;
    const rx=Math.max(0.001,45*Math.abs(Math.cos(a*radians)));
    if(lit===0)return 'M50 5Z';
    if(lit===100)return 'M50 5 A45 45 0 1 1 50 95 A45 45 0 1 1 50 5Z';
    return 'M50 5 A45 45 0 0 1 50 95 A'+rx+' 45 0 0 '+(Math.cos(a*radians)>0?0:1)+' 50 5Z';
  }
  function drawing(a,id,flip) {
    const waxing=a<=180, shape=shapeFor(a);
    const craters=[[30,24,7,5],[63,22,4,3],[43,37,10,7],[72,42,8,10],
      [24,51,5,8],[55,59,6,5],[37,75,8,6],[69,75,5,4],[49,87,3,2],
      [20,35,3,4],[58,42,3,3],[29,64,3,3],[77,59,4,5],[48,17,2,2]];
    const texture=craters.map(([x,y,rx,ry])=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="#6e7584" opacity=".24"/><ellipse cx="'+x+'" cy="'+(y+1)+'" rx="'+(rx*.68)+'" ry="'+(ry*.6)+'" fill="#535d70" opacity=".18"/>').join('');
    const mirror=(!waxing)!==flip;
    return '<svg viewBox="0 0 100 100" aria-hidden="true"><defs>'+
      '<radialGradient id="'+id+'dark"><stop stop-color="#273447"/><stop offset="1" stop-color="#111c2b"/></radialGradient>'+
      '<radialGradient id="'+id+'light" cx="34%" cy="28%"><stop stop-color="#fff9de"/><stop offset=".6" stop-color="#d8d8cf"/><stop offset="1" stop-color="#929eb1"/></radialGradient>'+
      '<clipPath id="'+id+'clip"><path d="'+shape+'"/></clipPath></defs>'+
      '<circle cx="50" cy="50" r="45" fill="url(#'+id+'dark)" stroke="#415065" stroke-width=".7"/>'+
      '<g class="moon-lit" transform="'+(mirror?'translate(100 0) scale(-1 1)':'')+'"><g clip-path="url(#'+id+'clip)">'+
      '<circle cx="50" cy="50" r="45" fill="url(#'+id+'light)"/>'+texture+'</g></g></svg>';
  }
  function animateArt(target,flip,direction=0) {
    const art=byId('moonArt');
    if(artAngle===null) {
      art.innerHTML=drawing(target,'moonMain',flip);
      artAngle=target; artFlip=flip; return;
    }
    const update=a=>{
      artAngle=norm(a);
      art.querySelector('clipPath path').setAttribute('d',shapeFor(artAngle));
      const mirror=(artAngle>180)!==flip;
      art.querySelector('.moon-lit').setAttribute('transform',mirror?'translate(100 0) scale(-1 1)':'');
      artFlip=flip;
    };
    cancelAnimationFrame(frame);
    let delta=norm(target-artAngle+180)-180;
    if(direction>0 && delta<0)delta+=360;
    if(direction<0 && delta>0)delta-=360;
    if(reduced()||Math.abs(delta)<0.2||artFlip!==flip){update(target);return;}
    const start=artAngle, duration=480;
    let began;
    const tick=time=>{
      if(began===undefined)began=time;
      const t=Math.min(1,(time-began)/duration), ease=t*t*(3-2*t);
      update(start+delta*ease);
      if(t<1)frame=requestAnimationFrame(tick);
    };
    frame=requestAnimationFrame(tick);
  }
  function format(time,options) {
    try{return new Intl.DateTimeFormat('en-US',{...options,timeZone:zone}).format(time);}
    catch(e){return new Intl.DateTimeFormat('en-US',options).format(time);}
  }
  const descriptions=[
    'The Moon is near the Sun in the sky. Its illuminated side faces away from Earth, so it is usually hard to see.',
    'A thin crescent becomes visible after sunset as the illuminated portion grows.',
    'Half of the Moon’s visible face is illuminated. It is often visible in the afternoon and evening.',
    'More than half of the visible face is illuminated, and the bright area continues to grow.',
    'The side facing Earth is fully illuminated. The Moon usually rises around sunset.',
    'More than half of the visible face remains illuminated, but the bright area is shrinking.',
    'Half of the visible face is illuminated again. It is often visible in the early morning.',
    'A thin crescent remains visible before sunrise as the illuminated portion shrinks.'
  ];
  let selectedPhase=null, initialized=false;
  function selectPhase(index) {
    selectedPhase=index;
    paint();
  }
  function paint() {
    const now=Date.now(), angle=angleAt(now), current=phaseName(angle);
    const preview=selectedPhase!==null, shown=preview?selectedPhase*45:angle;
    const index=preview?selectedPhase:names.indexOf(current);
    byId('moonDate').textContent=format(now,{month:'short',day:'numeric'});
    byId('moonMode').textContent=preview?'Phase preview':'Current phase';
    byId('moonPhase').textContent=preview?names[selectedPhase]:current;
    byId('moonIllumination').textContent='About '+illumination(shown)+'% illuminated';
    byId('moonReset').hidden=!preview;
    animateArt(shown,south);
    const strip=byId('moonCycle');
    if(!initialized) {
      strip.innerHTML=names.map((name,i)=>
        '<button type="button" class="moon-step" data-phase="'+i+'" aria-label="Information about '+name+'">'+drawing(i*45,'moonMini'+i,false)+'<span>'+name+'</span></button>').join('');
      strip.addEventListener('click',e=>{
        const button=e.target.closest('[data-phase]');
        if(button)selectPhase(Number(button.dataset.phase));
      });
      byId('moonReset').onclick=()=>{selectedPhase=null;paint();};
      initialized=true;
    }
    for(const button of strip.querySelectorAll('[data-phase]')) {
      button.setAttribute('aria-pressed',String(Number(button.dataset.phase)===index));
    }
    byId('moonPhaseInfo').hidden=!preview;
    if(preview) {
      byId('moonInfoTitle').textContent=names[selectedPhase];
      byId('moonInfoText').textContent=descriptions[selectedPhase];
    }
    const events=[0,2,4,6].map(i=>({name:names[i],time:nextPhase(i*45,now)}))
      .filter(e=>e.time!==null).sort((a,b)=>a.time-b.time);
    byId('moonNextEvent').textContent=events.length
      ? events[0].name+' · '+format(events[0].time,{month:'short',day:'numeric'}) : 'Unavailable';
    byId('moonUpcoming').innerHTML=events.map(e=>'<div class="moon-event"><span>'+e.name+'</span><time datetime="'+new Date(e.time).toISOString()+'">'+
      format(e.time,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})+'</time></div>').join('');
  }
  function render(weather,place) {
    zone=weather?.timezone;
    south=Number(place?.latitude)<0;
    paint();
  }
  paint();
  setInterval(paint,60000);
  return {render,angleAt,nextPhase,illumination};
})();
