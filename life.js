let now=0,food=[],waves=[],fish=[],duckTrail=[],flakes=[],leaves=[],glints=[],bubbles=[]
seed=320
for(let [i,[x,z,a,s]] of [[-3.5,5.6,.55,1],[1.6,6.4,3.51,1.03],[4.6,3.2,2.74,.96],[-.48,2.88,-.24,.86],[-5.1,.95,-.8,.82],[2.8,.2,3.86,.8],[-2.9,-2,.17,.85],[5,-3.7,2,.84],[-1,8,-.5,.88],[.8,-6,.75,.74],[-6,3,1.24,.73],[3.2,8.1,3.76,.64]].entries()){
 fish.push({x,z,a,s:s*.89,i,deep:false,y:-.34-rand()*.4,speed:R(.36,.72),phase:R(0,tau)})
}
for(let i=0;i<18;i++)fish.push({x:R(-7,7),z:R(-6,7),a:R(0,tau),s:R(.43,.91),i:i+12,deep:true,y:R(-3.18,-1.3),speed:R(.47,.89),phase:R(0,tau)})
for(let i=0;i<1050;i++)flakes.push([rand(),rand(),rand(),rand()])
for(let i=0;i<72;i++)leaves.push([R(-11,9),R(-6,9),R(0,10),R(.05,.16),pick([0xffb21d,0xff7216,0xfa3e0b,0xffe96b])])
for(let i=0;i<1890;i++)glints.push([R(-10,10),R(-8,12),R(0,tau),R(.04,.24)])
for(let i=0;i<70;i++)bubbles.push([R(-8,8),R(-4,9),R(0,5),R(.015,.086)])
function model(x,y,z,a,s){
 let u=cos(a)*s,v=sin(a)*s
 return (i,j,k,w,h,d,c,m=5,t=0)=>draw([x+u*i-v*k,y+j*s,z+v*i+u*k,w*s,h*s,d*s,c,m,a+t])
}
const white=0xfff2d7,gold=0xffac0c,orange=0xff4717,black=0x242535
function koi(f){
 let {x,y,z,a,s,i,phase}=f
 let swim=sin(now*4.6+phase),body=model(x,y,z,a,s)
 let base=[white,white,gold,white,white,orange,white][i%7],patch=[orange,orange,0xff8512,black,gold,white,orange][i%7]
 const head=i%3==0?patch:base
 body(.04,-.26,0,1.21,.55,.6,base)
 body(.65,-.2,0,.43,.43,.5,head)
 body(.84,-.15,0,.14,.26,.41,head)
 body(-.64,-.19,swim*.052,.34,.39,.42,patch,5,-swim*.18)
 body(-.91,-.1,swim*.14,.31,.24,.18,base,5,-swim*.34)
 for(let j of [-1,1]){
 body(-1.11,-.12,swim*.24+j*.126,.33,.25,.22,base,5,-swim*.4-j*.29)
 body(.686,.036,j*.255,.111,.12,.048,0x1a1417)
 body(.13,-.126,j*.39,.39,.084,.24,base,5,j*.43+swim*.1)
 body(.36,-.098,j*.28,.25,.26,.062,patch)
 }
 body(.38,.145,.03,.364,.164,.51,patch)
 body(-.23,-.19,-.02,.386,.507,.6,i%4==1?black:patch)
 body(-.04,.288,0,.45,.1,.072,base)
}
function duck(x,z,a,s,little){
 let body=model(x,.045+.032*sin(now*3+s),z,a,s),col=little?0xffd613:0xfff9e3
 body(0,0,0,1.34,.61,.81,col)
 body(-.71,.31,0,.27,.44,.5,col)
 body(.441,.41,0,.63,.71,.65,col)
 body(.846,.535,0,.33,.16,.42,0xff8212)
 for(let side of [-1,1]){
 body(.57,.836,.328*side,.106,.128,.038,0x171b26)
 body(-.16,.145,.415*side,.81,.36,.18,little?0xffb51a:0xe4dcc7)
 }
}
function feed(x,z){
 const nearby=fish.filter(f=>!f.deep||under).sort((a,b)=>hypot(a.x-x,a.z-z)-hypot(b.x-x,b.z-z)).slice(0,5)
 for(let i=0;i<7;i++){
 let a=R(0,tau),r=R(0,.72)
 food.push({x:x+cos(a)*r,z:z+sin(a)*r,t:now+R(0,.29),nearby})
 }
 if(food.length>56)food.splice(0,food.length-56)
 waves.push({x,z,t:now})
}
function animateFish(f,dt){
 let {x,z,a,s,i,phase}=f,goal=null,near=144
 if(!f.deep||under)for(let p of food){
 if(!p.nearby.includes(f))continue
 const d=(x-p.x)**2+(z-p.z)**2
 if(d<near){near=d;goal=p}
 }
 let turn=.4*sin(now*.74+phase)+.17*sin(phase*9+now*.31)
 const bound=hypot((x+cos(a)*1.3)/7.6,(z+sin(a)*1.3-1)/7.45)
 if(goal||bound>.97){
 let dir=goal?Math.atan2(goal.z-z,goal.x-x):Math.atan2(1-z,-x)
 turn=clamp(Math.atan2(sin(dir-a),cos(dir-a))*2.5,goal?-3:-1.18,goal?3:1.18)
 if(goal&&now>goal.t+.47&&hypot(x+cos(a)*.79*s-goal.x,z+sin(a)*.79*s-goal.z)<.51){
 food.splice(food.indexOf(goal),1)
 waves.push({x:goal.x,z:goal.z,t:now})
 }
 }
 for(let g of fish){
 if(f===g||abs(g.y-f.y)>.61)continue
 let dx=x+.73*cos(a)-g.x,dz=z+.73*sin(a)-g.z,d=dx*dx+dz*dz
 if(d<1.58)turn+=Math.sign(dz*cos(a)-dx*sin(a))*(1.58-d)*(goal?.62:1.3)
 }
 f.a+=dt*turn
 const vel=dt*(goal?min(2.49,.57+sqrt(near)):f.speed)
 f.x+=cos(f.a)*vel;f.z+=sin(f.a)*vel
 f.y+=((goal?-.18:f.deep?-2.23+.92*sin(now*.47+phase):-.51+.22*sin(now*.85+phase))-f.y)*dt*1.65
}
function dot(px,py,w,h,c,alpha,z,wet=false){
 const x=clamp(floor(px-w*.5),0,W),mx=min(W,x+max(1,w|0)),y=clamp(floor(py-h*.5),0,H),my=min(H,y+max(1,h|0))
 if(px<0||py<0||z<=0)return
 for(let j=y;j<my;j++)for(let i=j*W+x;i<j*W+mx;i++){
 if(depth[i]>z||(wet&&!water[i]))continue
 pixels[i]=pack(mix(unpack(pixels[i]),c,alpha))
 }
}
function ring(x,z,r,alpha){
 const p=view(x,0,z)
 if(p[2]<=0)return
 let w=r*p[2]*fx,h=w*p[2]*cy*fy/fx
 for(let j=0;j<60;j++){
 let a=j*tau/60
 dot(p[0]+w*cos(a),p[1]+h*sin(a),w*.122,1.5,0xcdffff,alpha*(.67+.33*sin(a*3+now*4)),p[2]*1.31,true)
 }}
