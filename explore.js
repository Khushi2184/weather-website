(() => {
  const el=id=>document.getElementById(id);
  const dialog=el('exploreDialog'), content=el('exploreContent');
  let tab='essentials', sequence=0;
  const cache=new Map();
  function node(tag,text,cls) {
    const n=document.createElement(tag);
    if(text!==undefined)n.textContent=text;
    if(cls)n.className=cls;
    return n;
  }
  function link(label,url) {
    const a=node('a',label,'explore-link');
    a.href=url; a.target='_blank'; a.rel='noreferrer'; return a;
  }
  function locationText() {
    return selected.country_code || selected.name!=='My location'
      ? [selected.name,selected.admin1,selected.country].filter(Boolean).join(', ')
      : selected.latitude.toFixed(2)+','+selected.longitude.toFixed(2);
  }
  function mapsSearch(query) {
    return 'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(query+' near '+locationText());
  }
  function suggestedItems() {
    if(!data)return [];
    const c=data.current, h=data.hourly;
    let start=h.time.findIndex(t=>t.slice(0,13)===c.time.slice(0,13)); if(start<0)start=0;
    const next=h.weather_code.slice(start,start+8);
    const wet=next.some(v=>(v>=51&&v<=67)||(v>=80&&v<=82)||v>=95)
      || h.precipitation_probability.slice(start,start+8).some(v=>v>=50);
    const snow=next.some(v=>(v>=71&&v<=77)||v===85||v===86);
    const items=[];
    const add=(icon,title,copy,search)=>items.push({icon,title,copy,search});
    if(wet)add('umbrella','Umbrella or rain jacket','Rain is possible in the next few hours.','umbrella raincoat shops');
    if(snow||c.apparent_temperature<12)add('coat','Insulated layers','Warm layers and grippy footwear can help in cold weather.','winter clothing shops');
    else if(c.apparent_temperature<18)add('coat','Light jacket','A useful layer for cool conditions.','jacket clothing shops');
    if(c.apparent_temperature>=25 || (c.is_day&&h.uv_index[start]>=3))add('glasses','Sunglasses and sun protection','Consider sunglasses, a hat and sunscreen outdoors.','sunglasses sunscreen shops');
    if(c.apparent_temperature>=28)add('drop','Reusable water bottle','Carry water when spending time in the heat.','water bottle shops');
    if(c.wind_speed_10m>=25)add('wind','Wind-resistant layer','A wind-resistant outer layer may be useful.','windbreaker shops');
    add('shoe','Walking shoes','Comfortable footwear for everyday travel.','walking shoe shops');
    return items;
  }
  function essentials() {
    if(!data) { content.append(node('p','Load a weather forecast to see local suggestions.')); return; }
    const items=suggestedItems();
    content.append(node('p','Suggested for the next few hours in '+selected.name+'.','explore-lead'));
    for(const item of items) {
      const card=node('div',undefined,'explore-card');
      const symbol=node('span',undefined,'explore-symbol'); symbol.innerHTML=icon(item.icon);
      const body=node('div',undefined,'explore-card-body');
      body.append(node('h3',item.title),node('p',item.copy),link('Find nearby shops ↗',mapsSearch(item.search)));
      card.append(symbol,body); content.append(card);
    }
    content.append(node('p','Shop searches open in Google Maps. Check hours and stock before visiting.','explore-foot'));
  }
  const shopTypes={
    umbrella:['outdoor','clothes','department_store'],
    coat:['outdoor','clothes','department_store'],
    glasses:['optician','chemist','department_store'],
    drop:['supermarket','convenience','outdoor'],
    wind:['outdoor','clothes','department_store'],
    shoe:['shoes','sports','outdoor']
  };
  const shopLabels={
    outdoor:'Outdoor shop',clothes:'Clothing shop',department_store:'Department store',
    optician:'Optician',chemist:'Chemist',supermarket:'Supermarket',convenience:'Convenience store',
    shoes:'Shoe shop',sports:'Sports shop'
  };
  const regions={
    na:'US CA MX',
    ca:'BZ CR SV GT HN NI PA CU DO HT JM BS BB TT',
    sa:'AR BO BR CL CO EC GY PE PY SR UY VE FK GF',
    as:'IN PK BD NP BT LK MV AF CN JP KR KP MN TW HK MO MM TH LA KH VN MY SG ID PH BN TL IR IQ SY JO LB IL PS SA AE OM YE QA BH KW TR GE AM AZ KZ UZ TM KG TJ',
    af:'DZ AO BJ BW BF BI CV CM CF TD KM CG CD DJ EG GQ ER SZ ET GA GM GH GN GW CI KE LS LR LY MG MW ML MR MU MA MZ NA NE NG RW ST SN SC SL SO ZA SS SD TZ TG TN UG ZM ZW',
    oc:'AU NZ PG FJ SB VU NC WS TO KI FM MH PW NR TV',
    eu:'GB IE FR DE ES PT IT NL BE LU CH AT PL CZ SK HU SI HR BA RS ME AL MK GR BG RO MD UA BY LT LV EE FI SE NO DK IS MT CY RU'
  };
  function shopEndpoint() {
    const code=selected.country_code;
    let region=Object.keys(regions).find(r=>regions[r].split(' ').includes(code));
    if(!region) {
      const lat=selected.latitude, lon=selected.longitude;
      region=lon<-30?(lat>15?'na':'sa'):lon>110?(lat<0?'oc':'as'):
        lon>45?'as':lat<35?'af':'eu';
    }
    return 'https://ovp.dresel.systems/'+(region==='eu'?'api':'api-'+region)+'/interpreter';
  }
  let pending=null;
  function distanceKm(lat1,lon1,lat2,lon2) {
    const r=Math.PI/180, a=Math.sin((lat2-lat1)*r/2)**2+
      Math.cos(lat1*r)*Math.cos(lat2*r)*Math.sin((lon2-lon1)*r/2)**2;
    return 6371*2*Math.atan2(Math.sqrt(a),Math.sqrt(Math.max(0,1-a)));
  }
  function shopCard(shop,items) {
    const card=node('div',undefined,'place-card');
    const top=node('div',undefined,'place-card-top');
    top.append(node('span',shopLabels[shop.type]||'Shop','place-kind'),
      node('span','~'+shop.distance.toFixed(1)+' km away','place-distance'));
    card.append(top,node('h3',shop.name));
    const matches=items.filter(item=>(shopTypes[item.icon]||[]).includes(shop.type));
    card.append(node('p','May carry: '+matches.map(x=>x.title.toLowerCase()).join(', ')+'.'));
    if(shop.address)card.append(node('p',shop.address,'explore-foot'));
    const actions=node('div',undefined,'place-actions');
    const map='https://www.openstreetmap.org/?mlat='+shop.lat+'&mlon='+shop.lon+'#map=17/'+shop.lat+'/'+shop.lon;
    const google='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(shop.name+' '+shop.lat+','+shop.lon);
    actions.append(link('View map ↗',map),link('Search on Google Maps ↗',google));
    card.append(actions); return card;
  }
  function shopFallback(items) {
    const box=node('div',undefined,'shop-fallback');
    box.append(node('p','Search nearby shops by item','explore-lead'));
    for(const item of items)box.append(link(item.title+' ↗',mapsSearch(item.search)));
    return box;
  }
  async function places() {
    const token=++sequence, items=suggestedItems();
    content.append(node('p','Looking for nearby shops…','explore-lead'),shopFallback(items));
    const types=[...new Set(items.flatMap(item=>shopTypes[item.icon]||[]))];
    const lat=selected.latitude.toFixed(2), lon=selected.longitude.toFixed(2);
    const key=lat+','+lon+':'+types.sort().join(',');
    const controller=new AbortController();
    pending=controller;
    const timeout=setTimeout(()=>controller.abort(),35000);
    try {
      let elements=cache.get(key);
      if(!elements) {
        const query='[out:json][timeout:25];nwr(around:3500,'+lat+','+lon+')['+
          '"shop"~"^('+types.join('|')+')$"];out center;';
        const res=await fetch(shopEndpoint()+'?data='+encodeURIComponent(query),{signal:controller.signal});
        if(!res.ok)throw Error();
        const json=await res.json();
        if(!Array.isArray(json.elements))throw Error();
        elements=json.elements; cache.set(key,elements);
      }
      if(token!==sequence||tab!=='places'||!dialog.open)return;
      const shops=elements.map(e=>{
        const t=e.tags||{}, lat=e.lat??e.center?.lat, lon=e.lon??e.center?.lon;
        const name=t.name||t.brand;
        if(!name||!Number.isFinite(lat)||!Number.isFinite(lon)||!types.includes(t.shop)||
          /tailor|tailoring|laundry|dry clean|fabric|uniform/i.test(name))return null;
        const address=[t['addr:housenumber'],t['addr:street'],t['addr:city']].filter(Boolean).join(' ');
        return {name,type:t.shop,lat,lon,address,distance:distanceKm(selected.latitude,selected.longitude,lat,lon)};
      }).filter(Boolean).sort((a,b)=>{
        const preference={outdoor:0,department_store:.2,sports:.3,shoes:.3,optician:.3,chemist:.4,supermarket:.4,convenience:.5,clothes:.7};
        return (a.distance+preference[a.type])-(b.distance+preference[b.type]);
      });
      const unique=[];
      for(const s of shops) {
        if(!unique.some(x=>x.name===s.name&&distanceKm(x.lat,x.lon,s.lat,s.lon)<.12))unique.push(s);
        if(unique.length===6)break;
      }
      content.replaceChildren(node('p','Nearby shops for your weather essentials','explore-lead'));
      if(!unique.length)content.append(node('p','No matching named shops were found in the mapped area. Try the searches below.'));
      for(const shop of unique)content.append(shopCard(shop,items));
      content.append(shopFallback(items),node('p','Shop locations are from OpenStreetMap. Distances are approximate. Check stock and opening hours before visiting.','explore-foot'),
        link('© OpenStreetMap contributors','https://www.openstreetmap.org/copyright'));
    } catch(e) {
      if(token!==sequence||tab!=='places'||!dialog.open)return;
      content.replaceChildren(node('p','Live shop listings are unavailable right now. Try a nearby shop search below.','explore-lead'),shopFallback(items));
    } finally {
      clearTimeout(timeout);
      if(pending===controller)pending=null;
    }
  }
  function render() {
    ++sequence; if(pending)pending.abort(); content.replaceChildren();
    el('essentialsTab').setAttribute('aria-pressed',String(tab==='essentials'));
    el('placesTab').setAttribute('aria-pressed',String(tab==='places'));
    if(tab==='essentials')essentials();
    else if(data)places();
    else content.append(node('p','Load a city forecast to find nearby places.'));
  }
  el('exploreButton').onclick=()=>{
    el('exploreContext').textContent=data?selected.name+' · '+temp(data.current.apparent_temperature)+'°'+unit+' feels like':'Select a city to explore';
    tab='essentials'; dialog.showModal(); render();
  };
  el('exploreClose').onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
  dialog.addEventListener('close',()=>{++sequence; if(pending)pending.abort();});
  el('essentialsTab').onclick=()=>{tab='essentials';render();};
  el('placesTab').onclick=()=>{tab='places';render();};
})();

