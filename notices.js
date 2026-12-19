// Weather notices combine official NWS alerts where supported with clearly
// labelled planning reminders derived from the weather forecast.
const noticeEl = id => document.getElementById(id);
let noticePlace=null, noticeWeather=null, noticeVersion=0, officialAlerts=[], officialState='idle', noticeWeatherStale=false;
let noticeWorker=null;
const seenNotices=new Set();
const readNotices=new Set();
try {
  for(const k of JSON.parse(sessionStorage.getItem('cirrus-seen-notices')||'[]')) seenNotices.add(k);
  for(const k of JSON.parse(sessionStorage.getItem('cirrus-read-notices')||'[]')) readNotices.add(k);
} catch(e) {}
function rememberNotice(key) {
  seenNotices.add(key);
  try { sessionStorage.setItem('cirrus-seen-notices',JSON.stringify([...seenNotices].slice(-200))); } catch(e) {}
}
function noticeNode(tag,text,cls) {
  const n=document.createElement(tag);
  if(text!==undefined)n.textContent=text;
  if(cls)n.className=cls;
  return n;
}
function noticeLink(label,url) {
  const a=noticeNode('a',label); a.href=url; a.target='_blank'; a.rel='noreferrer'; return a;
}
function sendNoticeNotification(title,body,key) {
  if(seenNotices.has(key))return;
  rememberNotice(key);
  if('Notification' in window && Notification.permission==='granted') {
    try {
      if(noticeWorker) noticeWorker.showNotification(title,{body,tag:key}).catch(()=>{});
      else new Notification(title,{body,tag:key});
    } catch(e) {}
  }
}
function forecastNoticeId(f) {
  const loc=noticePlace.country_code+':'+noticePlace.latitude+','+noticePlace.longitude;
  return 'forecast:'+loc+':'+f.key+':'+f.time.slice(0,10);
}
function officialNoticeId(f) {
  return (noticePlace.country_code==='IN'?'sachet:':'nws:')+f.id;
}
function activeNoticeIds() {
  if(!noticePlace||!noticeWeather)return [];
  return [
    ...officialAlerts.map(officialNoticeId),
    ...(noticeWeatherStale?[]:forecastNotices(noticeWeather).map(forecastNoticeId))
  ];
}
function updateNoticeBadge() {
  const ids=activeNoticeIds(), open=!noticeEl('noticePanel').hidden;
  if(open) {
    for(const id of ids)readNotices.add(id);
    try { sessionStorage.setItem('cirrus-read-notices',JSON.stringify([...readNotices].slice(-200))); } catch(e) {}
  }
  const unread=ids.filter(id=>!readNotices.has(id)).length;
  const badge=noticeEl('noticeBadge'), button=noticeEl('noticeToggle');
  badge.hidden=unread===0;
  badge.textContent=unread>9?'9+':String(unread);
  button.classList.toggle('has-notices',unread>0);
  button.setAttribute('aria-label',unread?('Weather notices, '+unread+' unread'):'Weather notices');
}
function setNoticePanel(open,returnFocus=false) {
  noticeEl('noticePanel').hidden=!open;
  noticeEl('noticeToggle').setAttribute('aria-expanded',String(open));
  updateNoticeBadge();
  if(returnFocus)noticeEl('noticeToggle').focus();
}
function updateContacts(country) {
  const sources=noticeEl('noticeSources'), contacts=noticeEl('emergencyContacts');
  sources.replaceChildren(); contacts.replaceChildren();
  if(country==='IN') {
    sources.append(noticeLink('NDMA SACHET official alerts','https://sachet.ndma.gov.in/'),
      noticeLink('IMD warnings','https://mausam.imd.gov.in/'));
    for(const [label,num] of [['Emergency services','112'],['Disaster helpline','1070']]) {
      const a=noticeNode('a',label+' · '+num,'contact-link'); a.href='tel:'+num; contacts.append(a);
    }
    contacts.append(noticeLink('India government helplines','https://www.india.gov.in/directory/helpline'));
  } else if(country==='US') {
    sources.append(noticeLink('NWS official alerts','https://www.weather.gov/'));
    const a=noticeNode('a','Emergency services · 911','contact-link'); a.href='tel:911'; contacts.append(a);
    contacts.append(noticeLink('911 information','https://www.911.gov/calling-911/'));
  } else if(['GB','CA','AU'].includes(country)) {
    const regional={
      GB:['Met Office warnings','https://weather.metoffice.gov.uk/warnings-and-advice/uk-warnings','999','https://www.gov.uk/guidance/999-and-112-the-uks-national-emergency-numbers'],
      CA:['Environment Canada weather','https://weather.gc.ca/','911','https://www.canada.ca/en/immigration-refugees-citizenship/services/settle-canada/laws.html'],
      AU:['Bureau of Meteorology','https://www.bom.gov.au/','000','https://kids.triplezero.gov.au/about/']
    }[country];
    sources.append(noticeLink(regional[0],regional[1]));
    const a=noticeNode('a','Emergency services · '+regional[2],'contact-link');
    a.href='tel:'+regional[2]; contacts.append(a,noticeLink('Emergency number information',regional[3]));
  } else {
    sources.append(noticeLink('WMO weather warnings','https://severeweather.wmo.int/'));
    contacts.append(noticeNode('span','Use your local emergency number if immediate help is needed.'));
  }
}
function forecastNotices(weather) {
  const h=weather.hourly, c=weather.current;
  let start=h.time.findIndex(t=>t.slice(0,13)===c.time.slice(0,13));
  if(start<0)return [];
  const results=new Map();
  for(let i=start;i<Math.min(start+12,h.time.length);i++) {
    const code=h.weather_code[i], feels=h.apparent_temperature[i], wind=h.wind_speed_10m[i];
    const add=(key,title,advice)=>{
      if(!results.has(key))results.set(key,{key,title,advice,time:h.time[i]});
    };
    if(code>=95)add('thunder','Thunderstorms forecast','Plan access to an indoor shelter. Go indoors if you hear thunder.');
    if(code===65||code===82||code===67)add('rain','Heavy precipitation forecast','Watch for flooding and avoid flooded roads.');
    if(code===75||code===86)add('snow','Heavy snow forecast','Avoid unnecessary travel and check local road advisories.');
    if(code===45||code===48)add('fog','Fog forecast','Visibility may be reduced. Take care when travelling.');
    if(Number.isFinite(feels)&&feels>=38)add('heat','High feels-like temperature','Plan cooling breaks and carry water.');
    if(Number.isFinite(feels)&&feels<=-10)add('cold','Low feels-like temperature','Wear insulating layers and limit exposure.');
    if(Number.isFinite(wind)&&wind>=50)add('wind','Strong winds forecast','Secure loose outdoor items and take care near trees.');
  }
  return [...results.values()];
}
function noticeTime(iso,zone) {
  try { return new Intl.DateTimeFormat('en-US',{timeZone:zone,month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}).format(new Date(iso)); }
  catch(e) { return iso||'Time unavailable'; }
}
function forecastTime(iso) {
  try { return new Intl.DateTimeFormat('en-US',{timeZone:'UTC',weekday:'short',hour:'numeric',minute:'2-digit'}).format(new Date(iso+'Z')); }
  catch(e) { return iso; }
}
function renderNotices() {
  updateNoticeBadge();
  const box=noticeEl('noticeContent'); box.replaceChildren();
  if(!noticePlace||!noticeWeather) {
    if(noticeWeatherStale)box.append(noticeNode('p','Weather notices are unavailable until the forecast loads.','notice-status'));
    return;
  }
  const country=noticePlace.country_code, zone=noticeWeather.timezone;
  let status=country==='US'
    ? (officialState==='loading'?'Checking NWS alerts…':officialState==='error'?'NWS alert check unavailable. Open the official source for updates.':officialAlerts.length+' active NWS alert'+(officialAlerts.length===1?'':'s')+' for this point.')
    : country==='IN'?(officialState==='server-required'?'Start the full app with start.bat for automatic SACHET alerts. Official warning links are available below.':officialState==='loading'?'Checking NDMA SACHET alerts…':officialState==='error'?'SACHET alert check unavailable. Open the official source for updates.':officialState==='partial'?'SACHET check incomplete. Check the official source for all warnings.':officialAlerts.length+' active SACHET alert'+(officialAlerts.length===1?'':'s')+' matching this location. Check the official source for wider warnings.'):
      ['GB','CA','AU'].includes(country)?'Check the linked national weather service for official warnings.':
      'Official alert feed is unavailable here. Search for a city to match regional contacts.';
  box.append(noticeNode('p',status,'notice-status'));
  for(const f of officialAlerts) {
    const p=f.properties;
    const card=noticeNode('details',undefined,'official-alert');
    const summary=noticeNode('summary',p.event+' · '+(p.severity||'Severity unknown'));
    card.append(summary,noticeNode('p',p.headline||p.event));
    if(p.area)card.append(noticeNode('p','Area: '+p.area));
    if(p.expires)card.append(noticeNode('p','Expires '+noticeTime(p.expires,zone)));
    if(p.description)card.append(noticeNode('p',p.description,'alert-text'));
    if(p.instruction)card.append(noticeNode('p','Official instructions\n'+p.instruction,'alert-text'));
    if(p.url)card.append(noticeLink('Read official alert',p.url));
    box.append(card);
  }
  if(noticeWeatherStale) {
    box.append(noticeNode('p','Forecast heads-ups are paused until the weather data refreshes. Check official sources.','notice-status'));
    return;
  }
  const forecast=forecastNotices(noticeWeather);
  if(forecast.length) {
    box.append(noticeNode('h3','Forecast heads-up · next 12 hours','forecast-heading'));
    for(const f of forecast) {
      const row=noticeNode('div',undefined,'forecast-notice');
      row.append(noticeNode('strong',f.title),noticeNode('small',forecastTime(f.time)+' local'),noticeNode('span',f.advice));
      box.append(row);
    }
    box.append(noticeNode('p','These reminders use forecast conditions and do not predict tornadoes or replace official warnings.','notice-status'));
  } else {
    box.append(noticeNode('p','No forecast conditions meet the app’s heads-up thresholds in the next 12 hours. Continue checking official alerts.','notice-status'));
  }
}
function notifyCurrent() {
  if(!noticePlace||!noticeWeather)return;
  const loc=noticePlace.country_code+':'+noticePlace.latitude+','+noticePlace.longitude;
  const fresh=officialAlerts.filter(f=>!seenNotices.has(officialNoticeId(f)));
  if(fresh.length) {
    const rank={Extreme:4,Severe:3,Moderate:2,Minor:1};
    fresh.sort((a,b)=>(rank[b.properties.severity]||0)-(rank[a.properties.severity]||0));
    const f=fresh[0], p=f.properties;
    sendNoticeNotification('Official alert · '+p.event,p.headline||'Open notices for official instructions.',officialNoticeId(f));
    for(const other of fresh.slice(1))rememberNotice(officialNoticeId(other));
    return;
  }
  if(officialAlerts.length||noticeWeatherStale)return;
  const forecasts=forecastNotices(noticeWeather).map(f=>({...f,id:forecastNoticeId(f)}));
  const f=forecasts.find(f=>!seenNotices.has(f.id));
  if(f) {
    sendNoticeNotification('Forecast heads-up · '+f.title,f.advice,f.id);
    for(const other of forecasts)rememberNotice(other.id);
  }
}
async function checkOfficial(version) {
  if(!noticePlace||!['US','IN'].includes(noticePlace.country_code))return;
  const p=noticePlace;
  officialState='loading'; renderNotices();
  try {
    if(p.country_code==='IN') {
      if(location.protocol==='file:') {
        officialState='server-required'; renderNotices(); notifyCurrent(); return;
      }
      const params=new URLSearchParams({lat:p.latitude,lon:p.longitude,region:p.admin1||'',city:p.name||''});
      const res=await fetch('/api/india-alerts?'+params);
      if(!res.ok)throw Error();
      const json=await res.json();
      if(version!==noticeVersion)return;
      if(!Array.isArray(json.alerts))throw Error();
      officialAlerts=json.alerts.map(a=>({id:a.id,properties:a}));
      officialState=json.partial?'partial':'ready'; renderNotices(); notifyCurrent();
      return;
    }
    const url='https://api.weather.gov/alerts/active?point='+p.latitude.toFixed(4)+','+p.longitude.toFixed(4);
    const res=await fetch(url);
    if(!res.ok)throw Error();
    const json=await res.json();
    if(version!==noticeVersion)return;
    if(!Array.isArray(json.features))throw Error();
    officialAlerts=json.features.filter(f=>f.properties && f.properties.status==='Actual' && f.properties.messageType!=='Cancel');
    officialState='ready'; renderNotices(); notifyCurrent();
  } catch(e) {
    if(version!==noticeVersion)return;
    officialAlerts=[]; officialState='error'; renderNotices(); notifyCurrent();
  }
}
function updateNotices(place,weather) {
  noticePlace=place; noticeWeather=weather; officialAlerts=[]; noticeWeatherStale=false;
  const area=[place.name,place.admin1,place.country||place.country_code].filter(Boolean).join(' · ');
  noticeEl('noticeArea').textContent='Alert area · '+(area||'Selected location')+
    (place.locationLookupFailed?' · Country lookup unavailable. Search for a city to check official alerts.':'');
  const version=++noticeVersion;
  officialState=['US','IN'].includes(place.country_code)?'loading':'unavailable';
  updateContacts(place.country_code); renderNotices();
  if(['US','IN'].includes(place.country_code))checkOfficial(version);
  else notifyCurrent();
}
function markForecastStale() {
  noticeWeatherStale=true;
  renderNotices();
}
setInterval(()=>{
  if(['US','IN'].includes(noticePlace?.country_code))checkOfficial(noticeVersion);
},5*60*1000);
noticeEl('noticeToggle').onclick=e=>{
  e.stopPropagation();
  setNoticePanel(noticeEl('noticeToggle').getAttribute('aria-expanded')!=='true');
};
noticeEl('noticeClose').onclick=()=>setNoticePanel(false,true);
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!noticeEl('noticePanel').hidden)setNoticePanel(false,true);
});
document.addEventListener('pointerdown',e=>{
  if(!noticeEl('noticePanel').hidden&&!noticeEl('noticePanel').contains(e.target)&&!noticeEl('noticeToggle').contains(e.target))setNoticePanel(false);
});
function updateNotifyButton() {
  const b=noticeEl('notifyButton');
  if(!('Notification' in window)||!window.isSecureContext) {
    b.textContent='Browser alerts unavailable'; b.disabled=true;
  } else if(Notification.permission==='granted') {
    b.textContent='Browser alerts enabled'; b.disabled=true;
  } else if(Notification.permission==='denied') {
    b.textContent='Alerts blocked in browser'; b.disabled=true;
  } else { b.textContent='Enable notifications'; b.disabled=false; }
}
noticeEl('notifyButton').onclick=async()=>{
  try {
    const permission=await Notification.requestPermission();
    if(permission==='granted' && 'serviceWorker' in navigator) {
      try { noticeWorker=await navigator.serviceWorker.register('./weather-notifications.js'); } catch(e) {}
    }
  } catch(e) {}
  updateNotifyButton();
};
updateNotifyButton();
if('Notification' in window && Notification.permission==='granted' && 'serviceWorker' in navigator) {
  navigator.serviceWorker.getRegistration().then(r=>{noticeWorker=r||null;}).catch(()=>{});
}
