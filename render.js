// A small, depth-buffered software renderer. Reuse the landscape between animation frames.
let W,H,fx,fy,sn,cs,sa,ca,cx,cy,cz,under=false
let hour=10.5,weather='Clear',yaw=0,pitch=0,zoom=1
let depth,pixels,bg,Z,reflection,water,waterZ,day,amber,fog,sky,light,night,cloud,storm=0
const pack=c=>0xff000000|((c&255)<<16)|(c&65280)|(c>>16)
const unpack=c=>((c&255)<<16)|(c&65280)|((c>>16)&255)
const N=1024, shadow=new Float32Array(N*N), sc=N/48
let shading=false,dynamic=false,mirror=false,sm=false
function view(x,y,z){
 let a=x-cx,b=y-cy,c=cz-z,d=c*ca-a*sa,u=1/(d*cs-b*sn)
 return [W*.5+fx*(a*ca+c*sa)*u,H*.5-fy*(b*cs+d*sn)*u,u]
}
function hit(x,y,height){
 let a=(x-W*.5)/fx,b=(H*.5-y)/fy,d=(cy-height)/(sn-b*cs)
 if(d<0||d>80)return null
 return [cx+d*(a*ca-(cs+b*sn)*sa),cz-d*(a*sa+(cs+b*sn)*ca)]
}
function vertex(x,y,z){
 if(shading)return [512+(x-y*.78)*sc,512+(z-y*.46)*sc,y+16]
 let p=view(x,y,z)
 if(sm){
 p[3]=(512+(x-y*.78)*sc)*p[2];p[4]=(512+(z-y*.46)*sc)*p[2];p[5]=(y+16)*p[2]
 }
 return p
}
const left=new Float64Array(6),right=new Float64Array(6)
function face(a,b,c,d,color,shade){
 const top=max(0,Math.ceil(min(a[1],b[1],c[1],d[1])-.5)),end=min(H,Math.ceil(max(a[1],b[1],c[1],d[1])-.5))
 const pts=[a,b,c,d,a]
 for(let j=top;j<end;j++){
 let y=j+.5,n=0
 for(let m=0;m<4;m++){
 const v=pts[m],w=pts[m+1]
 if((v[1]>y)==(w[1]>y))continue
 const e=n++?right:left,f=(y-v[1])/(w[1]-v[1])
 e[0]=v[0]+(w[0]-v[0])*f;e[2]=v[2]+(w[2]-v[2])*f
 if(sm){e[3]=v[3]+(w[3]-v[3])*f;e[4]=v[4]+(w[4]-v[4])*f;e[5]=v[5]+(w[5]-v[5])*f}
 }
 if(n!=2)continue
 let l=left,r=right
 if(l[0]>r[0]){l=right;r=left}
 let x=max(0,Math.ceil(l[0]-.5)),to=min(W,Math.ceil(r[0]-.5))
 if(to<=x)continue
 const inv=1/(r[0]-l[0]),dz=(r[2]-l[2])*inv,off=x+.5-l[0],last=j*W+to
 let z=l[2]+dz*off
 if(sm){
 const du=(r[3]-l[3])*inv,dv=(r[4]-l[4])*inv,dh=(r[5]-l[5])*inv
 let u=l[3]+off*du,v=l[4]+off*dv,h=l[5]+off*dh
 for(let i=j*W+x;i<last;i++,z+=dz,u+=du,v+=dv,h+=dh){
 if(z<=depth[i])continue
 depth[i]=z
 let s=u/z|0,t=v/z|0
 pixels[i]=s>=0&&t>=0&&s<N&&t<N&&shadow[s+t*N]*z>h+.098*z?shade:color
 }
 }else if(shading){
 for(let i=j*W+x;i<last;i++,z+=dz)if(z>depth[i])depth[i]=z
 }else{
 for(let i=j*W+x;i<last;i++,z+=dz)if(z>depth[i]){depth[i]=z;pixels[i]=color}
 }
 }
}
function style(c,f,dist,m,y,shade=false){
 if(m==2)return pack(c)
 if(c===0x58292a&&night>0)return pack(mix(0x58292a,0xffb338,night))
 if((weather==='Snow'||weather==='Blizzard')&&f>1.05&&y>=-.1&&!m&&dist>0)c=mix(c,0xf7fbff,weather==='Snow'?.74:.97)
 if(m==1)f=.85+f*.13
 if(m==4)f=.87+f*.13
 if(m==3)f=.63+f*.36
 if(shade)f*=.58
 if(under&&y<0&&m!=5)return pack(mix(tint(c,f*(.6+.4*day)),0x066783,clamp((dist+.7)/17,.18,.99)))
 if(y< -3&&m!=5)return pack(tint(mix(tint(c,f),0x087480,.71),light))
 let col=rgb((c>>16)*f*(light+.23*amber),((c>>8)&255)*f*(light-.07*amber),(c&255)*f*(light+.26*night-.16*amber)+(shade?12:0))
 if(m==4)col=mix(col,0xffbd92,amber*.78)
 if(under&&m==5)col=mix(col,0x036585,clamp(dist*.036,.09,.64))
 if(!under&&y<0&&m==5)col=mix(col,tint(0x206f8e,light),clamp(-y*.51,.077,.57))
 return pack(mix(col,fog,m==4?.13:clamp((dist-21)*.015+cloud*max(0,dist-7)*.022,0,m==3?.81:.94)))
}
function draw(B){
 let [x,y,z,w,h,d,c,m,angle]=B
 if(shading&&(m||y+h<0||abs(x)>31||abs(z)>30))return
 let dist=(cz-z)*ca-(x-cx)*sa
 if(mirror&&y+h<0)return
 if(!shading){
 if(dist<.2&&z>cz)return
 let p=view(x,y+h*.5,z),r=(w+d+h)*.75*p[2]*max(fx,fy)
 if(p[2]<0||p[0]+r<0||p[0]-r>W||p[1]+r<0||p[1]-r>H)return
 }
 const co=cos(angle),si=sin(angle),a=co*w*.5,b=si*w*.5,e=-si*d*.5,g=co*d*.5
 sm=!shading&&!dynamic&&!mirror&&!m&&dist<36&&y+h>0
 let A=vertex(x-a-e,y,z-b-g),B1=vertex(x+a-e,y,z+b-g),C=vertex(x+a+e,y,z+b+g),D=vertex(x-a+e,y,z-b+g)
 let E=vertex(x-a-e,y+h,z-b-g),F=vertex(x+a-e,y+h,z+b-g),G=vertex(x+a+e,y+h,z+b+g),I=vertex(x-a+e,y+h,z-b+g)
 if(!shading&&(A[2]<0||B1[2]<0||C[2]<0||D[2]<0||E[2]<0||F[2]<0||G[2]<0||I[2]<0))return
 const X=shading?1:(cx-x)*co+(cz-z)*si,Y=shading?1:cy-y,T=shading?1:(cz-z)*co-(cx-x)*si
 function quad(p,q,r,s,f){
 face(p,q,r,s,shading?0:style(c,f,dist,m,y),sm?style(c,f,dist,m,y,true):0)
 }
 if(shading||Y>h)quad(E,F,G,I,1.2)
 else if(Y<0)quad(A,B1,C,D,.52)
 if(shading||X>w*.5)quad(B1,F,G,C,.7+.26*(co+.46*si))
 else if(X< -w*.5)quad(A,E,I,D,.68-.12*co)
 if(shading||T>d*.5)quad(C,G,I,D,.685+.065*co-.14*si)
 else if(T< -d*.5)quad(A,E,F,B1,.59+.13*si)
}
function shadowmap(){
 W=H=N;shading=true;depth=shadow;sm=false
 world.forEach(draw);shading=false
}
shadowmap()
function camera(width,height){
 W=width;H=height
 const narrow=clamp((1.22-W/H)/.74)
 let angle=(under?.026:.284+narrow*.027)+pitch
 sn=sin(angle);cs=cos(angle);sa=sin(yaw);ca=cos(yaw)
 cx=sa*(under?10:19);cz=ca*(under?10:19)
 cy=under?-1.56:8+narrow*1.4
 fy=H*(under?.81:.897-.138*narrow)*zoom;fx=fy*(1-.23*narrow)
 day=clamp(.51+sin((hour-6)*PI/12)*1.72)
 night=1-day;amber=clamp(1-abs(day-.58)*2.3)
 cloud=({'Mist':1,'Rain':.38,'Storm':.64,'Snow':.47,'Blizzard':1.23})[weather]||0
 light=(.34+day*.66)*(1-cloud*.13-(weather=='Storm'?.29:weather=='Rain'?.14:0))
 fog=tint(mix(mix(0xbad7d9,0xffb073,amber),0xbed2df,clamp(cloud)),light)
 sky=mix(0x10214e,tint(mix(mix(0x62aac6,0xff9865,amber),0x90adc3,clamp(cloud)),light),day)
}
function fillSky(){
 for(let j=0;j<H;j++){
 let c=under?tint(mix(0x36d7d3,0x043d5c,clamp(j/H*1.28)),light):mix(sky,fog,clamp(j/H*3.5))
 pixels.fill(pack(c),j*W,(j+1)*W)
 }
 if(night>.2&&!under){
 seed=42
 for(let i=0;i<270;i++)pixels[floor(R(0,H*.32))*W+floor(rand()*W)]=pack(tint(0xffffff,rand()*night))
 }
}
function noise(x,y){
 let n=Math.imul(x,365329)+Math.imul(y,23567)|0
 n=Math.imul(n^n>>>13,1274126177)
 return ((n^n>>>16)>>>0)/4294967296
}
function scene(width,height){
 camera(width,height)
 dynamic=false
 let count=W*H
 if(!under){
 let w=W,h=H
 camera(W>>1,H>>1)
 cy=-cy;sn=-sn;mirror=true
 pixels=new Uint32Array(W*H);depth=new Float32Array(W*H)
 fillSky();world.forEach(draw);reflection=pixels
 mirror=false;camera(w,h)
 }
 pixels=new Uint32Array(count);depth=new Float32Array(count)
 fillSky();world.forEach(draw)
 water=new Uint8Array(count);waterZ=new Float32Array(H)
 for(let j=0;j<H;j++){
 const t=(H*.5-j)/fy,k=(sn-t*cs)/cy
 if(k<=0)continue
 waterZ[j]=k
 let far=1/k,shade=clamp((far-6)/27)
 let base=under?tint(0x7ae4e3,light):tint(mix(0x158198,0x072b42,shade),light)
 for(let i=j*W;i<(j+1)*W;i++){
 if(depth[i]>k)continue
 let x=i-j*W
 let X=cx+far*((x-W*.5)/fx*ca-(cs+t*sn)*sa),z=cz-far*((x-W*.5)/fx*sa+(cs+t*sn)*ca)
 let s=floor(512+X*sc),v=floor(512+z*sc)
 let sh=s>0&&s<N&&v>0&&v<N&&shadow[s+v*N]>16.04
 let f=noise(floor(X*2),floor(z*2)),b=noise(x>>3,j>>1),r=noise(x>>5,j>>2)
 let rr=under?base:unpack(reflection[clamp((x>>1)+floor((r-.5)*8),0,(W>>1)-1)+clamp(((H-1-j)>>1)+floor((b-.5)*11+(r-.5)*7),0,(H>>1)-1)*(W>>1)])
 let waterColor=mix(base,unpack(pixels[i]),under?.18:.13+f*.15)
 let color=mix(waterColor,rr,under?.1:.15+shade*.28+(b-.5)*.13)
 let surface=noise(x>>2,j),swell=.5+.25*sin(z*3.7-X*1.4)+.25*sin(z*8.1+X*3.4)
 if(!under){
 let sunbeam=clamp(.9-abs(X+z*.23)*.155)
 color=tint(color,(.69+.35*sunbeam+.13*swell+.16*surface))
 if(surface>.94&&r>.65)color=mix(color,0xb4efff,(surface-.94)*4*light)
 }
 pixels[i]=pack(tint(color,(sh?.7:1)*(.94+f*.1+r*.09)))
 water[i]=1
 }}
 if(W*H>245000)occlusion()
 bg=pixels;Z=depth
 pixels=new Uint32Array(count);depth=new Float32Array(count);dynamic=true;sm=false
}



