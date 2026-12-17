// Presets are illustrative. Live values come from the same request as the forecast card.
// Columns: sustained wind and gust in km/h, precipitation intensity, cloud fraction.
const presets={
 'Calm':[2,5,0,.09],'Sea breeze':[14,21,0,.23],'Windy':[36,51,0,.47],
 'Overcast':[19,28,0,.89],'Mist':[5,9,0,.72],
 'Light rain':[12,23,.16,.76],'Rain':[24,37,.42,.86],
 'Heavy rain':[32,56,.7,.93],'Storm rain':[58,88,.9,.98],
 'Cyclone':[123,162,1,1]
}
const followLabel='Follow weather widget'
let liveWeather=null
const followingWeather=()=>prefs.conditions===followLabel
const needsForecast=()=>prefs.weather||followingWeather()
const clamp01=n=>Math.max(0,Math.min(1,n))
function setupWeather(){
 for(const field of [el('conditions'),el('quickWeather')]){
   for(const name of [followLabel,...Object.keys(presets)])field.add(new Option(name))
 }
 el('quickWeather').onchange=e=>{
   el('conditions').value=e.target.value
   el('conditions').dispatchEvent(new Event('change'))
 }
 el('weatherDetail').onclick=()=>{
   document.querySelector('[aria-controls="pane4"]').click()
   if(!prefs.location)el('city').focus()
 }
 document.addEventListener('visibilitychange',()=>{
   if(!document.hidden&&needsForecast()&&prefs.location&&(!liveWeather||Date.now()-liveWeather.received>=1800000))forecast()
 })
}
function weatherState(){
 const live=followingWeather()&&liveWeather
 let name=followingWeather()?'Sea breeze':prefs.conditions
 let [speed,gust,rain,cloud]=presets[name]||presets['Sea breeze']
 let snow=false
 if(live){
   const code=live.weather_code
   speed=live.wind_speed_10m;gust=Math.max(speed,live.wind_gusts_10m)
   snow=code>=71&&code<=77||code===85||code===86
   const wet=code>=51&&code<=67||code>=80&&code<=82||code>=95
   rain=wet?Math.max(code>=95?.75:[65,67,82].includes(code)?.67:[63,81].includes(code)?.38:.12,clamp01(Math.sqrt(live.precipitation/6))):0
   cloud=Math.max(live.cloud_cover/100,wet?.66+rain*.31:0)
   name=snow?'Snow':code>=95?'Storm rain':rain>.6?'Heavy rain':rain>.25?'Rain':rain?'Light rain':code===45||code===48?'Mist':speed>=32?'Windy':cloud>.8?'Overcast':speed<6?'Calm':'Sea breeze'
 }
 const sea=clamp01(.04+speed/75+(gust-speed)/230)
 return {name,speed,gust,rain,cloud,sea,snow,mist:name==='Mist',storm:name==='Storm rain'||name==='Cyclone'}
}
function updateWeatherInfo(){
 const state=weatherState()
 el('quickWeather').value=prefs.conditions
 const live=followingWeather()
 el('weatherLabel').textContent=state.name
 el('weatherDetail').textContent=live&&!liveWeather?(prefs.location?'Check forecast':'Choose a city →'):(live?liveWeather.city+' · ':'')+Math.round(state.speed)+' km/h wind · '+Math.round(state.gust)+' km/h gusts'
 el('weatherHint').textContent=live?(liveWeather?'Using the current forecast for '+liveWeather.city+'. Waves are estimated from wind.':prefs.location?'No current weather data yet. Using Sea breeze until the forecast loads.':'Search for a city below to connect its forecast. Until then the lagoon uses Sea breeze.'):'Manual simulation. The forecast widget keeps showing actual city conditions.'
 const report=el('weatherReport');report.replaceChildren()
 for(const text of [state.name,'Wind '+Math.round(state.speed)+' km/h','Gusts '+Math.round(state.gust)+' km/h',state.sea>.8?'High waves':state.sea>.4?'Choppy water':'Gentle waves'])line(report,text,'span')
}
function windAt(s,t){
 const pulse=.5+.26*Math.sin(t*.81)+.15*Math.sin(t*1.37+.92)+.09*Math.sin(2.41*t-1.1)
 const speed=s.speed+(s.gust-s.speed)*pulse
 return {speed,strength:Math.min(3.65,.1+speed/19),lean:clamp01((speed-9)/105)}
}
function weatherLayers(){
 return `<defs>
 <linearGradient id="cloudCover" x2="0" y2="1"><stop stop-color="#1a3047"/><stop offset=".6" stop-color="#647988"/><stop offset="1" stop-color="#c4d1d1"/></linearGradient>
 <linearGradient id="squallSea" x2="0" y2="1"><stop stop-color="#58747b"/><stop offset=".42" stop-color="#196574"/><stop offset="1" stop-color="#032f47"/></linearGradient></defs>
 <g id="overcast"><path fill="url(#cloudCover)" d="M0 0H1600V578H0z"/>
 <image class="drift" x="-125" y="-20" width="1850" height="598" preserveAspectRatio="none" opacity=".91" href="assets/lagoon-clouds.jpg"/></g>
 <path id="seaShade" fill="url(#squallSea)" d="M0 577H1600V1000H0z"/>
 <foreignObject x="0" y="577" width="1600" height="425"><canvas xmlns="http://www.w3.org/1999/xhtml" id="swells" style="position:static;width:1600px;height:425px"></canvas></foreignObject>`
}
function makeOcean(state){
 const {sea,rain,cloud,mist,storm}=state
 const dark=lightMode==='Night'||lightMode==='Automatic'&&skyPosition().sun.altitude< -5
 const overcast=clamp01((cloud-.28)*1.45)
 el('overcast').style.opacity=overcast
 el('overcast').style.filter=dark?'brightness(.29)':'brightness('+(1-.38*rain)+')'
 el('seaShade').style.opacity=overcast*.72
 el('seaShade').style.filter=dark?'brightness(.45)':'none'
 el('art').style.filter='saturate('+(1-.52*overcast)+') brightness('+(1-.19*overcast)+')'
 refreshSky(true)
 const boat=document.querySelector('.sailboat')
 const sailing=boat.getAnimations()[0],hull=el('heave'),spray=el('bowFoam')
 const scale=hull.parentElement.parentElement.transform.baseVal[0].matrix
 const roll=hull.querySelector('.bob')
 const sail=document.querySelector('.canvasSail')
 // Shorten the exposed sail in high wind, keeping the lower attachment fixed.
 const reef=clamp01((state.speed-40)/65)*.82
 sail.setAttribute('transform',`translate(95 335) scale(${1-reef}) translate(-95 -335)`)
 for(const wake of hull.querySelectorAll('.wake'))wake.style.filter='opacity('+(.46+.54*sea)+')'
 for(const ripple of hull.querySelectorAll('.ripple')){
   const base=ripple.dataset.shift??=parseFloat(ripple.style.getPropertyValue('--shift'))
   ripple.style.setProperty('--shift',base*(.5+2.25*sea)+'px')
 }
 const surface=waterSurface(sea,dark)
 const create=(tag,parent,attrs)=>{
   const node=document.createElementNS('http://www.w3.org/2000/svg',tag)
   for(const [key,value] of Object.entries(attrs))node.setAttribute(key,value)
   parent.append(node);return node
 }
 const rng=seeded(84)
 spray.replaceChildren()
 const bow=create('path',spray,{fill:'#f6ffff',opacity:.76})
 const drops=Array.from({length:56},()=>({
   n:create('ellipse',spray,{fill:dark?'#ccefff':'#f7ffff',rx:.45+rng()*1.4,ry:.55+rng()*1.4}),
   d:rng(),vx:rng()*52-26,vy:6+rng()*33
 }))
 // Keep water contact in hull-local coordinates. Clip the near side at the
 // passing crest, leaving the far side and the moving reflection independent.
 const waterline=el('hullCut')||create('clipPath',hull,{id:'hullCut',clipPathUnits:'userSpaceOnUse'})
 waterline.replaceChildren()
 const clip=create('path',waterline,{})
 roll.setAttribute('clip-path','url(#hullCut)')
 const contact=create('path',spray,{fill:dark?'#acdeff':'#e8ffff'})
 const washLine=create('path',spray,{fill:'none',stroke:dark?'#abd9fc':'#eeffff','stroke-width':1.35})
 const amplitude=1.5+sea*12+sea*sea*18
 let previous=null,position=0,pitch=0,velocity=0,angular=0,burst=0
 return (ctx,t,wind)=>{
   const time=t*(.59+sea*.8)
   surface(time)
   const progress=sailing?.effect.getComputedTiming().progress??.22
   const x=1820-2150*progress
   const sample=offset=>surface.sample(x+offset*scale.a,time)*amplitude/scale.d
   const fore=sample(-111),aft=sample(111),mid=sample(0)
   const theta=Math.atan2(aft-fore,222)
   const target=(fore+2*mid+aft+sample(-55)+sample(55))/6
   const dt=previous===null?0:Math.min(.12,Math.max(0,t-previous))
   if(previous===null){position=target;pitch=theta}
   previous=t
   // Substeps keep damped heave and pitch stable at high animation speed.
   for(let left=dt;left>0;left-=.012){
     const h=Math.min(left,.012)
     velocity+=((target-position)*63-velocity*10.5)*h
     angular+=((theta-pitch)*43-angular*8.2)*h
     position+=velocity*h;pitch+=angular*h
   }
   const angle=pitch*180/Math.PI
   hull.setAttribute('transform',`translate(0 ${position})`)
   roll.setAttribute('transform',`rotate(${angle})`)
   const reflection=hull.firstElementChild
   reflection.setAttribute('transform',`rotate(${-angle}) scale(1 ${1-.37*sea})`)
   reflection.style.opacity=1-.64*sea
   const water=u=>sample(u)-position-u*Math.tan(pitch)
   const touch=water(-141),approach=water(-156)
   const hit=clamp01((-touch*.064+(touch-approach)*.05+velocity*.008)*sea)
   burst=Math.max(hit,burst*Math.exp(-dt*3.7))
   const impact=.065+sea*.15+burst*.81
   spray.setAttribute('transform',`rotate(${angle})`)
   const edge=[],underside=[]
   for(let u=-166;u<=170;u+=4){
     const ripple=noise(u*.063,time*2.5)*sea
     const level=Math.max(-16,Math.min(3,water(u)*.55))+ripple*2
     const froth=clamp01((3-level)*.15+.32*ripple)
     edge.push(u+' '+level.toFixed(2))
     underside.push(u+' '+(level+froth*(1+sea*6)).toFixed(2))
   }
   const line='M'+edge.join('L')
   clip.setAttribute('d',line+'L230 10V-400H-230V10Z')
   contact.setAttribute('d',line+'L'+underside.reverse().join('L')+'Z')
   contact.setAttribute('opacity',.21+sea*.48)
   washLine.setAttribute('d',line);washLine.setAttribute('opacity',.28+impact*.62)
   const start=Math.max(-15,Math.min(0,touch*.55))
   bow.setAttribute('d',`M-156 ${start}q-8 ${-impact*24} -26 ${-impact*17}Q-162 ${start+impact*11} -109 2Q-141 2 -156 ${start}`)
   for(const drop of drops){
     const age=(time*1.25+drop.d)%1
     drop.n.setAttribute('cx',-150+age*(drop.vx-14-wind.lean*39))
     drop.n.setAttribute('cy',start-4*age*(1-age)*impact*drop.vy+age*6)
     drop.n.setAttribute('opacity',Math.min(.91,impact*1.6)*(1-age))
   }
   const {width:w,height:h}=ctx.canvas
   if(mist||rain){
     const fog=ctx.createLinearGradient(0,0,0,h)
     const color=dark?'118,153,190':'207,223,230'
     const fogAmount=mist?.62:rain*.24
     for(const [p,k] of [[0,.1],[.57,1],[1,.11]])fog.addColorStop(p,'rgba('+color+','+fogAmount*k+')')
     ctx.fillStyle=fog;ctx.fillRect(0,0,w,h)
   }
   if(!rain)return
   const rand=seeded(345),count=Math.min(1800,Math.round((w*h/1000+350)*rain))
   const slant=Math.min(1.65,wind.speed/78)
   ctx.save()
   for(let layer=0;layer<3;layer++){
     const length=(4+layer*4)*(1+rain*.34)
     ctx.beginPath()
     for(let j=0;j<count/3;j++){
       const speed=(330+layer*170+rand()*190)*(1+rain*.4)
       const xx=(rand()*w-t*speed*(state.speed/78)*.8%w+w)%w
       const yy=(rand()*(h+40)+t*speed)%(h+40)-40
       const len=length*(.48+rand()*.86);ctx.moveTo(xx,yy);ctx.lineTo(xx-len*slant,yy+len)
     }
     ctx.lineWidth=.65+layer*.24;ctx.strokeStyle='rgba(218,242,255,'+(.13+layer*.065)+')';ctx.stroke()
   }
   for(let j=0;j<count*.12;j++){
     const age=(t*2.7+rand())%1,xx=rand()*w,yy=(.68+rand()*.32)*h
     ctx.beginPath();ctx.ellipse(xx,yy,age*8+.1,age*1.8+.1,0,0,Math.PI*2)
     ctx.strokeStyle='rgba(232,254,255,'+(.51*(1-age))+')';ctx.stroke()
   }
   ctx.restore()
 }
}


