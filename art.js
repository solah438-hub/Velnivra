// Each plane has its own depth, so the horizon stays steady as the foreground moves.
function illustrate(){
 const random=seeded(611),pick=(a,b)=>a+random()*(b-a)
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
 const path=(d,fill,attrs='')=>`<path d="${d}" fill="${fill}" ${attrs}/>`
 const oval=(x,y,rx,ry,color)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${color}"/>`
 const group=(transform,content,cls='')=>`<g transform="${transform}"><g class="${cls}">${content}</g></g>`
 const grad=(id,colors)=>`<linearGradient id="${id}" x2="0" y2="1">${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`
 const layer=(depth,content)=>`<g style="--depth:${depth}" class="plane">${content}</g>`
 const night=lightMode==='Night',day=lightMode==='Day'
 const colors=night?['#040923','#103463','#46829a']:day?['#046dbe','#65d3f2','#fff7ca']:['#07548e','#44b9de','#ffe9bb']
 let art='<defs>'+grad('sky',colors)+grad('sea',night?['#0b254b','#126079','#144168','#051630']:['#097da7','#10bfc2','#5fdfcb','#0589a8','#023e69'])+
 '<radialGradient id="halo"><stop stop-color="#ffefba" stop-opacity=".85"/><stop offset="1" stop-color="#ffd283" stop-opacity="0"/></radialGradient></defs>'
 if(night)art=art.replace('#ffefba','#dfedff').replace('#ffd283','#5d9dfa')
 art+=path('M-90 -30H1690V1040H-90Z','url(#sky)')
 const x=1250,y=302

 const stars=seeded(302)
 if(night)art+=repeat(520,()=>oval(stars()*1600,stars()*575,stars()*1.55+.25,1,'#e9faffbf'))
 art+=layer(3,night?'<g id="lunar"></g>':oval(x,y,340,340,'url(#halo)')+oval(x,y,67,67,'#fff8d8'))
 art+=layer(5,'<g class="drift" opacity="'+(night?.22:.82)+'"><image x="-100" y="0" width="1800" height="580" preserveAspectRatio="none" href="'+lagoonSurface(false)+'"/></g>')
 {
   art+=path('M-80 577H1680V1030H-80Z','url(#sea)')
   art+=path('M-80 577H1680V581H-80Z','#fff3d2aa')
   art+='<image x="0" y="577" width="1600" height="425" opacity="'+(night?.49:.95)+'" href="'+lagoonSurface(true)+'"/>'
   for(let k=0;k<3;k++){
     let waves=repeat(205,()=>{
       const yy=pick(579,1030),xx=pick(-120,1710),w=pick(8,120)*(yy-520)/400
       return path(`M${xx} ${yy}q${w*.5} ${-w*.045} ${w} 0l${-w*.4} ${pick(.8,4)}Z`,night?['#91f2ff30','#090c333d','#70c8fa32'][k]:['#dbfff947','#006e922d','#f4ffc668'][k])
     })
     art+=layer(4+k*3,group('','<g opacity=".4">'+waves+'</g>','waves w'+k))
   }
   art+=group('',repeat(120,()=>{let yy=pick(580,944);return oval(x+pick(-1,1)*(yy-496)*.55,yy,pick(1,24),pick(.6,2.4),night?'#c3eeffc4':'#fff9bcac')}),'glitter')
 }
 {
   art+=weatherLayers()
   if(night)art+='<g style="filter:brightness(.46) saturate(.8)">'
   const island=islandArt()
   art+='<defs>'+grad('beach',['#c59762','#ffeabb','#fff9db','#e0c395'])+'</defs>'
   art+=layer(8,oval(115,649,435,21,'#0769785a')+
     path('M-90 590Q145 582 388 599C451 608 467 619 560 626Q512 644 291 645T-90 681Z','url(#beach)')+
     path('M-70 611Q122 588 365 614Q215 618 180 631Q62 622 -70 648Z','#4d504460')+
     '<g id="surf"></g>')
   art+=layer(11,island.trees)
   if(night)art+='</g>'
   // The sail, deck and rigging use one local coordinate system, with the waterline at y=375.
   const stroke=(d,color,width)=>path(d,'none',`stroke="${color}" stroke-width="${width}" stroke-linecap="round"`)
   art+='<defs><linearGradient id="linen" x1="0" y1=".3" x2="1" y2=".05">'+
     '<stop stop-color="#adcbd7"/><stop offset=".35" stop-color="#e5f1ed"/><stop offset=".65" stop-color="#fffef0"/><stop offset=".88" stop-color="#c7dce1"/><stop offset="1" stop-color="#fffced"/></linearGradient>'+
     grad('planks',['#14789d','#15b7b9','#05687c'])+'</defs>'
   const sail=path('M95 335L272 80C246 156 281 214 278 337Q202 309 95 335Z','url(#linen)')+
     path('M272 80C244 148 276 223 278 337Q251 196 237 132Z','#99bcc548')+
     path('M219 157Q222 263 277 336Q212 277 219 157M251 109Q238 187 275 272Q242 165 264 93Z','#fffff4a9')+
     repeat(8,j=>{
       const x=137+j*16,y=335-(x-95)*255/177
       return stroke(`M${x} ${y} Q${x-10} ${285-j*9} ${x+4+j*1.4} ${326-4*Math.sin(j*.55)+j*.7}`,'#638ba43b',1)
     })+
     repeat(8,j=>path(`M278 336 Q${207+j*9} ${298-j*8} ${185+j*10} ${243-j*9} Q${208+j*9} ${305-j*8} 278 336`,j%2?'#fffef5d4':'#779aa942'))+
     stroke('M272 80C246 156 281 214 278 337Q202 309 95 335','#fffce7',2.1)
   const boat=group('translate(-242 -375)',
     stroke('M91 339Q212 361 391 343Q404 341 414 313','#104b86',3)+
     path('M385 349L386 319Q392 315 396 321L395 352Z','#165496')+
     stroke('M328 354Q343 196 397 90','#405c67',1.7)+
     stroke('M322 295L327 358M221 357L207 242','#193f68',5)+
     stroke('M324 298L329 351','#ffdda2',1.5)+
     stroke('M94 345L296 46','#113663',2.8)+
     stroke('M276 335L325 354M96 334L91 345M397 90L383 335','#53757d9c',1)+
     group('',sail,'canvasSail')+
     path('M93 343Q183 357 367 347L394 352Q243 378 93 343','#d3965c')+
     path('M224 356L229 335L237 335L246 352H298L309 338H322L319 357Z','#efcca1')+
     path('M227 352H326V361H227Z','#925338')+
     repeat(12,j=>path('M'+(230+j*8)+' 354h5v7h-5Z','#ffdfab'))+
     path('M80 337Q169 378 398 350L393 365Q253 389 105 371Q89 367 80 337','url(#planks)')+
     path('M92 361Q204 386 396 361L391 367Q240 389 105 371Z','#044e60')+
     path('M106 349C73 343 80 306 104 284L98 274Q70 312 81 345Q157 382 398 355L399 348Q207 374 106 349Z','#092e55')+
     stroke('M83 343Q164 381 396 354','#fff2c2',2.7)+
     stroke('M105 348Q226 373 393 349','#357cc8',3)+
     stroke('M88 353Q184 385 394 359','#64e4ce',1.5)+
     stroke('M98 275L104 283','#e7ba6c',3))
   const aspect=el('art').clientWidth/innerHeight
   const boatW=Math.min(.98,1.66/aspect),boatH=boatW*aspect/1.6
   // Keep the mirrored rigging and wake in the same moving frame as the hull.
   const vessel='<g id="dhoni">'+(night?'<g style="filter:brightness(.78) hue-rotate(12deg)">'+boat+'</g>':boat)+'</g>'
   const strips=Array.from({length:12},()=>[])
   for(let y=0;y<223;){
     const h=pick(1.6,4.1)+y*.008
     const band=Math.floor(pick(0,4))+4*Math.min(2,Math.floor(y/65))
     strips[band].push(`M-210 ${y}h420v${h}h-420Z`)
     y+=h+pick(.1,.9)+y*.009
   }
   art+='<defs><linearGradient id="fadeMirror" x2="0" y2="1"><stop stop-color="white" stop-opacity=".68"/><stop offset=".47" stop-color="white" stop-opacity=".4"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient>'+
     '<mask id="mirrorMask" maskUnits="userSpaceOnUse" x="-225" y="0" width="450" height="230"><rect x="-225" width="450" height="230" fill="url(#fadeMirror)"/></mask>'+
     strips.map((arr,i)=>`<clipPath id="ripple${i}"><path d="${arr.join('')}"/></clipPath>`).join('')+'</defs>'
   const mirror='<g mask="url(#mirrorMask)">'+repeat(12,i=>{
     const amp=(3+Math.floor(i/4)*6)*(i%2?1:-1)
     return `<g clip-path="url(#ripple${i})"><g class="ripple" style="--shift:${amp}px;animation-duration:${pick(1.2,2.8)}s;animation-delay:-${pick(0,4)}s"><use href="#dhoni" transform="scale(1 -.67)"/></g></g>`
   })+'</g>'
   const wake=repeat(3,k=>group('',repeat(46,()=>{
     const u=random(),xx=99+u*155,yy=pick(-1,1)*(4+u*12)
     return oval(xx,yy,pick(1,11),pick(.35,1.25),night?'#9ac1e787':'#e7fffaad')
   }),'wake wake'+k))
   art+=layer(15,group('translate(0 753)',group('',group(`scale(${boatW} ${boatH})`,
     '<g id="heave">'+mirror+wake+oval(-5,-1,152,6,'#03475f85')+group('',vessel,'bob')+
     path('M-167 -7Q-149 -1 -90 2Q-155 3 -167 -7',night?'#bee8faae':'#ebfffded')+'<g id="bowFoam"></g></g>'),'sailboat')))
   art+=layer(25,group('translate(-48 915)',island.foreground,'closeFronds'))
 }
 el('art').innerHTML='<svg viewBox="0 0 1600 1000" width="100%" height="100%" preserveAspectRatio="none">'+art+'</svg>'
 refreshMoon()
}
document.addEventListener('pointermove',e=>{
 if(!prefs.parallax||prefs.paused||current<4)return
 el('art').style.setProperty('--mx',(e.clientX/innerWidth-.5)*1.6+'px')
})
let fxFrame,elapsed=0
function atmosphere(active){
 cancelAnimationFrame(fxFrame)
 const canvas=el('fx'),ctx=canvas.getContext('2d')
 canvas.width=innerWidth;canvas.height=innerHeight
 const w=canvas.width,h=canvas.height
 const state=weatherState(),ocean=makeOcean(state)
 const mode=prefs.effect==='Scene default'?(state.snow?'Snow':state.cloud<.5?'Glints':'None'):prefs.effect
 const surf=el('surf')
 const breeze=surf?lagoonBreeze():null
 const particles=mode&&mode!=='None'
 if(!particles&&!surf)return
 let before=0
 function paint(now){
   if(active)fxFrame=requestAnimationFrame(paint)
   if(now&&now-before<40)return
   elapsed+=Math.min(64,now-before)*prefs.speed/10000;before=now
   const rand=seeded(25),t=elapsed
   ctx.clearRect(0,0,w,h)
   const wind=windAt(state,t)
   wash(surf,t,state.sea);breeze(t,wind);ocean(ctx,t,wind);stormFrame(ctx,t,state,active)
   if(!particles)return
   for(let j=0;j<prefs.intensity*(mode==='Mist'?.25:mode==='Petals'?1.1:4);j++){
     const speed=.45+rand(),x=rand()*w,y=rand()*h
     ctx.save();ctx.fillStyle='#fff';ctx.globalAlpha=.25+.25*Math.sin(t*2+j)
     if(mode==='Rain'){
       ctx.strokeStyle='#cff5ff';ctx.beginPath();ctx.moveTo((x-t*110%w+w)%w,(y+t*540*speed)%h)
       ctx.lineTo((x-t*110%w+w)%w-5,(y+t*540*speed)%h+21);ctx.stroke()
     }else if(mode==='Snow'||mode==='Petals'){
       ctx.translate((x+Math.sin(t+j)*22+t*13)%w,(y+speed*t*39)%h)
       ctx.rotate(j+t);ctx.beginPath()
       if(mode==='Petals'){ctx.fillStyle='#ffd7e2';ctx.globalAlpha=.88;ctx.ellipse(0,0,6,1+2*Math.abs(Math.cos(j+t)),0,0,7)}
       else ctx.arc(0,0,2*speed,0,7)
       ctx.fill()
     }else if(mode==='Mist'){
       ctx.translate((x+t*13)%(w+520)-260,h*.53+y*.4);ctx.scale(1,.27)
       const g=ctx.createRadialGradient(0,0,0,0,0,260);g.addColorStop(0,'#fffb');g.addColorStop(1,'#fff0')
       ctx.fillStyle=g;ctx.fillRect(-260,-260,520,520)
     }else{
       const yy=mode==='Glints'?h*.59+y*.4:y
       ctx.fillRect(x,yy,speed*2,2)
       if(j%6===0){ctx.fillRect(x-3,yy,8,1);ctx.fillRect(x,yy-3,1,8)}
     }
     ctx.restore()
   }
 }
 paint(0)
}







