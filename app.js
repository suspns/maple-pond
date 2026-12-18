const canvas=$('pond'),ctx=canvas.getContext('2d',{alpha:false})
let prefs={hour:10.5,auto:false,weather:'Clear',under:false,yaw:0,pitch:0,zoom:1}
try{Object.assign(prefs,JSON.parse(localStorage.maplePrefs||'{}'))}catch{}
function save(){try{localStorage.maplePrefs=JSON.stringify({hour:prefs.hour,auto:prefs.auto,weather:prefs.weather})}catch{}}
let worker,busy=false,pending=null,img,dirty=0,transition=false
function ready(p){
 ;({hour,weather,under,yaw,pitch,zoom}=p)
 camera(p.w,p.h)
 canvas.width=W;canvas.height=H;img=ctx.createImageData(W,H)
 pixels=new Uint32Array(img.data.buffer);depth=new Float32Array(W*H);dynamic=true;sm=false
 busy=false
 if(pending){let next=pending;pending=null;request(next)}
 dirty=1
 if(transition&&under===prefs.under){transition=false;canvas.style.opacity=1}
}
function request(p){
 if(busy){pending=p;return}
 busy=true
 if(worker)worker.postMessage(p)
 else{
 ;({hour,weather,under,yaw,pitch,zoom}=p)
 scene(p.w,p.h);ready(p)
 }
}
try{
 worker=new Worker('worker.js')
 worker.onmessage=e=>{({bg,Z,water,waterZ}=e.data);ready(e.data.p)}
 worker.onerror=()=>{worker.terminate();worker=null;busy=false;pending=null;refresh()}
}catch{}
function refresh(draft=false){
 const w=canvas.clientWidth,h=canvas.clientHeight
 if(!w||!h)return
 const scale=min(devicePixelRatio||1,Math.sqrt((draft?215000:1260000)/(w*h)),(draft?650:1450)/max(w,h))
 request({...prefs,w:max(4,Math.round(w*scale/2)*2),h:max(4,Math.round(h*scale/2)*2)})
}
let resizeTimer
window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>refresh(),110)})
let last=0,elapsed=0,paused=false
function run(ms){
 requestAnimationFrame(run)
 if(!img||document.hidden||paused&&!dirty||(!dirty&&ms-last<31))return
 let dt=paused?0:min(.08,(ms-last)/1000)
 last=ms;elapsed+=dt;dirty=0
 frame(elapsed,dt);ctx.putImageData(img,0,0);atmosphere(elapsed)
}
const bloom=document.createElement('canvas'),blur=bloom.getContext('2d')
function bloomLayer(){
 const w=W>>4,h=H>>4
 if(bloom.width!==w||bloom.height!==h){bloom.width=w;bloom.height=h}
 blur.drawImage(canvas,0,0,w,h)
 ctx.globalAlpha=.105*day+.04
 ctx.drawImage(bloom,0,0,W,H)
 ctx.globalAlpha=1
}
function glow(x,y,r,color){
 if(r<=0)return
 let g=ctx.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,color);g.addColorStop(1,'transparent')
 ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2)
}
function atmosphere(t){
 ctx.save()
 ctx.globalCompositeOperation='screen'
 bloomLayer()
 if(!under){
 glow(W*.61,H*.12,H*.53,'rgba(255,233,176,'+(.16*day+.23*amber)+')')
 glow(W*.34,H*.1,H*.29,'rgba(255,183,98,'+.105*day+')')
 for(let [x,y,z,s] of lights){
 const p=view(x,y,z)
 glow(p[0],p[1],s*p[2]*fy*1.84,'rgba(255,149,30,'+(.38+.42*night+.054*sin(t*5))+')')
 }
 if(night>.15)for(let i=0;i<42;i++){
 let [x,z,b]=glints[i],p=view(x+sin(b+t*.56),1.42+sin(b*4+t*.79),z),f=night*(.52+sin(t*1.75+b)*.48)
 glow(p[0],p[1],12,'rgba(255,221,53,'+f+')')
 ctx.fillStyle='rgba(255,246,108,'+f+')';ctx.fillRect(p[0],p[1],3,3)
 }
 }else{
 let g=ctx.createLinearGradient(0,0,0,H)
 g.addColorStop(0,'rgba(119,255,255,'+.31*light+')');g.addColorStop(1,'transparent')
 ctx.fillStyle=g
 for(let i=0;i<9;i++){
 let x=W*(i/8+.04*sin(t*.42+i))
 ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x+W*.05,0);ctx.lineTo(x-H*.33,H);ctx.lineTo(x-H*.47,H);ctx.fill()
 }
 }
 if(!under&&weather==='Mist')for(let i=0;i<5;i++)glow(W*(.5+.56*sin(.14*t+i*2.53)),H*(.44+.09*sin(.36*t+i)),W*.49,'rgba(206,233,248,.24)')
 let snow=weather==='Snow'||weather==='Blizzard',rain=weather==='Rain'||weather==='Storm',wind=weather==='Blizzard'||weather==='Storm'
 if(!under&&(rain||snow)){
 ctx.globalCompositeOperation='source-over'
 ctx.fillStyle=rain?'#c4eeff':'#fff'
 let count=wind?1000:460
 for(let i=0;i<count;i++){
 let [x,y,k,b]=flakes[i],v=(y+t*(rain?1.05:.082)*(1+k)*(wind?1.44:1))%1
 let u=(x+1000-(rain?v*(wind?.31:.065):(wind?.33:.022)*t*(1+k)+.033*sin(t+b*50))%1)%1
 ctx.globalAlpha=(rain?.34:.85)*(.4+k*.6)
 const r=1+floor(k*3)
 if(rain){
 for(let j=0;j<4;j++)ctx.fillRect(floor(u*W-j*(wind?1.45:.43)*r),floor(v*H+j*r*1.5),r*.52,r*1.5)
 if(i<48&&v>.7){
 const X=floor(x*W),Y=floor((.46+.54*b)*H)
 if(water[Y*W+X]){ctx.strokeStyle='#dbffff';ctx.beginPath();ctx.ellipse(X,Y,(v-.69)*29,(v-.69)*10,0,0,tau);ctx.stroke()}
 }
 }else ctx.fillRect(floor(u*W),floor(v*H),r,r)
 }
 if(weather==='Storm'&&t%12<.52){ctx.globalAlpha=.33*pow(1-t%12/.52,3);ctx.fillStyle='#e6eaff';ctx.fillRect(0,0,W,H)}
 }
 ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'
 let v=ctx.createRadialGradient(W*.5,H*.49,H*.29,W*.5,H*.49,hypot(W,H)*.53)
 v.addColorStop(0,'transparent');v.addColorStop(1,'rgba(4,14,38,.24)')
 ctx.fillStyle=v;ctx.fillRect(0,0,W,H);ctx.restore()
}
// Locally synthesised water, wind, small plops and birdsong
let audio,master,filter,noiseGain,soundOn=false
function ambience(){
 if(!audio)return
 let rain=['Rain','Storm'].includes(prefs.weather)
 filter.frequency.setTargetAtTime(prefs.under?290:rain?4400:1400,audio.currentTime,.32)
 noiseGain.gain.setTargetAtTime(rain?.15:.083,audio.currentTime,.32)
 master.gain.setTargetAtTime(soundOn&&!document.hidden?.6:0,audio.currentTime,.09)
}
function tone(hz,endHz,len,vol,delay=0){
 if(!soundOn||!audio||document.hidden)return
 let start=audio.currentTime+delay,o=audio.createOscillator(),g=audio.createGain()
 o.frequency.setValueAtTime(hz,start);o.frequency.exponentialRampToValueAtTime(endHz,start+len)
 g.gain.setValueAtTime(.0001,start);g.gain.exponentialRampToValueAtTime(vol,start+.018);g.gain.exponentialRampToValueAtTime(.0001,start+len)
 o.connect(g);g.connect(master);o.start(start);o.stop(start+len)
}
function sounds(){
 if(!audio){
 audio=new AudioContext();master=audio.createGain();master.gain.value=0;master.connect(audio.destination)
 let n=audio.sampleRate*6,buf=audio.createBuffer(1,n,audio.sampleRate),d=buf.getChannelData(0)
 for(let j=0;j<n;j++)d[j]=(Math.random()*2-1)*(.8+.13*sin(j*tau/n*3)+.062*sin(j*tau/n*7))
 let src=audio.createBufferSource();src.buffer=buf;src.loop=true;filter=audio.createBiquadFilter();filter.type='lowpass';noiseGain=audio.createGain()
 src.connect(filter);filter.connect(noiseGain);noiseGain.connect(master);src.start()
 setInterval(()=>{
 if(!soundOn||document.hidden)return
 if(under||Math.random()<.51)tone(320,680,.14,.018)
 else if(day>.2&&weather==='Clear'){tone(1950,3100,.18,.016);tone(2740,2150,.26,.012,.21)}
 },3800)
 }
 audio.resume();soundOn=!soundOn;ambience();button('sound',soundOn?'sound':'mute',soundOn?'Turn sound off':'Turn sound on')
}
document.addEventListener('visibilitychange',ambience)
function button(id,name,label){let el=$(id);el.innerHTML=icon(name);el.title=label;el.setAttribute('aria-label',label)}
$('sound').onclick=sounds
function panel(id){
 for(let [name,btn] of [['timePanel','time'],['guide','help']]){
 let el=$(name)
 el.hidden=!(name===id&&el.hidden)
 $(btn).setAttribute('aria-expanded',String(!el.hidden))
 }
}
$('time').onclick=()=>panel('timePanel')

