let arranging=false,fields=[]

function daytime(){
 const now=new Date().toTimeString().slice(0,5)
 return prefs.sunrise<prefs.sunset?now>=prefs.sunrise&&now<prefs.sunset:now>=prefs.sunrise||now<prefs.sunset
}
function appearance(){
 const light=prefs.theme==='Follow lighting'&&(lighting()==='Day'||lighting()==='Automatic'&&skyPosition().sun.altitude>=0)||prefs.theme==='Light'||prefs.theme==='Automatic'&&daytime()
 document.body.classList.toggle('light',light)
 const style=document.body.style
 for(const id of ['ink','tint','accent'])style.setProperty('--'+id,prefs[id])
 style.setProperty('--glass',prefs.opacity+'%')
 style.setProperty('--blur',prefs.blur+'px')
 style.setProperty('--size',prefs.size/100)
 style.setProperty('--family',prefs.font==='Custom'?'"'+prefs.customFont.replace(/[^\p{L}\p{N} -]/gu,'')+'"':prefs.font)
 el('shade').style.backgroundColor='rgba(0,0,0,'+prefs.dim/100+')'
 el('world').style.filter=prefs.soft?'blur('+prefs.soft+'px)':'none'
 el('world').style.transform=prefs.soft?'scale(1.08)':'none'
 el('customFont').parentElement.hidden=prefs.font!=='Custom'
 if(!prefs.parallax)el('art').style.removeProperty('--mx')
}
function syncSettings(){
 el('profile').value=profile
 for(const f of fields)f[f.type==='checkbox'?'checked':'value']=prefs[f.id]
 $('#notes textarea').value=prefs.note
 el('place').textContent=prefs.location?.name||'Not selected'
 prefs.volumes.forEach((v,i)=>el('vol'+i).value=v)
 mixLabels()
 listZones()
 updateWeatherInfo()
}
function setupStudio(){
 el('skyPlace').onclick=()=>{document.querySelector('[aria-controls=pane4]').click();el('city').focus()}
 setupWeather()
 setupSections()
 for(const [id,name] of Object.entries(visibility)){
   const label=document.createElement('label')
   label.textContent=name
   const field=document.createElement('input')
   field.id=id;field.type='checkbox';label.append(field);el('visibility').append(label)
 }
 el('profile').onchange=e=>{
   clearManual();profile=localStorage.profile=e.target.value
   prefs=read(profile);el('cities').replaceChildren();syncSettings();layout();wallpaper(true)
 }
 fields=[...document.querySelectorAll('#settings input,#settings select')].filter(f=>Object.hasOwn(defaults,f.id))
 for(const f of fields){
   const update=()=>{
     if(!f.checkValidity()||!f.value&&['number','time'].includes(f.type)){syncSettings();return}
     prefs[f.id]=f.type==='checkbox'?f.checked:['range','number'].includes(f.type)?+f.value:f.value
     if(f.id==='duration')prefs.timer=null
     save()
     if(['muted','soundSync','lightning','thunder'].includes(f.id)){changeAmbience(f.id);return}
     if(f.id==='conditions'){widgets();motion()}
       else if(['speed','paused','effect','intensity'].includes(f.id))motion()
     
     else if(f.type==='range'||f.type==='color'||f.id==='customFont')appearance()
     else {layout();wallpaper()}
   }
   f[['range','color','text'].includes(f.type)?'oninput':'onchange']=update
 }
 el('arrange').onclick=()=>arrange(true)
 el('done').onclick=()=>arrange(false)
 el('restore').onclick=()=>{prefs.positions={};save();positions()}
 setupAmbience()
 el('export').onclick=()=>{
   const data={version:2,profiles:names.map(read)}
   const link=document.createElement('a')
   link.href=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}))
   link.download='Velnivra-'+localDay()+'.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),3000)
 }
 el('import').onchange=async e=>{
   const file=e.target.files[0];e.target.value=''
   if(!file)return
   try{
     const data=JSON.parse(await file.text())
     if(data.version!==2||data.profiles.length!==3)throw Error()
     const records=data.profiles.map(validate)
     if(!confirm('Replace all three profiles with this backup, including notes and history?'))return
     const old=names.map(n=>localStorage[key(n)])
     try{names.forEach((n,i)=>localStorage[key(n)]=JSON.stringify(records[i]))}
     catch(err){
       names.forEach(n=>localStorage.removeItem(key(n)))
       names.forEach((n,i)=>{if(old[i])localStorage[key(n)]=old[i]})
       throw err
     }
     location.reload()
   }catch{alert('Import failed. Check the backup format and available storage.')}
 }
}
function validate(p){
 for(const flag of ['muted','soundSync','lightning','thunder'])if(!Object.hasOwn(p,flag))p[flag]=false
 if(p.volumes?.length===3)p.volumes.push(24)
 if(!Object.hasOwn(p,'conditions'))p.conditions='Sea breeze'
 if(p.effect==='Rain'){p.conditions='Rain';p.effect='Scene default'}
 if(!Object.hasOwn(p,'lighting'))p.lighting='Original'
 function check(ok){if(!ok)throw Error()}
 for(const [k,v] of Object.entries(defaults)){
   check(Object.hasOwn(p,k)&&typeof p[k]===typeof v)
   if(Array.isArray(v))check(Array.isArray(p[k]))
 }
 for(const f of fields){
   if(f.tagName==='SELECT')check([...f.options].some(o=>o.value===p[f.id]))
   if(f.type==='number'||f.type==='range')check(p[f.id]>=Number(f.min||0)&&p[f.id]<=Number(f.max||100))
   if(f.type==='color')check(/^#[a-f0-9]{6}$/i.test(p[f.id]))
 }
 p.wall=4
 for(const link of p.links)check(Array.isArray(link)&&link.length>=2&&link.every(v=>typeof v==='string')&&/^https?:$/.test(new URL(link[1]).protocol))
 for(const zone of p.zones){check(typeof zone==='string');new Intl.DateTimeFormat('en',{timeZone:zone})}
 for(const item of p.todos)check(typeof item.text==='string'&&typeof item.done==='string')
 for(const item of p.events)check(typeof item.text==='string'&&Number.isFinite(Date.parse(item.date)))
 for(const item of p.history)check(Number.isFinite(new Date(item.end).getTime())&&Number.isFinite(item.minutes))
 check(p.volumes.length===4&&p.volumes.every(v=>Number.isFinite(v)&&v>=0&&v<=100))
 if(p.location)check(Number.isFinite(p.location.latitude)&&Number.isFinite(p.location.longitude)&&typeof p.location.name==='string')
 for(const point of Object.values(p.positions))check(Array.isArray(point)&&point.length===2&&point.every(n=>Number.isFinite(n)&&n>=0&&n<=1))
 if(p.timer)check(Number.isFinite(p.timer.minutes)&&(Number.isFinite(p.timer.end)||Number.isFinite(p.timer.left)))
 return p
}
function positions(){
 for(const node of document.querySelectorAll('main>*,.widget')){
   const pos=prefs.positions[node.id]
   const pinned=!!pos&&innerWidth>=950&&innerHeight>=600
   node.classList.toggle('pinned',pinned)
   if(pinned){
     node.style.left=Math.max(0,(innerWidth-node.offsetWidth)*pos[0])+'px'
     node.style.top=Math.max(0,(innerHeight-node.offsetHeight)*pos[1])+'px'
   }
 }
}
function arrange(on){
 arranging=on;dialog.close();el('done').hidden=!on
 if(on){prefs.minimal=false;save();syncSettings();layout()}
 document.body.classList.toggle('arranging',on)
}
document.addEventListener('pointerdown',e=>{
 if(!arranging)return
 const node=e.target.closest('main>*,.widget')
 if(!node||innerWidth<950||innerHeight<600)return
 e.preventDefault()
 const rect=node.getBoundingClientRect(),dx=e.clientX-rect.left,dy=e.clientY-rect.top
 const ratio=(n,d)=>Math.max(0,Math.min(1,n/Math.max(d,1)))
 if(node.parentElement.matches('main')){
   const siblings=[...document.querySelectorAll('main>:not([hidden])')]
   const rects=siblings.map(n=>n.getBoundingClientRect())
   siblings.forEach((n,i)=>{
     const r=rects[i]
     prefs.positions[n.id]=[ratio(r.left,innerWidth-r.width),ratio(r.top,innerHeight-r.height)]
   })
 }
 node.setPointerCapture(e.pointerId)
 node.onpointermove=ev=>{
   prefs.positions[node.id]=[ratio(ev.clientX-dx,innerWidth-rect.width),ratio(ev.clientY-dy,innerHeight-rect.height)]
   positions()
 }
 node.onlostpointercapture=()=>{node.onpointermove=null;save()}
})


function setupSections(){
 const root=el('settings')
 const menu=document.createElement('div'),content=document.createElement('div')
 menu.id='settingsMenu';content.id='settingsContent'
 menu.setAttribute('role','navigation');menu.setAttribute('aria-label','Customize sections')
 const symbols=[
 'M3 4h18v16H3z M3 16l6-6 6 6 3-3 3 3 M15 8h.1',
 'M12 3a9 9 0 1 0 0 18c4 0-2-6 3-6h2c7 0 5-12-5-12Z M7 11h.2 M10 7h.2 M15 8h.2',
 'M3 4h18v16H3Z M10 4v16 M10 11h11',
 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z M15 15l6 6',
 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M3 12h18 M12 3q-8 9 0 18 8-9 0-18',
 'M4 10v4 M8 5v14 M12 2v20 M16 7v10 M20 10v4',
 'M4 15v5h16v-5 M12 3v12 M7 10l5 5 5-5'
 ]
 const sections=[...root.querySelectorAll('details')]
 const items=sections.map((part,i)=>{
   const title=part.querySelector('summary').textContent
   const item=button(menu,'',()=>activate(i))
   item.innerHTML='<svg width="19" height="19" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="'+symbols[i]+'"/></svg>'
   item.append(title)
   const head=document.createElement('h3');head.textContent=title
   part.firstElementChild.replaceWith(head)
   const pane=document.createElement('div');pane.className='pane';pane.id='pane'+i
   pane.append(...part.childNodes);content.append(pane);part.remove()
   item.setAttribute('aria-controls',pane.id)
   return item
 })
 function activate(index){
   items.forEach((item,i)=>{
     item.setAttribute('aria-current',i===index?'page':'false')
     content.children[i].hidden=i!==index
   })
   content.scrollTop=0
 }
 root.append(menu,content)
 const profile=root.querySelector('.profile')
 profile.firstChild.textContent='Profile'
 el('profile').setAttribute('aria-label','Profile')
 menu.prepend(profile)
 const pane=content.firstElementChild
 const controls=document.createElement('div')
 controls.className='wallControls'
 controls.append(...pane.querySelectorAll('label:not(.upload)'))
 pane.append(controls)
 activate(0)
}