// Sample the two quadratic segments of the sand edge, from the headland to the foreground.
const shore=Array.from({length:165},(_,i)=>{
 const u=i/82,t=u<1?u:u-1
 const bez=(a,b,c)=>a*(1-t)**2+2*b*t*(1-t)+c*t*t
 const x=u<1?bez(560,512,291):bez(291,70,-90)
 const y=u<1?bez(626,644,645):bez(645,646,681)
 return {x:Math.round(x),y,reach:Math.min(1,u*1.65),texture:noise(x/11,24)}
})
function wash(surf,time,sea){
 const power=.54+sea*1.56
 time*=.76+sea*.86
 if(!surf.children.length){
   for(const fill of ['#95683b59','#56ccbf91','#f3ffffcd','#efffff9c','#d7fffda0','#edffff87']){
     const line=document.createElementNS('http://www.w3.org/2000/svg','path')
     line.setAttribute('fill',fill);surf.append(line)
   }
 }
 const layers=Array.from(surf.children,()=>[[],[]])
 for(const {x,y,reach,texture} of shore){
   // Incoming swell runs up quickly, then drains away in a thinner sheet.
   const phase=time*.92+x*.006+Math.sin(x*.024)*.36
   const swell=(1+Math.cos(phase))*.5
   const froth=noise(x/24,time*.58)
   const runup=(swell**.68*(14+3*Math.sin(.51*time+x*.02))+froth*1.8+texture)*reach*power
   const crest=y-runup
   const foam=(.45+swell*2.5+froth+texture*.7)*reach*power
   const breaker=y+10+8*Math.sin(phase-.7)+froth*2
   function ribbon(i,top,bottom){
     const pair=layers[i]
     pair[0].push(x+' '+top.toFixed(1))
     pair[1].push(x+' '+Math.max(top,bottom).toFixed(1))
   }
   ribbon(0,y-(15+texture*1.8+Math.sin(x*.025)*2)*reach*power,y+.5)
   ribbon(1,crest,y+2)
   ribbon(2,crest,crest+foam)
   ribbon(3,crest+foam+1,crest+foam+1+Math.max(0,texture+froth*.75)*4*power)
   ribbon(4,breaker,breaker+Math.max(0,.4+froth+Math.cos(phase))*1.65*power)
   const outer=y+31+12*Math.sin(phase+1.4)+texture
   ribbon(5,outer,outer+Math.max(0,texture+Math.sin(phase+.3))*.9*power)
 }
 layers.forEach(([a,b],i)=>surf.children[i].setAttribute('d','M'+a.join('L')+'L'+b.reverse().join('L')+'Z'))
}


