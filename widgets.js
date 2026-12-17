let selectedDate='',weatherVersion=0,weatherKey=''
function line(parent,text,tag='div'){
 const node=document.createElement(tag);node.textContent=text;parent.append(node);return node
}
function setupWidgets(){
 for(const [id,title,side] of [['tasks','Today','left'],['calendar','Calendar','left'],['memo','Notes','left'],['weather','Weather','right'],['clocks','World clocks','right'],['stats','Focus','right']]){
   const card=line(el(side+'Rail'),'','section')
   card.className='widget';card.id='card'+id
   line(card,title,'h3');line(card,'').id=id+'Body'
 }
 el('memoBody').innerHTML='<textarea id="memoText" aria-label="Pinned notes" placeholder="Write a note…"></textarea>'
 el('memoText').oninput=e=>{prefs.note=e.target.value;$('textarea').value=prefs.note;save()}
 for(const zone of Intl.supportedValuesOf('timeZone'))el('zone').add(new Option(zone.replaceAll('_',' '),zone))
 el('addZone').onclick=()=>{
   if(!prefs.zones.includes(el('zone').value))prefs.zones.push(el('zone').value)
   prefs.clocks=true;save();syncSettings();widgets();appearance();wallpaper()
 }
 el('cityForm').onsubmit=findCity
 setInterval(()=>{if(needsForecast()&&!document.hidden)forecast()},1800000)
}
function widgets(){
 for(const node of document.querySelectorAll('.widget'))node.hidden=!prefs[node.id.slice(4)]
 el('memoText').value=prefs.note
 tasks();agenda();statistics();worldClocks();positions()
 const id=needsForecast()?JSON.stringify([prefs.location,prefs.units]):''
 if(id!==weatherKey){weatherKey=id;weatherVersion++;liveWeather=null;if(id)forecast();updateWeatherInfo()}
}
function tasks(){
 const root=el('tasksBody')
 root.replaceChildren()
 const day=localDay(),done=prefs.todos.filter(item=>item.done===day).length
 line(root,done+' / '+prefs.goal+' completed today','small')
 const bar=line(root,'','progress');bar.max=prefs.goal;bar.value=done
 for(const item of prefs.todos){
   const row=line(root,'');row.className='row'
   const label=line(row,'','label'),check=line(label,'','input')
   check.type='checkbox';check.checked=!!item.done
   check.onchange=()=>{item.done=check.checked?day:'';save();tasks()}
   line(label,item.text,item.done?'s':'span')
   button(row,'×',()=>{prefs.todos.splice(prefs.todos.indexOf(item),1);save();tasks()}).title='Remove task'
 }
 const form=line(root,'','form');form.className='row'
 form.innerHTML='<input placeholder="Add a task" maxlength="120" required><button aria-label="Add task">+</button>'
 form.onsubmit=e=>{
   e.preventDefault();const text=form.elements[0].value.trim()
   if(text){prefs.todos.push({text,done:''});save();tasks();$('#tasksBody form input').focus()}
 }
}
function agenda(){
 const root=el('calendarBody'),now=new Date()
 root.replaceChildren()
 const form=line(root,'','form')
 form.innerHTML='<input type="date" aria-label="Event date" required><div class="row"><input type="time" aria-label="Event time" required><input placeholder="Event" maxlength="100" required><button aria-label="Add event">+</button></div>'
 const [date,time,title]=form.elements
 date.value=selectedDate||localDay();date.onchange=()=>selectedDate=date.value;time.value='12:00'
 form.onsubmit=e=>{
   e.preventDefault()
   if(!title.value.trim())return
   prefs.events.push({date:date.value+'T'+time.value,text:title.value.trim()})
   save();agenda()
 }
 const upcoming=prefs.events.filter(event=>new Date(event.date)>=now).length
 line(root,upcoming+' upcoming','small')
 for(const event of [...prefs.events].sort((a,b)=>a.date.localeCompare(b.date))){
   const when=new Date(event.date)
   const row=line(root,'');row.className='row'
   if(when<now)row.style.opacity=.6
   const detail=line(row,'')
   line(detail,when.toLocaleString('en-US',{month:'short',day:'numeric',year:'numeric',hour:'2-digit',minute:'2-digit',hour12:!prefs.hours}),'small')
   line(detail,event.text)
   button(row,'×',()=>{prefs.events.splice(prefs.events.indexOf(event),1);save();agenda()}).title='Remove event'
 }
}
function statistics(){
 const root=el('statsBody')
 root.replaceChildren()
 const week=Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);return localDay(d)})
 const minutes=week.map(day=>prefs.history.filter(v=>localDay(new Date(v.end))===day).reduce((n,v)=>n+v.minutes,0))
 line(root,minutes[6]+' min today','strong')
 const graph=line(root,'');graph.className='graph'
 week.forEach((day,i)=>{
   const col=line(graph,'');col.title=day+' · '+minutes[i]+' min'
   line(col,'').style.height=(2+38*minutes[i]/Math.max(1,...minutes))+'px'
   line(col,new Date(day+'T12:00').toLocaleDateString('en',{weekday:'narrow'}),'small')
 })
 line(root,minutes.reduce((a,b)=>a+b,0)+' min this week · '+prefs.history.length+' sessions total','small')
 button(root,'Open timer',()=>panel('focus','Focus timer'))
}
function listZones(){
 el('zones').replaceChildren()
 for(const zone of prefs.zones)button(el('zones'),zone+' ×',()=>{
   prefs.zones=prefs.zones.filter(v=>v!==zone);save();listZones();worldClocks()
 })
}
function worldClocks(){
 if(!prefs.clocks)return
 const root=el('clocksBody');root.replaceChildren()
 for(const zone of prefs.zones){
   const row=line(root,'');row.className='row'
   line(row,zone.split('/').pop().replaceAll('_',' '))
   line(row,new Date().toLocaleTimeString('en-US',{timeZone:zone,hourCycle:prefs.hours?'h23':'h12',hour:'2-digit',minute:'2-digit'}),'bdi')
 }
 if(!prefs.zones.length)line(root,'Add a time zone in Customize.')
}
async function getJSON(url){
 const response=await fetch(url,{signal:AbortSignal.timeout(12000),credentials:'omit'})
 if(!response.ok)throw Error()
 return response.json()
}
async function findCity(e){
 e.preventDefault()
 const root=el('cities');root.textContent='Searching…'
 try{
   const {results}=await getJSON('https://geocoding-api.open-meteo.com/v1/search?count=5&name='+encodeURIComponent(el('city').value.trim()))
   root.textContent=results?.length?'':'No cities found.'
   for(const {name,admin1,country,latitude,longitude,timezone} of results||[]){
     button(root,[name,admin1,country].filter(Boolean).join(', '),()=>{
       prefs.location={name,latitude,longitude,timezone};prefs.lighting='Automatic';prefs.weather=true;root.replaceChildren()
       save();syncSettings();widgets();appearance();wallpaper()
     })
   }
 }catch{root.textContent='City search unavailable. Try again later.'}
}
async function forecast(){
 const version=++weatherVersion,root=el('weatherBody'),place=prefs.location
 if(!place){root.textContent='Choose a city in Customize → Weather & world clocks.';return}
 root.textContent='Loading '+place.name+'…'
 const url='https://api.open-meteo.com/v1/forecast?latitude='+place.latitude+'&longitude='+place.longitude+'&current=temperature_2m,weather_code,wind_speed_10m,wind_gusts_10m,precipitation,cloud_cover&wind_speed_unit=kmh&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=3&temperature_unit='+(prefs.units==='°C'?'celsius':'fahrenheit')
 try{
   const cache=JSON.parse(localStorage.forecast||'null')
   const data=cache?.url===url&&Date.now()-cache.time<1800000?cache.data:await getJSON(url)
   if(version!==weatherVersion)return
   if(cache?.url!==url||Date.now()-cache.time>=1800000)localStorage.forecast=JSON.stringify({url,time:Date.now(),data})
   const {current,daily}=data,c=current.weather_code
   liveWeather={...current,city:place.name,received:cache?.data===data?cache.time:Date.now()}
   updateWeatherInfo()
   if(followingWeather())motion()
   root.replaceChildren()
   line(root,place.name+' · '+Math.round(current.temperature_2m)+prefs.units,'strong')
   line(root,c===0?'Clear':c<=3?'Cloudy':c<50?'Fog':c<70?'Rain':c<80?'Snow':c<85?'Showers':c<95?'Snow showers':'Thunderstorms','small')
   daily.time.forEach((day,i)=>{
     const row=line(root,'');row.className='row'
     line(row,i?new Date(day+'T12:00').toLocaleDateString('en',{weekday:'long'}):'Today')
     line(row,Math.round(daily.temperature_2m_min[i])+'° / '+Math.round(daily.temperature_2m_max[i])+'°')
   })
   const credit=line(root,'Open-Meteo','a');credit.href='https://open-meteo.com/';credit.target='_blank'
 }catch{if(version===weatherVersion){root.textContent='Forecast unavailable.';button(root,'Retry',forecast);liveWeather=null;if(followingWeather())motion()}}
}