function shadowBlob(x,z,s){
 const p=view(x-.13,-.04,z)
 let r=p[2]*fx*s
 if(r<1)return
 for(let j=0;j<3;j++)dot(p[0],p[1],r*(1+j*.38),r*(.49-.1*j),0x051831,.17,p[2]*1.17,true)
}
function frame(t,dt){
 now=t;pixels.set(bg);depth.set(Z)
 if(!under){
 // Shift strips of reflected light across the surface, leaving the banks still.
 for(let y=0;y<H;y++){
 if(waterZ[y]<=0)continue
 const dx=(sin(t*2+y*.31)+sin(t+y*.081))*W*.0027|0
 if(!dx)continue
 for(let j=y*W+abs(dx);j<(y+1)*W-abs(dx);j++)if(water[j]&&water[j+dx])pixels[j]=bg[j+dx]
 }
 for(let [x,h,z] of falls){
 for(let i=0;i<3;i++){
 let y=(h-(t*4.7+x*7+i*h*.33)%h)
 draw([x,y,z,.068,min(h-y+.05,.31),.055,0x85d2e1,1,0])
 }}
 for(let [x,z,s,b] of foam){
 let p=(t*1.3+b)%1
 draw([x,.06+sin(p*PI)*s,z+p*.17,s,s*.7,s,b>2?0xd8f3f6:0x5fbdd1,1,0])
 }
 ring(7.7,-7.6,1.3+(t%2.1)*.83,.45*(1-t%2.1/2.1))
 }
 food=food.filter(p=>now-p.t<12)
 for(let f of fish){
 animateFish(f,dt)
 if(f.deep&&!under)continue
 if(!under)shadowBlob(f.x,f.z+.31,f.s)
 koi(f)
 }
 if(!under){
 // Fresnel reflection and surface ripples over the koi.
 for(let y=0;y<H;y++){
 const k=waterZ[y]
 if(k<=0)continue
 const drift=Math.round(sin(y*.56+t*3.2)*W*.00069)
 const start=drift<0?(y+1)*W-3:y*W+2,step=drift<0?-1:1
 for(let x=0,i=start;x<W-4;x++,i+=step){
 if(!water[i]||depth[i]===Z[i]||depth[i]>=k)continue
 const d=clamp((k-depth[i])/k*1.9,.06,.32)
 pixels[i]=pack(mix(unpack(pixels[i+drift]),unpack(bg[i]),d))
 }
 }
 }
 for(let p of food){
 let y=max(0,1-(now-p.t)*2.8)
 draw([p.x,y-.03,p.z,.105,.1,.105,0xffb747,1,.45])
 }
 if(!under){
 let a0=t*.229-.06
 for(let i=0;i<4;i++){
 let q=a0
 for(let n=0;n<i;n++)q-=(n===0?1.54:1.11)/hypot(3.9*cos(q),1.76*sin(q))
 let x=.9+3.9*sin(q),z=-3.48+1.76*cos(q)+.09*sin(1.3*t+i)
 const a=Math.atan2(-1.76*sin(q),3.9*cos(q))
 shadowBlob(x,z,i?.61:1)
 ring(x,z,(i?.54:.93)+.19*sin(t*3+i),.61)
 duck(x,z,a,i?.47:.92,i>0)
 }
 for(let [x,z,b,s] of glints){
 let k=sin(t*1.73+b+x*.5)
 if(k<.32)continue
 let p=view(x+.068*cos(t+b),.018,z)
 dot(p[0],p[1],fx*p[2]*s,fy*p[2]*.034,0xf3ffff,k*k*.55*light,p[2]*1.02,true)
 if(k>.992&&s>.2)dot(p[0],p[1],2,6,0xffffff,.87*light,p[2]*1.02,true)
 }
 waves=waves.filter(w=>now-w.t<2)
 for(let w of waves){let u=now-w.t;ring(w.x,w.z,u*1.52,.86-u*.42);if(u>.19)ring(w.x,w.z,u*1.17,.64-u*.31)}
 for(let [x,z,y,s,c] of leaves){
 let v=(t*.51+y)%14,h=max(.045,8-v)
 draw([x+.6*sin(v*1.61)+v*.27,h,z+.48*sin(v),s*1.5,h>.05?s*(.35+.31*sin(3*t+y)):.03,s,c,0,t+y])
 }
 for(let i=0;i<6;i++){
 let x=6.1*sin(t*.36+i*2.1),z=3.8*sin(i*4+t*.43),y=1.05+.54*sin(t*1.6+i)
 let b=model(x,y,z,t*.42+i,.66)
 for(let d of [-1,1])b(.1,.05,d*.137,.19,.095+.08*sin(t*20+i),.217,i%2?0xffb710:0x5af7ff)
 b(0,0,0,.34,.07,.071,black)
 }
 }else{
 for(let [x,z,h,s] of bubbles){
 let p=view(x+.16*sin(t+h),-4.8+((t*.71+h)%4.8),z)
 dot(p[0],p[1],p[2]*fx*s,p[2]*fx*s,0xafffff,.53,p[2])
 }
 }
}