// A shared wind field moves right to left. Slower, heavier parts respond to the broad gusts.
function lagoonBreeze(){
 const palms=Array.from(document.querySelectorAll('#art .palm'),node=>({
   node,base:+node.dataset.base,fronds:[...node.querySelectorAll('.fronds')],fruit:node.querySelector('.fruit')
 }))
 const nearby=document.querySelector('#art .closeFronds')
 const gust=t=>.56*Math.sin(t*.81)+.30*Math.sin(t*1.37+.92)+.14*Math.sin(t*2.41-1.1)
 // All sail curves use absolute coordinate pairs. Weight the fabric by distance
 // from the diagonal spar, keeping the seams and their highlights together.
 const cloth=Array.from(document.querySelectorAll('.canvasSail path'),node=>{
   const d=node.dataset.rest??=node.getAttribute('d')
   const segments=d.split(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g)
   const points=[]
   for(let i=1;i<segments.length;i+=3){
     const x=+segments[i],y=+segments[i+1]
     const span=Math.max(0,x-95+(y-335)*177/255)
     const height=Math.max(0,Math.min(1,(y-80)/257))
     points.push({prefix:segments[i-1],x,y,span,height})
   }
   return {node,points,tail:segments.at(-1)}
 })
 return (t,flow)=>{
   const wind=gust(t)*flow.strength
   const strength=flow.strength,lean=flow.lean
   for(const [i,p] of palms.entries()){
     const time=t-.18-i*.065
     const sway=lean*.088+strength*(.014*gust(time-.3)+.004*Math.sin(time*.62+i))
     p.node.setAttribute('transform',`matrix(1 0 ${sway} 1 ${-p.base*sway} 0)`)
     p.fronds.forEach((leaf,k)=>{
       const lift=gust(time-k*.073)*strength
       const flutter=Math.sin(3.1*time+i*1.7+k*2.5)
       const turn=(k%2?-1:1)*(.8+k*.44)*lift+.39*flutter*strength-lean*14
       leaf.setAttribute('transform',`rotate(${turn}) skewX(${-2.4*lift+.35*flutter})`)
     })
     p.fruit.setAttribute('transform','rotate('+(2*gust(time-.54)*strength+lean*6)+')')
   }
   nearby.setAttribute('transform','rotate('+(2.3*gust(t-.57)*strength-lean*9)+') skewX('+(2*wind)+')')
   for(const {node,points,tail} of cloth){
     let d=''
     for(const {prefix,x,y,span,height} of points){
       const pressure=Math.max(.06,.48*strength+.42*wind)
       const flex=Math.sin(Math.PI*height)
       const flutter=Math.sin(t*3.5-height*5)
       const dx=span*(pressure*(.135*flex+.022)+flutter*.005*strength)
       const dy=span*(.027*wind*height+.0055*flutter*strength)
       d+=prefix+(x-dx).toFixed(2)+' '+(y-dy).toFixed(2)
     }
     node.setAttribute('d',d+tail)
   }
 }
}





