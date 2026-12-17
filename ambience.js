// One audio graph per tab. Only a user gesture can start the graph.
const tracks=['Rain','Waves','Wind','Thunder'],manual=new Set()
let audio=null,nextStrike=0,bolt=null,lastMix=-1
function showMute(){
 const button=el('mute')
 button.title=prefs.muted?'Unmute sounds':'Mute sounds'
 button.setAttribute('aria-label',button.title)
 button.setAttribute('aria-pressed',String(prefs.muted))
 const waves=prefs.muted?'M16 9l6 6m0-6-6 6':'M16 8a6 6 0 0 1 0 8M19 5a10 10 0 0 1 0 14'
 button.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M3 9h4l6-5v16l-6-5H3Z"/><path d="'+waves+'"/></svg>'
}
function setupAmbience(){
 el('mute').onclick=()=>{
   prefs.muted=!prefs.muted;el('muted').checked=prefs.muted
   save();changeAmbience('muted')
 }
 tracks.forEach((name,i)=>{
   const row=line(el('sounds'),'');row.className='row'
   const b=button(row,name,()=>{
     unlockAudio()
     if(i===3){playThunder(0,900,0);return}
     if(prefs.soundSync)return
     if(manual.has(i))manual.delete(i);else manual.add(i)
     mixLabels();mixWeather(elapsed,weatherState())
   })
   b.id='track'+i
   const level=line(row,'','input')
   level.id='vol'+i;level.type='range';level.setAttribute('aria-label',name+' volume')
   level.oninput=()=>{prefs.volumes[i]=+level.value;save();mixWeather(elapsed,weatherState())}
 })
 el('silence').onclick=()=>{
   prefs.soundSync=prefs.thunder=false
   clearManual();save();syncSettings();resetStorm(!prefs.paused&&!document.hidden)
 }
 const resume=e=>{
   if(e.isTrusted&&!prefs.muted&&(prefs.soundSync||prefs.thunder)&&!document.hidden&&audio?.ac.state!=='running')unlockAudio()
 }
 document.addEventListener('pointerdown',resume)
 document.addEventListener('keydown',resume)
}
function mixLabels(){
 showMute()
 tracks.forEach((name,i)=>{
   const b=el('track'+i)
   b.disabled=i<3&&prefs.soundSync||i===3&&prefs.muted
   b.textContent=i===3?'Test thunder':prefs.soundSync?name:(manual.has(i)?'Stop ':'Play ')+name
 })
 el('mixStatus').textContent=prefs.muted?'All sounds are muted. Unmute here or on the homepage to hear your mix.':prefs.soundSync?
   'The weather controls the mix. Use the sliders to set maximum levels. Sound starts on interaction and fades out in hidden tabs.':
   'Play individual layers in this tab, or turn on weather sync for an automatic mix.'
}
function changeAmbience(id){
 if(id==='soundSync')manual.clear()
 if(!prefs.muted&&(prefs.soundSync||prefs.thunder||manual.size))unlockAudio()
 mixLabels();resetStorm(!prefs.paused&&!document.hidden)
}
function unlockAudio(){
 if(!audio){
   const ac=new AudioContext(),master=ac.createDynamicsCompressor()
   master.threshold.value=-16;master.ratio.value=5;master.connect(ac.destination)
   const noise=ac.createBuffer(2,ac.sampleRate*9,ac.sampleRate)
   for(let i=0;i<2;i++){
     const data=noise.getChannelData(i)
     for(let j=0;j<data.length;j++)data[j]=Math.random()*2-1
   }
   const channels=tracks.map((_,i)=>{
     const bus=ac.createGain();bus.gain.value=0;bus.connect(master)
     const filters=[]
     if(i<3)for(const [freq,amount,q] of [
       [[5200,.34,.48],[1550,.17,.7]],
       [[330,.87,.4],[2100,.23,.58]],
       [[165,1.45,.6],[490,.22,1.45]]
     ][i]){
       const src=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain()
       src.buffer=noise;src.loop=true;filter.type='bandpass';filter.frequency.value=freq;filter.Q.value=q
       gain.gain.value=amount;src.connect(filter).connect(gain).connect(bus);src.start(0,Math.random()*8)
       filters.push({filter,freq})
     }
     return {bus,filters}
   })
   audio={ac,noise,channels,events:new Set(),master}
 }
 audio.ac.resume()
 mixWeather(elapsed,weatherState())
}
function mixWeather(t,state){
 if(!audio)return
 const {ac,channels}=audio,wind=windAt(state,t)
 const pulse=.5+.5*Math.cos(t*.92*(.76+state.sea*.86)+1.7)
 const volume=[state.rain**.68,(.15+.85*state.sea)*(.41+.59*pulse),clamp01(wind.speed/65)**.8,1]
 for(const [i,{bus,filters}] of channels.entries()){
   const amount=i===3?1:prefs.soundSync?volume[i]:manual.has(i)?.7:0
   const gain=document.hidden||prefs.muted?0:prefs.volumes[i]/100*amount
   if(prefs.muted)bus.gain.setValueAtTime(0,ac.currentTime)
   else bus.gain.setTargetAtTime(gain,ac.currentTime,gain===0?.045:.18)
   const mod=i===1?.62+.76*pulse:i===2?.7+.68*volume[2]:.87+.2*state.rain
   filters.forEach(({filter,freq})=>filter.frequency.setTargetAtTime(freq*mod,ac.currentTime,.2))
 }
}
function cancelThunder(){
 if(!audio)return
 for(const source of audio.events){source.stop();source.disconnect()}
 audio.events.clear()
}
function clearManual(){
 manual.clear();cancelThunder()
 if(audio){audio.ac.close();audio=null}
}
function playThunder(delay,distance,pan){
 if(!audio||document.hidden||prefs.muted)return
 const {ac,noise,events,channels}=audio
 const start=ac.currentTime+delay,far=distance/3000
 // A short crack followed by diffuse, progressively lower echoes.
 for(const [lag,hz,duration,level] of [[0,1300, .42,.44],[.05,230,1.65,1.75],[.15,93,4.1,3.2],[.64,138,3.5,1.55],[1.52,73,4.6,2.35]]){
   const at=start+lag*(1+far*.32),src=ac.createBufferSource()
   const f=ac.createBiquadFilter(),env=ac.createGain(),stereo=ac.createStereoPanner()
   src.buffer=noise;src.loop=true;src.playbackRate.value=.8+Math.random()*.28
   f.type='lowpass';f.frequency.value=hz/(1+far*1.15)
   stereo.pan.value=pan/(1+lag)
   env.gain.setValueAtTime(0,at)
   env.gain.linearRampToValueAtTime(level/(1+far),at+.024+lag*.23)
   env.gain.exponentialRampToValueAtTime(.0001,at+duration)
   src.connect(f).connect(env).connect(stereo).connect(channels[3].bus)
   src.start(at,Math.random()*7);src.stop(at+duration+.1)
   events.add(src);src.onended=()=>{src.disconnect();events.delete(src)}
 }
}
function resetStorm(active){
 cancelThunder();bolt=null
 const state=weatherState()
 nextStrike=active&&state.storm?performance.now()+2600+Math.random()*3500:Infinity
 mixWeather(elapsed,state)
 if(audio&&!prefs.soundSync&&!prefs.thunder&&!manual.size)clearManual()
}
function strike(now){
 const distance=650+Math.random()*2150,x=.12+Math.random()*.76
 const limbs=[]
 function fork(a,b,c,d,depth){
   const points=[[a,b]]
   function split(x1,y1,x2,y2,k){
     if(!k){points.push([x2,y2]);return}
     const mid=(x1+x2)/2+(Math.random()-.5)*(y2-y1)*.49
     const h=(y1+y2)/2
     split(x1,y1,mid,h,k-1);split(mid,h,x2,y2,k-1)
   }
   split(a,b,c,d,depth?6:4);limbs.push(points)
   if(depth)for(let j=0;j<6;j++){
     const [u,v]=points[7+Math.floor(Math.random()*42)]
     fork(u,v,u+(Math.random()-.5)*.19,Math.min(.57,v+Math.random()*.19),0)
   }
 }
 fork(x+(Math.random()-.5)*.17,.035,x,.576,1)
 bolt={now,distance,x,limbs}
 if(prefs.thunder)playThunder(distance/343,distance,(x-.5)*1.5)
 nextStrike=now+13000+Math.random()*21500
}
function stormFrame(ctx,t,state,active){
 if(t<lastMix||t-lastMix>.11){mixWeather(t,state);lastMix=t}
 if(!active||!state.storm||(!prefs.lightning&&!prefs.thunder))return
 const now=performance.now()
 if(now>=nextStrike)strike(now)
 if(!bolt||!prefs.lightning)return
 const age=(now-bolt.now)/1000
 if(age>1.35)return
 const {width:w,height:h}=ctx.canvas
 const glow=Math.exp(-age*3.9),strength=1-bolt.distance/5400
 ctx.save()
 const sky=ctx.createRadialGradient(bolt.x*w,.25*h,0,bolt.x*w,.25*h,h*.83)
 sky.addColorStop(0,'#dceaff');sky.addColorStop(1,'#a2b3ff00')
 ctx.fillStyle=sky;ctx.globalAlpha=.68*glow*strength;ctx.fillRect(0,0,w,h)
 ctx.shadowBlur=10;ctx.shadowColor='#adc7ff';ctx.strokeStyle='#eff6ff'
 bolt.limbs.forEach((limb,i)=>{
   ctx.beginPath();ctx.globalAlpha=Math.exp(-age*(i?9:5))*strength
   ctx.lineWidth=i?.85:2.2
   limb.forEach(([x,y])=>ctx.lineTo(x*w,y*h));ctx.stroke()
 })
 ctx.shadowBlur=0;ctx.fillStyle='#dfeaff';ctx.globalAlpha=glow*.48
 const rand=seeded(114)
 for(let i=0;i<105;i++){
   const z=rand()
   ctx.fillRect((bolt.x+(rand()-.5)*(.02+z*.14))*w,(.58+.41*z)*h,rand()*w*.023,1+z)
 }
 ctx.restore()
}