$('help').onclick=()=>panel('guide')
$('close').onclick=()=>panel()
function clean(){panel();document.body.classList.toggle('clean');$('tray').inert=document.body.classList.contains('clean');document.querySelector('header').inert=$('tray').inert;canvas.focus()}
$('hide').onclick=clean
if(!document.fullscreenEnabled)$('expand').hidden=true
$('expand').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{clean()}}
document.addEventListener('fullscreenchange',()=>button('expand',document.fullscreenElement?'shrink':'expand',document.fullscreenElement?'Exit fullscreen':'Enter fullscreen'))
for(let label of ['Clear','Mist','Rain','Storm','Snow','Blizzard']){
 let el=document.createElement('button')
 el.innerHTML='<i>'+icon(label.toLowerCase())+'</i>'+label
 el.onclick=()=>{prefs.weather=label;update();refresh();save();ambience()}
 $('weatherPanel').append(el)
}
function update(){
 if(prefs.auto){let d=new Date();prefs.hour=d.getHours()+d.getMinutes()/60}
 let h=floor(prefs.hour),m=Math.round(prefs.hour*60)%60
 let str=(h%12||12)+':'+String(m).padStart(2,'0')+(h>=12?' PM':' AM')
 $('time').querySelector('span').textContent=str
 $('clock').value=Math.round(prefs.hour*60);$('clock').setAttribute('aria-valuetext',str)
 $('auto').setAttribute('aria-pressed',prefs.auto)
 $('time').setAttribute('aria-label',str+' · '+prefs.weather+' · Time and weather')
 $('time').querySelector('i').innerHTML=icon(prefs.weather==='Clear'?(h>=6&&h<18?'sun':'moon'):prefs.weather.toLowerCase())
 $('fixed').setAttribute('aria-pressed',!prefs.auto)
 for(let el of $('weatherPanel').children)el.setAttribute('aria-pressed',String(el.textContent===prefs.weather))
 button('dive',prefs.under?'surface':'dive',prefs.under?'Return to surface':'Dive underwater')
}
function clock(v,draft=false){prefs.auto=false;prefs.hour=v/60;update();refresh(draft);save()}
$('clock').oninput=e=>clock(+e.target.value,true)
$('clock').onchange=()=>refresh()
$('auto').onclick=()=>{prefs.auto=true;update();save();refresh()}
$('fixed').onclick=()=>clock(+$('clock').value)
setInterval(()=>{if(prefs.auto&&!document.hidden){let t=prefs.hour;update();if(t!==prefs.hour)refresh()}},30000)
function dive(u){
 if(transition)return
 panel();prefs.under=u;prefs.pitch=0;prefs.zoom=1;update();ambience()
 transition=true;canvas.style.opacity=.12
 tone(560,140,.45,.09)
 setTimeout(()=>refresh(),205)
}
$('dive').onclick=()=>dive(!prefs.under)
$('home').onclick=$('reset').onclick=()=>{prefs.yaw=0;dive(false)}
let pointers=new Map(),start,dragged=false,initial=0,scrollTimer=0
function dist(){const [a,b]=[...pointers.values()];return hypot(a.clientX-b.clientX,a.clientY-b.clientY)}
canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId)
 pointers.set(e.pointerId,e)
 if(pointers.size===1){
 dragged=document.body.classList.contains('clean')||!!document.querySelector('section:not([hidden])')
 if(document.body.classList.contains('clean'))clean()
 panel();start={x:e.clientX,y:e.clientY,yaw:prefs.yaw,pitch:prefs.pitch}
 }else{dragged=true;initial=dist()}
}
canvas.onpointermove=e=>{
 if(!pointers.has(e.pointerId)||!start)return
 pointers.set(e.pointerId,e)
 if(pointers.size>1){
 let d=dist()-initial
 if(abs(d)>36){start=null;if((d>0)!==prefs.under)dive(d>0)}
 return
 }
 let dx=e.clientX-start.x,dy=e.clientY-start.y
 if(hypot(dx,dy)<5)return
 dragged=true
 prefs.yaw=clamp(start.yaw-dx/canvas.clientWidth*1.55,-.92,.92)
 prefs.pitch=clamp(start.pitch-dy/canvas.clientHeight*.66,-.16,.28)
 refresh(true)
}
function clickWater(x,y){
 if(!img)return
 const vx=x*W/canvas.clientWidth,vy=y*H/canvas.clientHeight
 const p=under?[cx+8*((vx-W*.5)/fx*ca-cs*sa),cz-8*((vx-W*.5)/fx*sa+cs*ca)]:hit(vx,vy,0)
 if(!p)return
 let [a,b]=p

 if(hypot(a/9.4,(b-1)/9.2)>1.1)return
 if(paused)togglePause()
 feed(a,b);tone(410,815,.14,.109);tone(570,982,.11,.046,.078)
}
canvas.onpointerup=e=>{
 pointers.delete(e.pointerId)
 if(!pointers.size&&start){
 if(dragged&&(prefs.yaw!==start.yaw||prefs.pitch!==start.pitch))refresh()
 else if(!dragged)clickWater(e.clientX,e.clientY)
 }
 start=null
}
canvas.onpointercancel=()=>{pointers.clear();start=null;refresh()}
canvas.onwheel=e=>{
 e.preventDefault()
 if(performance.now()<scrollTimer||abs(e.deltaY)<1)return
 const direction=e.ctrlKey?e.deltaY<0:e.deltaY>0
 if(direction!==prefs.under){dive(direction);scrollTimer=performance.now()+800}
}
window.addEventListener('keydown',e=>{
 if(e.key==='Escape'){if(document.body.classList.contains('clean'))clean();else panel();return}
 if(e.target.tagName==='INPUT'||e.target.tagName==='BUTTON'&&e.key===' ')return
 switch(e.key.toLowerCase()){
 case 'd':dive(!prefs.under);break
 case 'h':panel('guide');break
 case 'm':sounds();break
 case ' ':togglePause();break
 case 'r':$('home').click();break
 case 'arrowleft':case 'arrowright':prefs.yaw=clamp(prefs.yaw+(e.key==='ArrowLeft'?-.09:.09),-.92,.92);refresh();break
 case 'arrowup':case 'arrowdown':prefs.pitch=clamp(prefs.pitch+(e.key==='ArrowUp'?-.045:.045),-.16,.28);refresh();break
 default:return
 }
 e.preventDefault()
})
function togglePause(){
 paused=!paused;last=performance.now();dirty=1
 button('pause',paused?'play':'pause',paused?'Resume':'Pause')
}
$('pause').onclick=togglePause
$('feed').onclick=()=>{
 panel()
 if(paused)togglePause()
 feed(1.85*sin(elapsed),1.7+.95*cos(elapsed))
 tone(410,815,.14,.109);tone(570,982,.11,.046,.078)
}
update();refresh();requestAnimationFrame(run)