// Approximate geocentric elongation from the main periodic terms of lunar longitude.
function lunarPhase(utc=Date.now()){
 const d=utc/86400000-10957.5,rad=Math.PI/180
 const D=297.8501921+12.19074912*d,M=357.5291092+.98560028*d
 const L=134.9633964+13.06499295*d,F=93.272095+13.22935024*d
 const sin=x=>Math.sin(rad*x)
 const moon=D+6.289*sin(L)+1.274*sin(2*D-L)+.658*sin(2*D)+.214*sin(2*L)
   -.185*sin(M)-.114*sin(2*F)+.059*sin(2*D-2*L)+.057*sin(2*D-M-L)
   +.053*sin(2*D+L)+.046*sin(2*D-M)+.041*sin(L-M)-.035*sin(D)-.03*sin(L+M)
 const angle=((moon-1.915*sin(M)-.020*sin(2*M))%360+360)%360
 const cosine=Math.cos(angle*rad)
 return {angle,cosine,lit:(1-cosine)/2}
}
function refreshMoon(){
 const root=el('lunar')
 if(!root)return
 const {angle,cosine,lit}=lunarPhase()
 const r=67,rx=Math.abs(cosine)*r
 const shape='M0 -67A67 67 0 0 1 0 67A'+Math.max(.001,rx)+' 67 0 0 '+(cosine<0?1:0)+' 0 -67Z'
 const rand=seeded(513)
 let craters=''
 for(let i=0;i<52;i++){
   const a=rand()*Math.PI*2,d=Math.sqrt(rand())*61
   craters+='<circle cx="'+Math.cos(a)*d+'" cy="'+Math.sin(a)*d+'" r="'+(1+rand()**3*9)+'" fill="#6885a5" opacity="'+(.035+rand()*.105)+'"/>'
 }
 root.innerHTML=`<g transform="translate(1250 302)">
 <circle r="340" fill="url(#halo)" opacity="${lit*.92}"/>
 <circle r="67" fill="#10305b" opacity=".9"/>
 <clipPath id="moonLight"><path d="${shape}" transform="scale(${angle<=180?1:-1} 1)"/></clipPath>
 <g clip-path="url(#moonLight)"><circle r="67" fill="#edf6ff"/>${craters}</g></g>`
 document.querySelector('#art .glitter')?.style.setProperty('filter','opacity('+(.1+.9*lit)+')')
 root.dataset.illuminated=Math.round(lit*100)
}

