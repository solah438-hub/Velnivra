// Astronomy Engine uses the UTC instant and east-positive geographic longitude.
// The panorama maps azimuth around the horizon and apparent altitude above it.
const skyFallback={name:'Malé',latitude:4.1755,longitude:73.5093,timezone:'Indian/Maldives'}
const radian=Math.PI/180
let cachedSky,skyKey='',renderKey='',skyLight,moonBitmap,moonKey='',mapPixels
function skyPosition(ms=Date.now()){
 const place=prefs.location||skyFallback
 const key=[place.latitude,place.longitude,Math.floor(ms/5000)].join('/')
 if(skyKey===key)return cachedSky
 const A=Astronomy,date=new Date(ms),observer=new A.Observer(place.latitude,place.longitude,0)
 function horizon(body){
   const eq=A.Equator(body,date,observer,true,true)
   return A.Horizon(date,observer,eq.ra,eq.dec,'normal')
 }
 const sun=horizon('Sun'),moon=horizon('Moon')
 const axis=A.RotationAxis('Moon',date)
 const pole=A.EquatorFromVector(A.RotateVector(A.Rotation_EQJ_EQD(date),axis.north))
 const north=A.Horizon(date,observer,pole.ra,pole.dec)
 // Position angles in the tangent plane of the apparent lunar disk.
 function bearing(target){
   const delta=(target.azimuth-moon.azimuth)*radian,m=moon.altitude*radian,b=target.altitude*radian
   return Math.atan2(Math.cos(b)*Math.sin(delta),Math.cos(m)*Math.sin(b)-Math.sin(m)*Math.cos(b)*Math.cos(delta))
 }
 const phase=A.Illumination('Moon',date).phase_angle*radian
 cachedSky={sun,moon,phase,lit:(1+Math.cos(phase))/2,solarAngle:bearing(sun),poleAngle:bearing(north),lib:A.Libration(date)}
 skyKey=key
 return cachedSky
}
function smoothSky(a,b,v){
 const t=clamp01((v-a)/(b-a));return t*t*(3-2*t)
}
function skyPalette(alt){
 const frames=[
  [-15,'03091e 0c2146 244163 071932 0a3548 104257 08273b 031326'],
  [-8,'0d1642 353968 b47278 252940 214358 265067 15384d 081934'],
  [-4,'1a2c61 865678 ff935f 864449 40536b 315973 173b51 0a2039'],
  [0,'2e5085 e98974 ffcc77 c87955 976660 557378 2c515f 112c48'],
  [5,'376ca4 f3b591 ffe0ac 9c8580 539398 70b7ac 23788b 103b58'],
  [14,'156396 77c5db fde9c4 208ca4 22b7b5 5ad6c7 0b8ca4 063c62'],
  [38,'055590 41b4da c6ecf3 097da7 10bfc2 5fdfcb 0589a8 023e69']
 ]
 let i=1
 while(i<frames.length-1&&alt>frames[i][0])i++
 const f=smoothSky(frames[i-1][0],frames[i][0],alt)
 const end=frames[i][1].split(' ')
 return frames[i-1][1].split(' ').map((hex,j)=>{
   const channels=[0,2,4].map(k=>Math.round((1-f)*parseInt(hex.slice(k,k+2),16)+f*parseInt(end[j].slice(k,k+2),16)))
   return 'rgb('+channels.join(',')+')'
 })
}
function loadLunarMaps(){
 if(mapPixels!==undefined)return
 mapPixels=null
 Promise.all(lunarMaps.map(async url=>{
   const img=new Image();img.src=url;await img.decode()
   const c=document.createElement('canvas'),ctx=c.getContext('2d')
   c.width=img.naturalWidth;c.height=img.naturalHeight;ctx.drawImage(img,0,0)
   return {width:c.width,height:c.height,data:ctx.getImageData(0,0,c.width,c.height).data}
 })).then(data=>{mapPixels=data;refreshSky(true)})
}
function lunarDisk(s){
 loadLunarMaps()
 if(!mapPixels)return null
 const key=[s.phase,s.poleAngle,s.solarAngle,s.lib.elat*radian,s.lib.elon*radian].map(x=>x.toFixed(3)).join(':')
 if(moonKey===key)return moonBitmap
 const [color,relief]=mapPixels,N=384
 const canvas=document.createElement('canvas');canvas.width=canvas.height=N
 const ctx=canvas.getContext('2d'),image=ctx.createImageData(N,N)
 const sx=Math.sin(s.phase)*Math.sin(s.solarAngle),sy=Math.sin(s.phase)*Math.cos(s.solarAngle),sz=Math.cos(s.phase)
 const pa=s.poleAngle,cs=Math.cos(pa),sn=Math.sin(pa),b=s.lib.elat*radian
 const cb=Math.cos(b),sb=Math.sin(b)
 const normal=new Float32Array(N*N)
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
   const X=(x+.5)*2/N-1,Y=1-(y+.5)*2/N,r2=X*X+Y*Y
   if(r2>1)continue
   const Z=Math.sqrt(1-r2),a=X*cs-Y*sn,v=X*sn+Y*cs
   const u=.5+Math.atan2(a,Z*cb-v*sb)/(2*Math.PI)+s.lib.elon/360
   const w=.5-Math.asin(Math.min(1,v*cb+Z*sb))/Math.PI
   const offset=m=>4*(Math.min(m.height-1,Math.floor(w*m.height))*m.width+Math.floor(u*m.width))
   const idx=y*N+x,k=offset(color)
   normal[idx]=relief.data[offset(relief)]/255
   const albedo=(color.data[k]*.34+color.data[k+1]*.5+color.data[k+2]*.16)/255
   image.data[4*idx]=Math.min(255,albedo*266+24)
   image.data[4*idx+3]=Math.round(255*clamp01((1-r2)*N*.35))
 }
 for(let i=0;i<N*N;i++){
   const k=i*4,d=image.data
   if(!d[k+3])continue
   const x=(i%N+.5)*2/N-1,y=1-(Math.floor(i/N)+.5)*2/N,z=Math.sqrt(Math.max(0,1-x*x-y*y))
   const slope=((normal[i-1]-normal[i+1])*sx+(normal[i+N]-normal[i-N])*sy)||0
   const dot=x*sx+y*sy+z*sz
   const mu=Math.max(0,dot+Math.min(.14,Math.max(-.14,slope*.85))*z)
   const light=Math.min(1.15,2*mu/(mu+z+.06))*smoothSky(-.05,.04,dot)
   const val=d[k]*(.085+light*.99)
   d[k]=val*.96;d[k+1]=val+3;d[k+2]=val*1.03+10
   d[k+3]*=.22+.78*smoothSky(-.025,.035,dot)
 }
 ctx.putImageData(image,0,0)
 moonKey=key;moonBitmap=canvas
 return canvas
}
function refreshSky(force=false){
 const canvas=el('heavens')
 if(!canvas)return
 const s=skyPosition(),live=lightMode==='Automatic'
 const key=skyKey+lightMode
 if(!force&&key===renderKey)return
 renderKey=key
 const place=prefs.location||skyFallback
 const sunAlt=live?s.sun.altitude:lightMode==='Night'?-18:lightMode==='Original'?23:42
 const moonAlt=live?s.moon.altitude:lightMode==='Night'?39:-20
 const day=smoothSky(-10,11,sunAlt),warm=1-smoothSky(0,14,Math.abs(sunAlt-1))
 const colors=skyPalette(sunAlt)
 el('sky').setAttribute('gradientUnits','userSpaceOnUse')
 el('sky').setAttribute('y2','577')
 document.querySelectorAll('#sky stop,#sea stop').forEach((stop,i)=>stop.setAttribute('stop-color',colors[i]))
 const moonlight=s.lit*smoothSky(-1,7,moonAlt)
 el('starField').style.opacity=(1-smoothSky(-13,-3,sunAlt))*(1-.48*moonlight)
 el('skyClouds').style.opacity=.15+.64*day
 el('skyClouds').style.filter='sepia('+(warm*.78)+') brightness('+(.65+.37*day)+')'
 el('waterTexture').style.opacity=.24+day*.67+.09*moonlight
 const ambient=.38+day*.62+moonlight*(1-day)*.12
 const sceneFilter='brightness('+ambient+') saturate('+(.67+.33*day)+') sepia('+(warm*.34)+')'
 el('islandLight').style.filter=sceneFilter
 document.querySelector('.closeFronds').style.filter=sceneFilter
 el('dhoni').style.filter='brightness('+(.58+day*.42+moonlight*.12)+') sepia('+(warm*.35)+')'
 const clouds=weatherState().cloud
 el('overcast').style.filter='brightness('+(.28+day*.65-.13*clouds)+')'
 el('seaShade').style.filter='brightness('+(.36+.64*day)+')'
 const ctx=canvas.getContext('2d')
 ctx.setTransform(1.5,0,0,1.5,0,0);ctx.clearRect(0,0,1600,578)
 const rect=el('art').querySelector('svg').getBoundingClientRect()
 const aspect=1.6*rect.height/rect.width
 const stretch=Math.min(1,1.45/aspect)
 const lights=[]
 function body(obj,alt,isMoon){
   if(alt< -10)return
   const az=(obj.azimuth+(place.latitude<0?180:0))%360
   const center=live?az/360*1600:1250
   const y=live?577-505*alt/90:302
   const visible=smoothSky(-.6,1.5,alt)
   const strength=isMoon?moonlight*(1-.76*day):smoothSky(-10,0,alt)
   const radius=(isMoon?43*s.lib.diam_deg/.52:46)*stretch
   const glow=isMoon?'183,213,255':'255,'+Math.round(232-warm*87)+','+Math.round(164-warm*97)
   for(const x of [center,center-1600,center+1600]){
     if(x< -600||x>2200)continue
     ctx.save();ctx.translate(x,y);ctx.scale(aspect,1)
     const spread=(isMoon?220:380+warm*170)*stretch
     const halo=ctx.createRadialGradient(0,0,0,0,0,spread)
     for(const [p,a] of [[0,.88],[.15,.44],[.43,.17],[1,0]])halo.addColorStop(p,'rgba('+glow+','+(a*strength)+')')
     ctx.fillStyle=halo;ctx.fillRect(-spread,-spread,spread*2,spread*2)
     if(isMoon&&visible>0){
       const disk=lunarDisk(s)
       ctx.globalAlpha=visible*(1-.64*day)*smoothSky(0,.02,s.lit)
       ctx.globalCompositeOperation='screen'
       ctx.imageSmoothingQuality='high'
       if(disk)ctx.drawImage(disk,-radius,-radius,2*radius,2*radius)
     }else if(!isMoon&&visible>0){
       ctx.globalAlpha=visible
       const g=ctx.createLinearGradient(0,-radius,0,radius)
       g.addColorStop(0,'#fffef2');g.addColorStop(1,'rgb(255,'+Math.round(249-68*warm)+','+Math.round(214-114*warm)+')')
       ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,radius,0,Math.PI*2);ctx.fill()
     }
     ctx.restore()
   }
   lights.push({x:center,power:strength*(isMoon?.82:1),color:isMoon?'192,223,255':'255,'+Math.round(246-warm*58)+','+Math.round(199-warm*107),alt})
 }
 body(s.sun,sunAlt,false);body(s.moon,moonAlt,true)
 skyLight={lights,day}
 el('skyPlace').textContent=place.name+(prefs.location?'':' · default')+' ↗'
 const describe=(name,obj)=>name+' '+obj.altitude.toFixed(1)+'° alt · '+Math.round(obj.azimuth)%360+'° az'
 el('skyState').textContent=live?describe('Sun',s.sun)+'  /  '+describe('Moon',s.moon)+' · '+Math.round(s.lit*100)+'% lit':'Preview lighting · Choose Automatic to follow the city sky'
 reflectSky(elapsed,weatherState())
}
function reflectSky(t,state){
 if(!skyLight)return
 const c=el('sparkle').getContext('2d')
 c.clearRect(0,0,1600,425)
 const cover=1-smoothSky(.34,.94,state.cloud)
 if(!cover)return
 const rnd=seeded(783)
 for(const {x:origin,power,color,alt} of skyLight.lights){
   for(const x of [origin,origin-1600,origin+1600]){
   if(x< -450||x>2050)continue
   if(power<.005)continue
   const reach=clamp01((alt+8)/30),width=100+state.sea*175
   c.save()
   c.globalCompositeOperation='lighter'
   const band=c.createLinearGradient(x-width,0,x+width,0)
   for(const [p,a] of [[0,0],[.28,.09],[.5,.24],[.72,.09],[1,0]])band.addColorStop(p,'rgba('+color+','+a+')')
   c.globalAlpha=power*cover;c.fillStyle=band;c.fillRect(x-width,0,width*2,425)
   c.fillStyle='rgb('+color+')'
   for(let i=0;i<510;i++){
     const z=rnd()**1.4,across=(rnd()+rnd()+rnd()-1.5)*.85
     const phase=rnd()*6.28+t*(1.1+state.sea*1.3+z*.8)
     const strength=(.5+.5*Math.sin(phase))**2
     const offset=across*(45+z*width*1.6)+Math.sin(phase*.7)*(2+z*8)
     const len=(3+22*z)*(.3+rnd())*(.3+strength)
     c.globalAlpha=clamp01(power*cover*strength*(1-Math.abs(across))*(1-z*(1-reach)*.9))
     c.fillRect(x+offset-len/2,z*425+Math.sin(phase)*z*5,len,.7+z*2)
   }
   c.restore()
 }
 }
}

