/* Paint leaflets and bark once. The compositor moves each crown independently. */
let islandCache
function islandArt(){
 if(islandCache)return islandCache
 const rand=seeded(3791),range=(a,b)=>a+rand()*(b-a)
 const image=(x,y,w,h,paint,cls='')=>{
   const canvas=document.createElement('canvas')
   canvas.width=w*2;canvas.height=h*2
   const c=canvas.getContext('2d')
   c.scale(2,2);c.translate(-x,-y);paint(c)
   return '<image class="'+cls+'" x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" href="'+canvas.toDataURL()+'"/>'
 }
 function stroke(c,x,y,m,n,u,v,color,size){
   c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(m,n,u,v)
   c.strokeStyle=color;c.lineWidth=size;c.stroke()
 }
 // Each frond follows a curved midrib. Leaflets on opposite sides have different foreshortening.
 function frond(c,span,rise,drop,width,light){
   const side=Math.sign(span),hue=range(84,118),arch=range(.34,.62)
   const green=(l,h=hue)=>'hsl('+h+' 52% '+l+'%)'
   const center=t=>[span*(2*arch*t*(1-t)+t*t),drop*t-4*rise*t*(1-t)]
   const length=Math.hypot(span,drop,rise)
   const total=Math.ceil(length*.49)
   for(const face of [-1,1]){
     for(let i=0;i<total;i++){
       const t=(i+rand()*.76)/total
       if(t<.105||rand()<.047)continue
       const [x,y]=center(t),[x1,y1]=center(t+.01)
       const angle=Math.atan2(y1-y,Math.abs(x1-x))
       const size=width*Math.sin(Math.PI*t)**.64*range(.76,1.13)
       const sweep=angle+face*(1.18-.55*t)*range(.75,1.14)
       const a=Math.cos(sweep)*size,b=Math.sin(sweep)*size
       const u=x+side*(a*.84+size*.18),v=y+b*.59+size*(face>0?.86:.46)
       const q=x+side*(a*.71+size*.09),r=y+b*.54+size*.04
       const shade=light+face*-4+range(-6,6)+5*t
       const w=(.88+rand()*.66)*Math.min(2,length/112)
       c.beginPath();c.moveTo(x,y)
       c.quadraticCurveTo(q+w*side,r-w,u,v)
       c.quadraticCurveTo(q-w*side,r+w,x+side*.65,y+.6)
       c.fillStyle=green(shade,hue+face*5);c.fill()
       if(rand()<.55)stroke(c,x,y,q,r,u,v,green(shade+12,hue-10),.43)
     }
   }
   for(let j=0;j<20;j++){
     const [x,y]=center(j/20),[a,b]=center((j+.5)/20),[u,v]=center((j+1)/20)
     stroke(c,x,y,a,b,u,v,green(light+12,67),2.9*(1-j/20)+.25)
   }
 }
 // Root, crown, relative scale and curvature. Avoid repeating a symmetrical fan.
 const grove=[
   [352,607,404,476,.47,8],[308,601,296,441,.57,-14],
   [222,607,340,390,.73,17],[82,604,34,385,.74,-5],
   [152,611,118,412,.65,-14],[163,607,250,286,1.08,21],
   [117,602,64,220,1.19,-22],[22,612,-46,321,.94,14]
 ]
 function trunk(c,bx,by,x,y,s,bend){
   const pos=t=>[bx+(x-bx)*t+bend*4*t*(1-t),by+(y-by)*t]
   const radius=t=>s*(5.25+6*(1-t)**6+1.2*t**13)
   const count=Math.round((by-y)/(s*5.5))
   for(let j=0;j<count;j++){
     const t=j/count,[a,b]=pos(t),[d,e]=pos((j+1)/count)
     const w=radius(t)+range(-.22,.3),w2=radius((j+1)/count)
     const g=c.createLinearGradient(a-w,b,a+w,b)
     const lum=range(-3,3)-13*t**9
     for(const [p,l] of [[0,18],[.25,27],[.52,41],[.87,62],[1,51]])
       g.addColorStop(p,'hsl('+(31+12*t)+' 19% '+(l+lum)+'%)')
     c.fillStyle=g;c.beginPath();c.moveTo(a-w,b+1);c.lineTo(d-w2,e-.5);c.lineTo(d+w2,e-.5);c.lineTo(a+w,b+1);c.fill()
     stroke(c,a-w,b,a,b+range(1,3.6),a+w,b-.6,'#261e16a0',range(.46,1.24))
     stroke(c,a,b+.2,a+w*.7,b,a+w,b-.95,'#fff8ce8a',.6)
     for(let k=0;k<16;k++){
       c.fillStyle=rand()<.5?'#2b181634':'#fffde328'
       c.fillRect(a+range(-w,w),range(e,b),.63,range(.4,2.8))
     }
   }
 }
 function bunch(c){
   const abundance=range(.52,1),maturity=rand()
   for(const side of [-1,1]){
     const n=Math.round((side===1?8:6)*abundance)
     for(let i=0;i<n;i++){
       const x=side*(6+(i%3)*5.7+range(-1.7,1.7)),y=7+Math.floor(i/3)*5.7+range(-2,3)
       stroke(c,0,-2,side*11,-5,x,y,'#957b29',1.35)
       const r=range(3.6,4.9),g=c.createRadialGradient(x+1.5,y-2,0,x,y,r*1.3)
       g.addColorStop(0,maturity>.22?'#bbc955':'#dbab53');g.addColorStop(.53,maturity>.22?'#758821':'#9c6d26');g.addColorStop(1,'#343d12')
       c.beginPath();c.ellipse(x,y,r,r*1.27,-side*.36,0,7);c.fillStyle=g;c.fill()
       c.fillStyle='#394119';c.fillRect(x+side,y+r,1.1,.9)
     }
   }
 }
 function crown(c,layer){
   // Younger upright leaves, mature spreading leaves and drooping outer leaves.
   const sets=[
     [[-43,16,-99,17,33],[14,6,-114,12,39],[64,37,-62,22,36],[-84,38,-46,24,32]],
     [[-45,18,110,20,17],[50,15,106,21,16],[99,19,76,29,19],[-103,18,80,24,19]],
     [[-139,45,29,28,26],[-117,45,-3,26,32],[-69,23,63,29,21]],
     [[147,39,31,27,32],[102,54,-11,28,35],[86,28,71,27,25]],
     [[-39,44,-30,24,30],[39,39,-24,25,35],[-111,23,39,26,22],[109,22,46,26,26]]
   ]
   c.rotate(range(-.21,.21))
   for(const [span,rise,drop,width,light] of sets[layer]){
     frond(c,span*range(.82,1.12),rise*range(.63,1.29),drop+range(-17,16),width,light+range(-6,3))
     if(layer===0&&rand()<.7)frond(c,span*.72,rise*.9,drop*.88,24,light-9)
   }
 }
 function foliage(c,front){
   for(let j=0;j<105;j++){
     const x=range(-68,426),base=610+range(-5,8)-x*.02
     const rad=range(14,44)*(1-Math.max(0,x)/690)
     const height=(front?range(2,26):range(30,93))*(1-x/510)
     const y=base-height
     const hue=range(83,150)
     c.fillStyle='hsl('+hue+' 54% 14%)'
     c.beginPath();c.ellipse(x,y+height*.5,rad,height*.5+rad*.46,0,0,7);c.fill()
     for(let i=0;i<210;i++){
       const a=rand()*6.28,r=Math.sqrt(rand()),dx=Math.cos(a)*r,dy=Math.sin(a)*r
       const brightness=16+dx*9-dy*15+range(-5,8)
       c.fillStyle='hsl('+(hue+dy*18)+' 55% '+brightness+'%)'
       c.beginPath();c.ellipse(x+dx*rad,y+dy*rad*.67,range(1.5,5),range(.6,2.4),range(-1.3,1.3),0,7);c.fill()
     }
   }
 }
 const background=image(-100,465,700,180,c=>foliage(c,false))
 const crowns=grove.map(([bx,by,x,y,s,bend])=>{
   const left=Math.min(bx,x)-50
   const stem=image(left,y-5,Math.abs(bx-x)+100,by-y+12,c=>trunk(c,bx,by,x,y,s,bend))
   const leaves=Array.from({length:5},(_,i)=>image(-204,-160,408,340,c=>crown(c,i),'fronds')).join('')
   const fruit=image(-36,-12,72,58,c=>{c.rotate(range(-.22,.22));bunch(c)},'fruit')
   return `<g class="palm" data-base="${by}">${stem}<g transform="translate(${x} ${y}) scale(${s})">${leaves}${fruit}</g></g>`
 }).join('')
 const undergrowth=image(-100,472,680,190,c=>{
   foliage(c,true)
   for(let i=0;i<2000;i++){
     const x=range(-10,430),y=range(608,624)
     c.fillStyle='rgba(85,53,29,'+rand()*.16+')'
     c.fillRect(x,y,range(.4,4),.6)
   }
 })
 const foreground=image(-60,-280,460,580,c=>{
   frond(c,312,95,-58,88,14);frond(c,242,86,-146,79,17)
   frond(c,356,72,112,82,11);frond(c,247,25,180,56,13)
 })
 islandCache={trees:background+crowns+undergrowth,foreground}
 return islandCache
}
// Noise fields give the cloud banks soft broken edges and stretch the water along the horizon.
const surfaceCache=new Map()
function lagoonSurface(water){
 if(surfaceCache.has(water))return surfaceCache.get(water)
 const canvas=document.createElement('canvas'),w=canvas.width=1600,h=canvas.height=water?425:580
 const c=canvas.getContext('2d'),pixels=c.createImageData(w,h),data=pixels.data
 const random=seeded(819)
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const i=(y*w+x)*4,u=x/w,v=y/h
   if(water){
     const z=Math.log1p(y/45)*57,phase=x/(17+v*67)
     const a=noise(phase,z),b=noise(phase*2.2,z*2.6),d=noise(phase*5,z*4)
     const chop=a+.45*b+.25*d,crest=Math.max(0,chop-.66)
     const glint=Math.exp(-((u-.78)**2)/(.001+.026*v*v))
     const reef=noise(x/217,y/61)+.45*noise(x/83,y/34)
     const reflection=glint*Math.max(0,chop+.15)
     const shade=chop*.21+crest*.8+reef*.105+reflection*.87+(random()-.5)*.09
     data[i]=shade<0?1:reflection>.2?255:178
     data[i+1]=shade<0?49:255
     data[i+2]=shade<0?82:reflection>.2?215:251
     data[i+3]=Math.abs(shade)*189
   }else{
     const edge=Math.abs(u-.5)*2
     const field=noise(x/210,y/100+41)+.5*noise(x/85,y/42)+.25*noise(x/35,y/22)+.13*noise(x/17,y/9)+.06*noise(x/6,y/4)
     const cloud=field+.74*edge+1.3*v-1.42
     const density=Math.min(1,Math.max(0,cloud*1.7))*Math.min(1,(1-v)*7)
     const light=Math.min(1,.67+.27*field+.25*noise(x/160,y/67))
     data[i]=195+60*light;data[i+1]=210+44*light;data[i+2]=232+12*light
     data[i+3]=density*(80+124*light)
   }
 }
 c.putImageData(pixels,0,0)
 const src=canvas.toDataURL()
 surfaceCache.set(water,src)
 return src
}