// Occlusion and bounced skylight from pairs of depth samples. Cache with the landscape.
function occlusion(){
 const ambient=new Float32Array(W*H),radius=max(2,Math.round(fy/100))
 const offsets=[]
 for(let k=0;k<12;k++){
 let theta=k*2.39996,r=radius*(.24+1.92*k/12)
 offsets.push([Math.round(cos(theta)*r)+W*Math.round(sin(theta)*r),r/fy])
 }
 for(let i=0;i<pixels.length;i++){
 let z=depth[i]
 if(z<.024||water[i])continue
 let occ=0
 for(let k=0;k<12;k++){
 let [offset,scale]=offsets[k],a=depth[i+offset]||0,b=depth[i-offset]||0
 let l=(a-z)/(z*scale),r=(b-z)/(z*scale)
 const s=l/sqrt(1+l*l)+r/sqrt(1+r*r)
 if(s>.1)occ+=s/(1+.044*(abs(l)+abs(r)))
 }
 ambient[i]=min(.6,.046*occ)
 }
 for(let i=0;i<pixels.length;i++){
 if(water[i])continue
 let z=depth[i],c=unpack(pixels[i]),a=ambient[i]*3,n=3
 for(let off of [-1,1,W,-W,W+1,-W-1,W-1,1-W]){
 if(abs(depth[i+off]-z)<.0015){a+=ambient[i+off];n++}
 }
 let d=a/n
 let r=c>>16,g=(c>>8)&255,b=c&255
 let lum=(r*.36+g*.52+b*.12),warm=clamp((lum-115)/120)
 const x=(i%W)/W,y=floor(i/W)/H
 const rim=clamp(1-abs(.59-x)*1.7-y*1.75)*day
 let scatter=day*.085*clamp(1-z*22)+rim*.055
 if(z>.024){
 const shaft=sin(x*24+y*8.4)*.04+sin(x*47+y*14.3)*.027+sin(x*9+y*3.1)*.056
 const l=1+shaft
 r*=l;g*=l;b*=l
 }
 const factor=(1-d)*(.94+warm*.105)
 let nr=r*factor+warm*11+scatter*170,ng=g*factor+warm*5+scatter*146,nb=b*factor+10*d+scatter*124
 pixels[i]=pack(rgb(nr,ng,nb))
 }
}
