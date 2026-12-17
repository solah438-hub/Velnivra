const $=s=>document.querySelector(s), el=id=>document.getElementById(id)
const icons={
 'youtube.com':'<rect y="4" width="24" height="16" rx="5" fill="#ff002d"/><path d="M10 8v8l7-4Z"/>',
 'mail.google.com':'<rect x="3" y="6" width="18" height="14" fill="#eee"/><path fill="#4285f4" d="M1 6h5v14H1z"/><path fill="#34a853" d="M18 6h5v14h-5z"/><path fill="#ea4335" d="M1 4h4l7 5 7-5h4v5L12 16 1 9Z"/><path fill="#fbbc04" d="M18 5l2-1q3-1 3 2v3l-5 3Z"/>',
 'drive.google.com':'<path fill="#ffcf30" d="M8 2h8l8 14h-8Z"/><path fill="#4285f4" d="M0 16h24l-4 6H4Z"/><path fill="#00ac47" d="M8 2l4 7-8 13-4-6Z"/><path fill="#ea4335" d="M16 16h8l-4 6Z"/>',
 'github.com':'<path d="M12 .5a12 12 0 0 0-3.8 23.4c.6.1.8-.2.8-.6v-2.2c-3.4.7-4.1-1.5-4.1-1.5-.5-1.4-1.3-1.8-1.3-1.8-1.1-.8.1-.7.1-.7 1.2.1 1.8 1.3 1.8 1.3 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-6a4.7 4.7 0 0 1 1.3-3.2c-.1-.3-.6-1.6.1-3.2 0 0 1-.3 3.3 1.2a11 11 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.7 1.6.2 2.9.1 3.2a4.7 4.7 0 0 1 1.3 3.2c0 4.7-2.8 5.7-5.5 6 .5.4.8 1.2.8 2.3v3.2c0 .4.2.7.8.6A12 12 0 0 0 12 .5Z"/>',
 'open.spotify.com':'<circle cx="12" cy="12" r="12" fill="#1ed760"/><path d="M5 8Q13 6 20 10M6 12Q13 10 18 14M7 16Q12 14 17 17" stroke="#121212" stroke-width="2" fill="none" stroke-linecap="round"/>'
}
const defaults={wall:4,paused:matchMedia('(prefers-reduced-motion: reduce)').matches,dim:5,showClock:true,hours:true,tabs:false,showLinks:true,
 links:['YouTube','Gmail','Drive','GitHub','Spotify'].map((name,i)=>[name,'https://'+Object.keys(icons)[i]])}