// Precompute the depth projection and phase offsets. Sample moving slopes at
// several wavelengths to break the long swells into irregular ripples and foam.
function waterSurface(sea,dark){
 const canvas=el('swells'),w=canvas.width=720,h=canvas.height=184
 const c=canvas.getContext('2d'),frame=c.createImageData(w,h),d=frame.data
 const history=new Float32Array(w*h),lastY=new Int32Array(w)
 let lastTime=0
 const size=w*h,phases=new Int32Array(size*5),lut=new Float32Array(4096)
 const radians=4096/(2*Math.PI)
 for(let i=0;i<4096;i++)lut[i]=Math.sin(i/radians)
 for(let j=0;j<h;j++){
   const v=j/h,depth=577+425*v
   const z=753+Math.log((v+.13)/(.13+176/425))*205
   for(let i=0;i<w;i++){
     const x=i/w*1600,k=5*(i+j*w)
     const bend=noise(x*.009,z*.039)
     const fine=noise(x*.04,z*.21)
     phases[k]=(x*.018+z*.058+bend*.68)*radians
     phases[k+1]=(x*.029-z*.094+bend*.74)*radians
     phases[k+2]=(x*.056+z*.15+fine)*radians
     phases[k+3]=(x*.075-z*.37+fine*2+bend*3)*radians
     phases[k+4]=(x*.23+depth*1.2+fine*6)*radians
   }
 }
 const draw=time=>{
   const decay=Math.exp(-Math.max(0,time-lastTime)*1.65)
   lastTime=time
   lastY.fill(-1)
   const a=time*radians*1.92|0,b=time*radians*2.54|0,e=time*radians*3.8|0
   const f=time*radians*4.71|0,g=time*radians*6.1|0
   for(let i=0,k=0;i<size;i++,k+=5){
     const p=phases[k]+a,q=phases[k+1]+b,r=phases[k+2]+e
     const ripple=lut[(phases[k+3]+f)&4095],chop=lut[(phases[k+4]+g)&4095]
     const height=lut[p&4095]*.58+lut[q&4095]*.29+lut[r&4095]*.13
     const slope=lut[(p+1024)&4095]*.53-lut[(q+1024)&4095]*.36+lut[(r+1024)&4095]*.19+ripple*.36+chop*.16
     const foam=history[i]=Math.max(history[i]*decay,clamp01((-height+ripple*.17+chop*.13-1.04+sea*.49)*3.2))
     const col=i%w,row=i/w|0,depth=row/h
     const lift=height*(1.5+sea*12+sea*sea*18)*h/425*Math.min(1,depth*2.42,(1-depth)*8)
     const y=Math.max(0,Math.min(h-1,Math.round(row+lift)))
     const light=slope*.37+foam*(.63+.27*chop)
     // Render distant crests first. A nearer crest can occlude a trough.
     for(let yy=Math.min(y,lastY[col]+1);yy<=y;yy++){
       const idx=(yy*w+col)*4
       d[idx]=light>0?(dark?106:171)+foam*63:1
       d[idx+1]=light>0?(dark?162:224)+foam*29:33
       d[idx+2]=light>0?243:58
       d[idx+3]=Math.abs(light)*(42+sea*198)
     }
     lastY[col]=y
   }
   c.putImageData(frame,0,0)
 }
 draw.sample=(x,t)=>{
   const z=753,bend=noise(x*.009,z*.039),fine=noise(x*.04,z*.21)
   return Math.sin(x*.018+z*.058+bend*.68+t*1.92)*.58+
     Math.sin(x*.029-z*.094+bend*.74+t*2.54)*.29+
     Math.sin(x*.056+z*.15+fine+t*3.8)*.13
 }
 return draw
}