const localIcons={"sliders-horizontal":"PCEtLSBAbGljZW5zZSBsdWNpZGUtc3RhdGljIHYwLjQ2OC4wIC0gSVNDIC0tPgo8c3ZnCiAgY2xhc3M9Imx1Y2lkZSBsdWNpZGUtc2xpZGVycy1ob3Jpem9udGFsIgogIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIKICB3aWR0aD0iMjQiCiAgaGVpZ2h0PSIyNCIKICB2aWV3Qm94PSIwIDAgMjQgMjQiCiAgZmlsbD0ibm9uZSIKICBzdHJva2U9ImN1cnJlbnRDb2xvciIKICBzdHJva2Utd2lkdGg9IjIiCiAgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIgogIHN0cm9rZS1saW5lam9pbj0icm91bmQiCj4KICA8bGluZSB4MT0iMjEiIHgyPSIxNCIgeTE9IjQiIHkyPSI0IiAvPgogIDxsaW5lIHgxPSIxMCIgeDI9IjMiIHkxPSI0IiB5Mj0iNCIgLz4KICA8bGluZSB4MT0iMjEiIHgyPSIxMiIgeTE9IjEyIiB5Mj0iMTIiIC8+CiAgPGxpbmUgeDE9IjgiIHgyPSIzIiB5MT0iMTIiIHkyPSIxMiIgLz4KICA8bGluZSB4MT0iMjEiIHgyPSIxNiIgeTE9IjIwIiB5Mj0iMjAiIC8+CiAgPGxpbmUgeDE9IjEyIiB4Mj0iMyIgeTE9IjIwIiB5Mj0iMjAiIC8+CiAgPGxpbmUgeDE9IjE0IiB4Mj0iMTQiIHkxPSIyIiB5Mj0iNiIgLz4KICA8bGluZSB4MT0iOCIgeDI9IjgiIHkxPSIxMCIgeTI9IjE0IiAvPgogIDxsaW5lIHgxPSIxNiIgeDI9IjE2IiB5MT0iMTgiIHkyPSIyMiIgLz4KPC9zdmc+Cg==","upload":"PCEtLSBAbGljZW5zZSBsdWNpZGUtc3RhdGljIHYwLjQ2OC4wIC0gSVNDIC0tPgo8c3ZnCiAgY2xhc3M9Imx1Y2lkZSBsdWNpZGUtdXBsb2FkIgogIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIKICB3aWR0aD0iMjQiCiAgaGVpZ2h0PSIyNCIKICB2aWV3Qm94PSIwIDAgMjQgMjQiCiAgZmlsbD0ibm9uZSIKICBzdHJva2U9ImN1cnJlbnRDb2xvciIKICBzdHJva2Utd2lkdGg9IjIiCiAgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIgogIHN0cm9rZS1saW5lam9pbj0icm91bmQiCj4KICA8cGF0aCBkPSJNMjEgMTV2NGEyIDIgMCAwIDEtMiAySDVhMiAyIDAgMCAxLTItMnYtNCIgLz4KICA8cG9seWxpbmUgcG9pbnRzPSIxNyA4IDEyIDMgNyA4IiAvPgogIDxsaW5lIHgxPSIxMiIgeDI9IjEyIiB5MT0iMyIgeTI9IjE1IiAvPgo8L3N2Zz4K","arrow-right":"PCEtLSBAbGljZW5zZSBsdWNpZGUtc3RhdGljIHYwLjQ2OC4wIC0gSVNDIC0tPgo8c3ZnCiAgY2xhc3M9Imx1Y2lkZSBsdWNpZGUtYXJyb3ctcmlnaHQiCiAgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIgogIHdpZHRoPSIyNCIKICBoZWlnaHQ9IjI0IgogIHZpZXdCb3g9IjAgMCAyNCAyNCIKICBmaWxsPSJub25lIgogIHN0cm9rZT0iY3VycmVudENvbG9yIgogIHN0cm9rZS13aWR0aD0iMiIKICBzdHJva2UtbGluZWNhcD0icm91bmQiCiAgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIKPgogIDxwYXRoIGQ9Ik01IDEyaDE0IiAvPgogIDxwYXRoIGQ9Im0xMiA1IDcgNy03IDciIC8+Cjwvc3ZnPgo=","chevron-right":"PCEtLSBAbGljZW5zZSBsdWNpZGUtc3RhdGljIHYwLjQ2OC4wIC0gSVNDIC0tPgo8c3ZnCiAgY2xhc3M9Imx1Y2lkZSBsdWNpZGUtY2hldnJvbi1yaWdodCIKICB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciCiAgd2lkdGg9IjI0IgogIGhlaWdodD0iMjQiCiAgdmlld0JveD0iMCAwIDI0IDI0IgogIGZpbGw9Im5vbmUiCiAgc3Ryb2tlPSJjdXJyZW50Q29sb3IiCiAgc3Ryb2tlLXdpZHRoPSIyIgogIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIKICBzdHJva2UtbGluZWpvaW49InJvdW5kIgo+CiAgPHBhdGggZD0ibTkgMTggNi02LTYtNiIgLz4KPC9zdmc+Cg==","play":"PCEtLSBAbGljZW5zZSBsdWNpZGUtc3RhdGljIHYwLjQ2OC4wIC0gSVNDIC0tPgo8c3ZnCiAgY2xhc3M9Imx1Y2lkZSBsdWNpZGUtcGxheSIKICB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciCiAgd2lkdGg9IjI0IgogIGhlaWdodD0iMjQiCiAgdmlld0JveD0iMCAwIDI0IDI0IgogIGZpbGw9Im5vbmUiCiAgc3Ryb2tlPSJjdXJyZW50Q29sb3IiCiAgc3Ryb2tlLXdpZHRoPSIyIgogIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIKICBzdHJva2UtbGluZWpvaW49InJvdW5kIgo+CiAgPHBvbHlnb24gcG9pbnRzPSI2IDMgMjAgMTIgNiAyMSA2IDMiIC8+Cjwvc3ZnPgo=","pause":"PCEtLSBAbGljZW5zZSBsdWNpZGUtc3RhdGljIHYwLjQ2OC4wIC0gSVNDIC0tPgo8c3ZnCiAgY2xhc3M9Imx1Y2lkZSBsdWNpZGUtcGF1c2UiCiAgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIgogIHdpZHRoPSIyNCIKICBoZWlnaHQ9IjI0IgogIHZpZXdCb3g9IjAgMCAyNCAyNCIKICBmaWxsPSJub25lIgogIHN0cm9rZT0iY3VycmVudENvbG9yIgogIHN0cm9rZS13aWR0aD0iMiIKICBzdHJva2UtbGluZWNhcD0icm91bmQiCiAgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIKPgogIDxyZWN0IHg9IjE0IiB5PSI0IiB3aWR0aD0iNCIgaGVpZ2h0PSIxNiIgcng9IjEiIC8+CiAgPHJlY3QgeD0iNiIgeT0iNCIgd2lkdGg9IjQiIGhlaWdodD0iMTYiIHJ4PSIxIiAvPgo8L3N2Zz4K","plus":"PCEtLSBAbGljZW5zZSBsdWNpZGUtc3RhdGljIHYwLjQ2OC4wIC0gSVNDIC0tPgo8c3ZnCiAgY2xhc3M9Imx1Y2lkZSBsdWNpZGUtcGx1cyIKICB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciCiAgd2lkdGg9IjI0IgogIGhlaWdodD0iMjQiCiAgdmlld0JveD0iMCAwIDI0IDI0IgogIGZpbGw9Im5vbmUiCiAgc3Ryb2tlPSJjdXJyZW50Q29sb3IiCiAgc3Ryb2tlLXdpZHRoPSIyIgogIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIKICBzdHJva2UtbGluZWpvaW49InJvdW5kIgo+CiAgPHBhdGggZD0iTTUgMTJoMTQiIC8+CiAgPHBhdGggZD0iTTEyIDV2MTQiIC8+Cjwvc3ZnPgo=","mountain-snow":"PCEtLSBAbGljZW5zZSBsdWNpZGUtc3RhdGljIHYwLjQ2OC4wIC0gSVNDIC0tPgo8c3ZnCiAgY2xhc3M9Imx1Y2lkZSBsdWNpZGUtbW91bnRhaW4tc25vdyIKICB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciCiAgd2lkdGg9IjI0IgogIGhlaWdodD0iMjQiCiAgdmlld0JveD0iMCAwIDI0IDI0IgogIGZpbGw9Im5vbmUiCiAgc3Ryb2tlPSJjdXJyZW50Q29sb3IiCiAgc3Ryb2tlLXdpZHRoPSIyIgogIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIKICBzdHJva2UtbGluZWpvaW49InJvdW5kIgo+CiAgPHBhdGggZD0ibTggMyA0IDggNS01IDUgMTVIMkw4IDN6IiAvPgogIDxwYXRoIGQ9Ik00LjE0IDE1LjA4YzIuNjItMS41NyA1LjI0LTEuNDMgNy44Ni40MiAyLjc0IDEuOTQgNS40OSAyIDguMjMuMTkiIC8+Cjwvc3ZnPgo=","pencil":"PCEtLSBAbGljZW5zZSBsdWNpZGUtc3RhdGljIHYwLjQ2OC4wIC0gSVNDIC0tPgo8c3ZnCiAgY2xhc3M9Imx1Y2lkZSBsdWNpZGUtcGVuY2lsIgogIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIKICB3aWR0aD0iMjQiCiAgaGVpZ2h0PSIyNCIKICB2aWV3Qm94PSIwIDAgMjQgMjQiCiAgZmlsbD0ibm9uZSIKICBzdHJva2U9ImN1cnJlbnRDb2xvciIKICBzdHJva2Utd2lkdGg9IjIiCiAgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIgogIHN0cm9rZS1saW5lam9pbj0icm91bmQiCj4KICA8cGF0aCBkPSJNMjEuMTc0IDYuODEyYTEgMSAwIDAgMC0zLjk4Ni0zLjk4N0wzLjg0MiAxNi4xNzRhMiAyIDAgMCAwLS41LjgzbC0xLjMyMSA0LjM1MmEuNS41IDAgMCAwIC42MjMuNjIybDQuMzUzLTEuMzJhMiAyIDAgMCAwIC44My0uNDk3eiIgLz4KICA8cGF0aCBkPSJtMTUgNSA0IDQiIC8+Cjwvc3ZnPgo=","notebook-pen":"PCEtLSBAbGljZW5zZSBsdWNpZGUtc3RhdGljIHYwLjQ2OC4wIC0gSVNDIC0tPgo8c3ZnCiAgY2xhc3M9Imx1Y2lkZSBsdWNpZGUtbm90ZWJvb2stcGVuIgogIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIKICB3aWR0aD0iMjQiCiAgaGVpZ2h0PSIyNCIKICB2aWV3Qm94PSIwIDAgMjQgMjQiCiAgZmlsbD0ibm9uZSIKICBzdHJva2U9ImN1cnJlbnRDb2xvciIKICBzdHJva2Utd2lkdGg9IjIiCiAgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIgogIHN0cm9rZS1saW5lam9pbj0icm91bmQiCj4KICA8cGF0aCBkPSJNMTMuNCAySDZhMiAyIDAgMCAwLTIgMnYxNmEyIDIgMCAwIDAgMiAyaDEyYTIgMiAwIDAgMCAyLTJ2LTcuNCIgLz4KICA8cGF0aCBkPSJNMiA2aDQiIC8+CiAgPHBhdGggZD0iTTIgMTBoNCIgLz4KICA8cGF0aCBkPSJNMiAxNGg0IiAvPgogIDxwYXRoIGQ9Ik0yIDE4aDQiIC8+CiAgPHBhdGggZD0iTTIxLjM3OCA1LjYyNmExIDEgMCAxIDAtMy4wMDQtMy4wMDRsLTUuMDEgNS4wMTJhMiAyIDAgMCAwLS41MDYuODU0bC0uODM3IDIuODdhLjUuNSAwIDAgMCAuNjIuNjJsMi44Ny0uODM3YTIgMiAwIDAgMCAuODU0LS41MDZ6IiAvPgo8L3N2Zz4K","chevron-left":"PCEtLSBAbGljZW5zZSBsdWNpZGUtc3RhdGljIHYwLjQ2OC4wIC0gSVNDIC0tPgo8c3ZnCiAgY2xhc3M9Imx1Y2lkZSBsdWNpZGUtY2hldnJvbi1sZWZ0IgogIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyIKICB3aWR0aD0iMjQiCiAgaGVpZ2h0PSIyNCIKICB2aWV3Qm94PSIwIDAgMjQgMjQiCiAgZmlsbD0ibm9uZSIKICBzdHJva2U9ImN1cnJlbnRDb2xvciIKICBzdHJva2Utd2lkdGg9IjIiCiAgc3Ryb2tlLWxpbmVjYXA9InJvdW5kIgogIHN0cm9rZS1saW5lam9pbj0icm91bmQiCj4KICA8cGF0aCBkPSJtMTUgMTgtNi02IDYtNiIgLz4KPC9zdmc+Cg==","timer":"PCEtLSBAbGljZW5zZSBsdWNpZGUtc3RhdGljIHYwLjQ2OC4wIC0gSVNDIC0tPgo8c3ZnCiAgY2xhc3M9Imx1Y2lkZSBsdWNpZGUtdGltZXIiCiAgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIgogIHdpZHRoPSIyNCIKICBoZWlnaHQ9IjI0IgogIHZpZXdCb3g9IjAgMCAyNCAyNCIKICBmaWxsPSJub25lIgogIHN0cm9rZT0iY3VycmVudENvbG9yIgogIHN0cm9rZS13aWR0aD0iMiIKICBzdHJva2UtbGluZWNhcD0icm91bmQiCiAgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIKPgogIDxsaW5lIHgxPSIxMCIgeDI9IjE0IiB5MT0iMiIgeTI9IjIiIC8+CiAgPGxpbmUgeDE9IjEyIiB4Mj0iMTUiIHkxPSIxNCIgeTI9IjExIiAvPgogIDxjaXJjbGUgY3g9IjEyIiBjeT0iMTQiIHI9IjgiIC8+Cjwvc3ZnPgo=","x":"PCEtLSBAbGljZW5zZSBsdWNpZGUtc3RhdGljIHYwLjQ2OC4wIC0gSVNDIC0tPgo8c3ZnCiAgY2xhc3M9Imx1Y2lkZSBsdWNpZGUteCIKICB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciCiAgd2lkdGg9IjI0IgogIGhlaWdodD0iMjQiCiAgdmlld0JveD0iMCAwIDI0IDI0IgogIGZpbGw9Im5vbmUiCiAgc3Ryb2tlPSJjdXJyZW50Q29sb3IiCiAgc3Ryb2tlLXdpZHRoPSIyIgogIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIKICBzdHJva2UtbGluZWpvaW49InJvdW5kIgo+CiAgPHBhdGggZD0iTTE4IDYgNiAxOCIgLz4KICA8cGF0aCBkPSJtNiA2IDEyIDEyIiAvPgo8L3N2Zz4K"}
function icon(node,name){
 if(location.protocol==="file:"){
   node.style.setProperty("--icon","url(data:image/svg+xml;base64,"+localIcons[name]+")")
   return
 }
 node.style.setProperty('--icon','url("assets/'+name+'.svg")')
}
document.querySelectorAll('i').forEach(i=>icon(i,i.dataset.icon))
const dialog=$('dialog')
function panel(id,title){
 $('h2').textContent=title
 dialog.querySelectorAll('section').forEach(s=>s.hidden=s.id!==id)
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
el('close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog&&!dialog.matches(':hover'))dialog.close()}
function button(parent,name,click,symbol){
 const b=document.createElement('button')
 b.textContent=name;b.onclick=click
 if(symbol){const i=document.createElement('i');icon(i,symbol);b.append(i)}
 parent.append(b);return b
}
const names=['Personal','Work','Gaming']
let profile=names.includes(localStorage.profile)?localStorage.profile:names[0]
const key=name=>'velnivra.'+name
const visibility={showClock:'Clock and date',showSearch:'Search',showLinks:'Bookmarks',brand:'Brand',tools:'Focus and notes',controls:'Wallpaper controls',tasks:'Tasks and daily goal',calendar:'Calendar and events',weather:'Forecast',clocks:'World clocks',stats:'Focus statistics',memo:'Pinned notes'}
Object.assign(defaults,{showSearch:true,brand:true,tools:true,controls:true,tasks:false,calendar:false,weather:false,clocks:false,stats:false,memo:false,rotation:'Manual',speed:10,parallax:true,effect:'Scene default',intensity:50,soft:0,conditions:'Sea breeze',lighting:'Automatic',theme:'Follow lighting',sunrise:'07:00',sunset:'19:00',font:'Segoe UI',customFont:'',size:100,ink:'#ffffff',tint:'#16152e',accent:'#cfc4ff',opacity:32,blur:16,minimal:false,goal:3,duration:25,engine:'Google',units:'°C',location:null,zones:['Europe/London','Asia/Tokyo'],todos:[],events:[],history:[],note:'',timer:null,positions:{},volumes:[32,25,18,24],muted:false,soundSync:false,lightning:false,thunder:false})
function read(name){
 const data=JSON.parse(localStorage[key(name)]||'null')
 const legacy=name==='Personal'&&!data?{...JSON.parse(localStorage.vista||'{}'),note:localStorage.vistaNote||'',timer:JSON.parse(localStorage.vistaTimer||'null')}:{}
 const p={...structuredClone(defaults),...legacy,...data,wall:4}
 if(!p.skyVersion){p.skyVersion=1;if(p.lighting==='Original')p.lighting='Automatic'}
 if(p.volumes.length===3)p.volumes.push(24)
 if(p.effect==='Rain'){p.conditions='Rain';p.effect='Scene default'}
 return p
}
let prefs=read(profile)
function save(){
 try{localStorage[key(profile)]=JSON.stringify(prefs)}
 catch{alert('Browser storage full. Changes could not be saved. Export a backup.')}
}
function links(){
 const nav=el('links'),list=el('editList'),groups=new Map()
 nav.replaceChildren();list.replaceChildren()
 prefs.links.forEach(([name,url,folder],idx)=>{
   const a=document.createElement('a')
   a.href=url;a.target=prefs.tabs?'_blank':'_self';a.rel='noopener'
   a.title=name+' • Right-click to edit'
   const tile=document.createElement('div');tile.className='tile'
   const logo=icons[new URL(url).hostname.replace(/^www\./,'')]
   if(typeof logo==='string')tile.innerHTML='<svg viewBox="0 0 24 24" fill="white">'+logo+'</svg>'
   else tile.textContent=Array.from(name)[0].toUpperCase()
   const label=document.createElement('span');label.textContent=name
   a.append(tile,label);a.oncontextmenu=e=>{e.preventDefault();edit(idx)}
   if(folder){
     if(!groups.has(folder)){
       groups.set(folder,[])
       const b=button(nav,'',()=>{panel('folderView',folder);el('folderView').replaceChildren(...groups.get(folder))})
       b.innerHTML='<div class="tile"><svg viewBox="0 0 24 24"><path d="M2 6Q2 4 4 4H10L13 7H20Q22 7 22 9V18Q22 20 20 20H4Q2 20 2 18Z" fill="#ffe1a4"/></svg></div><span></span>'
       b.lastChild.textContent=folder
     }
     groups.get(folder).push(a)
   }else nav.append(a)
   const entry=button(list,(folder?folder+' / ':'')+name,()=>edit(idx),'pencil')
   entry.draggable=true
   entry.ondragstart=e=>e.dataTransfer.setData('application/x-velnivra',String(idx))
   entry.ondragover=e=>e.preventDefault()
   entry.ondrop=e=>{
     e.preventDefault()
     const from=e.dataTransfer.getData('application/x-velnivra')
     if(!/^\d+$/.test(from)||!prefs.links[+from])return
     const [item]=prefs.links.splice(+from,1)
     prefs.links.splice(idx,0,item);save();links()
   }
 })
 const add=button(nav,'',()=>edit(-1))
 add.innerHTML='<div class="tile"><i></i></div><span>Add</span>'
 icon(add.querySelector('i'),'plus')
}
function edit(idx){
 const current=prefs.links[idx]||[]
 ;['label','url','folder'].forEach((id,i)=>el(id).value=current[i]||'')
 el('remove').hidden=idx<0;el('error').textContent=''
 panel('edit',idx<0?'Add shortcut':'Edit shortcut')
 function done(){save();links();dialog.close()}
 el('remove').onclick=()=>{prefs.links.splice(idx,1);done()}
 el('linkForm').onsubmit=e=>{
   e.preventDefault()
   let url=el('url').value.trim(),name=el('label').value.trim()
   try{
     if(!/^[a-z]+:/i.test(url))url='https://'+url
     const parsed=new URL(url)
     if(!/^https?:$/.test(parsed.protocol)||!name)throw Error()
     prefs.links[idx<0?prefs.links.length:idx]=[name,parsed.href,el('folder').value.trim()]
     done()
   }catch{el('error').textContent='Enter a name and a valid HTTP or HTTPS address.'}
 }
}
el('add').onclick=()=>edit(-1)
el('custom').onclick=()=>panel('settings','Customize')
el('notesBtn').onclick=()=>{panel('notes','Notes');$('#notes textarea').focus()}
$('#notes textarea').oninput=e=>{prefs.note=e.target.value;el('memoText').value=prefs.note;save()}
const engines={Google:'https://www.google.com/search',DuckDuckGo:'https://duckduckgo.com/',Bing:'https://www.bing.com/search',Brave:'https://search.brave.com/search',YouTube:'https://www.youtube.com/results'}
function layout(){
 const form=el('search'),q=$('#search input')
 form.action=engines[prefs.engine];form.target=prefs.tabs?'_blank':'_self'
 q.name=prefs.engine==='YouTube'?'search_query':'q'
 q.placeholder='Search '+prefs.engine;q.setAttribute('aria-label',q.placeholder)
 $('#search svg').style.display=prefs.engine==='Google'?'':'none'
 el('clock').hidden=!prefs.showClock;form.hidden=!prefs.showSearch;el('links').hidden=!prefs.showLinks
 $('strong').hidden=!prefs.brand;$('header .glass').hidden=!prefs.tools;$('.controls').hidden=!prefs.controls
 document.body.classList.toggle('minimal',prefs.minimal)
 links();appearance();widgets();tick()
}
function localDay(date=new Date()){
 return new Date(date-date.getTimezoneOffset()*60000).toISOString().slice(0,10)
}
let lastMinute='',today=''
function tick(){
 const now=new Date(),minute=now.toTimeString().slice(0,5)
 if(lastMinute!==minute){
   lastMinute=minute
   if(today!==localDay()){today=localDay();agenda();tasks();statistics()}
   appearance();wallpaper()
 }
 $('time').textContent=minute.replace(/^\d\d/,v=>prefs.hours?v:String(+v%12||12))
 el('period').textContent=prefs.hours?'':now.getHours()<12?'AM':'PM'
 el('date').textContent=now.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})
 refreshSky();updateTimer();worldClocks()
}
function setTimer(timer){prefs.timer=timer;save();updateTimer()}
function remaining(){
 const timer=prefs.timer
 return !timer?prefs.duration*60:timer.end?Math.max(0,Math.ceil((timer.end-Date.now())/1000)):timer.left
}
function updateTimer(){
 const timer=prefs.timer,s=remaining(),str=[Math.floor(s/60),s%60].map(v=>String(v).padStart(2,'0')).join(':')
 if(!s&&timer?.end&&!timer.logged){
   timer.logged=true
   prefs.history.push({end:timer.end,minutes:timer.minutes});save();statistics()
 }
 el('status').textContent=!s?'Done':timer?.end?str:'Focus'
 el('count').textContent=str;el('start').textContent=s&&timer?.end?'Pause':'Start'
 Array.from(el('lengths').children).forEach(b=>b.classList.toggle('selected',parseInt(b.textContent)===(timer?.minutes||prefs.duration)))
}
el('focusBtn').onclick=()=>panel('focus','Focus timer')
for(const minutes of [15,25,50])button(el('lengths'),minutes+' min',()=>setTimer({minutes,left:minutes*60}))
el('start').onclick=()=>{
 const s=remaining(),minutes=prefs.timer?.minutes||prefs.duration
 setTimer(prefs.timer?.end&&s?{minutes,left:s}:{minutes,end:Date.now()+1000*(s||minutes*60)})
}
el('reset').onclick=()=>setTimer(null)
window.addEventListener('storage',e=>{
 if(e.key===key(profile)&&e.newValue){
   prefs=read(profile);syncSettings();layout();wallpaper();motion()
 }

})
document.addEventListener('keydown',e=>{
 if(dialog.open||e.ctrlKey||e.altKey||e.metaKey||e.target.matches('input,textarea,select'))return
 if(e.key==='/'&&prefs.showSearch&&!prefs.minimal){e.preventDefault();$('#search input').focus()}
 if(e.key==='m'||e.key==='M'||(e.key==='Escape'&&prefs.minimal))minimal()
 if(e.key==='Escape'&&arranging)arrange(false)
})
function minimal(){
 prefs.minimal=!prefs.minimal;save();syncSettings();layout()
}
document.addEventListener('dblclick',()=>{if(prefs.minimal)minimal()})
let resizeTimeout,current=-1
function motion(){
 updateWeatherInfo()
 if(!el('overcast'))return
 const active=!prefs.paused&&!document.hidden
 el('motion').title=prefs.paused?'Play wallpaper':'Pause wallpaper'
 el('motion').innerHTML='<i></i>';icon($('#motion i'),prefs.paused?'play':'pause')
 document.getAnimations().filter(a=>a.effect.target.closest('#art')).forEach(a=>{
   a.playbackRate=prefs.speed/10
   if(active)a.play();else a.pause()
 })
 resetStorm(active)
 atmosphere(active)
}
let lightMode=''
function lighting(){return prefs.lighting}
function wallpaper(force=false){
 const i=4
 const mode=lighting()
 if(!force&&current===i&&lightMode===mode){refreshSky();return}
 const crossing=current===4&&i===4?document.querySelector('.sailboat')?.getAnimations()[0]?.currentTime:null
 lightMode=mode
 el('world').dataset.lighting=mode
 current=i
 illustrate(4)
 motion()
 if(crossing!=null){
   const sailing=document.querySelector('.sailboat')?.getAnimations()[0]
   if(sailing)sailing.currentTime=crossing
 }
}
el('motion').onclick=()=>{prefs.paused=!prefs.paused;el('paused').checked=prefs.paused;save();motion()}
document.addEventListener('visibilitychange',()=>{motion();tick()})
window.addEventListener('resize',()=>{clearTimeout(resizeTimeout);resizeTimeout=setTimeout(()=>{wallpaper(true);positions()},150)})
setupStudio();setupWidgets();syncSettings();layout();setInterval(tick,1000)













