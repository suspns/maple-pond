// Dimensions are in pond units. y is up; a box is anchored at its lower centre.
const {sin,cos,abs,min,max,floor,hypot,pow,PI,sqrt}=Math, tau=PI*2
let seed=583
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const R=(a,b)=>a+(b-a)*rand(), pick=a=>a[floor(rand()*a.length)],clamp=(v,a=0,b=1)=>min(b,max(a,v))
const rgb=(r,g,b)=>(clamp(r,0,255)|0)<<16|(clamp(g,0,255)|0)<<8|(clamp(b,0,255)|0)
const tint=(c,f)=>rgb((c>>16)*f,((c>>8)&255)*f,(c&255)*f)
const mix=(a,b,f)=>rgb((a>>16)*(1-f)+(b>>16)*f,((a>>8)&255)*(1-f)+((b>>8)&255)*f,(a&255)*(1-f)+(b&255)*f)
let world=[],falls=[],lights=[],pads=[],foam=[],plants=[],deep=[]
function box(x,y,z,w,h,d,c,mode=0,angle=0){world.push([x,y,z,w,h,d,c,mode,angle])}
function block(x,y,z,s,c){box(x,y,z,s,s,s,c)}
const rock=[0x68757a,0x707977,0x515e69,0x637282,0x748080,0x53596a],grass=[0x7d9c34,0x6ca637,0x98b83e,0x578c31,0x78a537],wood=0x613126,red=0xb93b1a,ink=0x273040
function tuft(x,y,z,size=1){
 for(let i=0;i<5;i++)box(x+R(-.18,.18),y,z+R(-.18,.18),.087*size,R(.15,.55)*size,.089*size,pick([0xa8d642,0x68ac2c,0x5e9825,0xc3dc46]))
}
function pine(x,y,z,s){
 const c=pick([0x194c3a,0x25654a,0x33624b,0x355e4b,0x3c644b,0x185443])
 box(x,y,z,s*.5,s*4,s*.5,wood)
 for(let i=0;i<7;i++){
 let w=s*(3.6-i*.47)*(i%2?.87:1)
 box(x,y+s*(1.52+i*.86),z,w,s*1.27,w,tint(c,.77+i*.055))
 if(i<5)box(x,y+s*(1.62+i*.86),z,w*1.18,s*.84,w*.64,tint(c,.94+i*.028))
 }
}
function bush(x,y,z,s){
 const col=pick([0x4b831e,0x5d8c2a,0x368135,0x648722,0x42702b])
 for(let j=0;j<10;j++)block(x+R(-.65,.65)*s,y+R(-.2,.48)*s,z+R(-.65,.65)*s,R(.55,1.1)*s,tint(col,R(.83,1.12)))
}
function maple(x,y,z,s){
 const B=(a,b,c,w,h,d,color)=>box(x+a*s,y+b*s,z+c*s,w*s,h*s,d*s,color)
 for(let i=0;i<9;i++){
 let w=1.38-i*.075
 B(.12*i-.5*sin(i*.55),i*.68,0,w,.89,w,tint(0x57312b,R(.83,1.12)))
 }
 for(let side of [-1,1])for(let j=0;j<8;j++)B(.1+side*j*.54,2.05+j*.45+(side<0?.5:0),.15*j,1,.77,.78,0x532b26)
 for(let j=0;j<6;j++)B(.38+j*.39,3.3+j*.32,-j*.45,.65,.8,1,0x592c23)
 for(let [a,b,c,k] of [[-4.6,6,1,2.35],[-2.5,7.7,-1,2.8],[.4,6.9,-1.6,3.2],[3.45,6,.4,2.55],[4.7,5.35,1.5,1.56],[1.9,8.48,.2,2.16],[-.4,9.6,0,2.1],[-1.7,6.6,2,2.42],[.83,6.3,2.5,1.6]]){
 let col=pick([0xff5c19,0xfa4717,0xfa4612,0xff7811,0xf95610])
 for(let i=0;i<84;i++){
 const t=R(0,tau),r=sqrt(rand()),h=R(-1,1)*(1.15-r*.6),q=R(.35,1.28)
 B(a+cos(t)*k*r,b+h*k*.77,c+sin(t)*k*r,q,q*.87,q,h>.24?mix(col,0xffbd13,h*.94):mix(col,0xbf1623,-min(0,h)*.75))
 }
 }
}
function lantern(x,y,z,s){
 const B=(w,h,k,c)=>box(x,y+k*s,z,w*s,h*s,w*s,c)
 B(1,.25,0,0x697179);B(.49,.95,.23,0x59616b);B(.94,.19,1.12,0x78848a)
 box(x,y+1.31*s,z,.67*s,.65*s,.67*s,0xffca59,2)
 for(let a of [-1,1])for(let b of [-1,1])box(x+a*.36*s,y+s*1.3,z+b*.36*s,.11*s,.72*s,.11*s,ink)
 B(1.24,.17,1.96,ink);B(.92,.19,2.13,0x484f59);B(.62,.19,2.32,0x697070);B(.27,.28,2.51,ink)
 lights.push([x,y+1.6*s,z,s])
}
function temple(x,y,z){
 box(x,y-.55,z,7,.62,6,0x696775)
 for(let i=0;i<3;i++){
 let w=7-i*1.28,k=y+i*2.52
 box(x,k,z,w-.5,.22,w-.5,0x6f211c)
 box(x,k+.22,z,w-2.05,1.88,w-2.1,0xfbe2ae)
 for(let j=-2;j<=2;j++){
 let a=j*(w-1.35)/4
 for(let b of [-1,1]){
 box(x+a,k+.15,z+b*(w-1.27)/2,.24,2.04,.24,red)
 box(x+b*(w-1.27)/2,k+.15,z+a,.24,2.04,.24,red)
 if(j<2)box(x+a+(w-1.35)/8,k+.71,z+b*(w-2.05)/2,(w-1.35)/8,1,.16,0x58292a)
 }}
 for(let m of [.38,.79,1.81])box(x,k+m,z,w-.46,.11,w-.46,red)
 for(let a of [-1,1])for(let b of [-1,1])box(x+a*(w-.55)*.5,k+.1,z+b*(w-.55)*.5,.16,.91,.16,red)
 for(let j=0;j<6;j++){
 const d=(w+1.45)*(1-j*(i==2?.142:.095))
 box(x,k+1.97+j*.17,z,d,.2,d,j==0?0xad3017:j%2?0x324359:0x253044)
 if(j<3)for(let a of [-1,1])for(let b of [-1,1])box(x+a*((w+1.45)*.5-.62+j*.21),k+2.08+j*.15,z+b*((w+1.45)*.5-.62+j*.21),1.25-.3*j,.19,1.25-.3*j,0x303c4b)
 }
 }
 for(let j=0;j<8;j++)box(x,y+7.95+j*.24,z,j%2?.17:.46,.25,j%2?.17:.46,0xd59b39)
}
function bridge(){
 for(let j=-14;j<=14;j++){
 const x=-2.9+j*.39,y=.64+1.04*(1-(j/14)**2)
 box(x,y,-9.6,.391,.2,2.4,0x984028)
 for(let z of [-10.73,-8.47]){
 box(x,y-.32,z,.4,.48,.23,0xc82715)
 for(let h of [.55,1.12])box(x,y+h,z,.41,.15,.17,red)
 if(j%3==0){box(x,y,z,.19,1.4,.19,red);box(x,y+1.39,z,.22,.13,.22,ink);block(x,y+1.51,z,.145,0xffb436)}
 if(j%6==0)box(x,-.8,z,.32,y+.65,.37,wood)
 }}
}
function lotus(x,z,s,flower){
 box(x,.036,z,s*1.86,.085,s*1.3,pick([0x5c9627,0x6d9f2d,0x4f8126]))
 box(x,.04,z,s*1.24,.09,s*1.84,0x72ac29)
 if(!flower)return
 for(let j=0;j<8;j++){
 let a=j*tau/8
 box(x+s*.42*cos(a),.12,z+s*.42*sin(a),s*.44,s*.27,s*.44,0xf64282)
 box(x+s*.27*cos(a),.12,z+s*.27*sin(a),s*.3,s*.49,s*.3,0xff93b9)
 }
 block(x,.12+s*.3,z,s*.3,0xffc333)
}
function garden(){
 seed=12394
 for(let i=0;i<38;i++){
 let x=R(-104,104),z=R(-102,-56),h=R(7,18)
 for(let j=0;j<8;j++)box(x,-5+j*h/8,z,34-j*4,h/8+1,15,0x52769a,3)
 }
 for(let i=0;i<45;i++){
 let x=R(-95,95),y=R(14,29),z=R(-90,-42)
 for(let j=0;j<7;j++)box(x+R(-8,8),y,z+R(-4,4),R(5,13),R(1.5,6),6,0xfffef6,4)
 }
 for(let j=0;j<130;j++){
 let x=R(-48,48),z=R(-45,-23),y=R(1,5)
 box(x,-4,z,10,y+4,8,0x326253)
 pine(x,y,z,R(.62,2.04)*(abs(x)<11?.39:1))
 }
 for(let i=0;i<48;i++){
 let a=R(-2,2),x=sin(a)*R(15,23),z=-cos(a)*R(16,22)
 if(x>-6&&x<10&&z<0)continue
 pine(x,R(1.7,3.7),z,R(.81,1.57))
 }
 for(let i=-25;i<=25;i++)for(let j=-23;j<=14;j++){
 const r=hypot(i/12.65,(j-1)/12.4),creek=j<-7&&i>-8&&i<2
 if(r<1+R(-.055,.055)||(creek&&j>-16))continue
 let y=.5+floor((r-1)*6+R(-.18,.68))*.54
 y=clamp(y,.37,4.45)
 if(i>=0&&i<=8&&j<-12&&j>-20)y=3.08
 box(i,-3,j,1.03,y+3,1.03,pick(rock))
 box(i,y-.15,j,1.07,.24,1.05,pick(grass))
 if(rand()<.39)tuft(i,y+.09,j)
 if(rand()<.135&&r>1.19)bush(i,y,j,R(.58,1.61))
 if(r<1.12&&rand()<.63)block(i*.946,-.56,j*.944,R(.91,1.47),pick(rock))
 }
 for(let i=0;i<72;i++){
 let x=R(5,13),z=R(-13,-7),h=4.3-abs(x-8)*.32-(z+10)*.51+R(-.6,.75)
 if(x>5.6&&x<10&&z>-9.45)continue
 box(x,-1,z,1.65,h+1,1.57,pick(rock))
 box(x,h,z,1.67,.17,1.61,pick(grass))
 if(rand()<.4)tuft(x,h+.1,z)
 }
 for(let i=0;i<16;i++){
 let x=6.1+i*.204,h=R(3.47,3.79),z=R(-8.55,-8.12)
 box(x,h-.25,z-1.95,.23,.25,4,0x60dbf7,1)
 box(x,0,z,.222,h,.34,pick([0x35bad7,0x1c90ae,0x0f809a,0x3ab9ce]),1)
 falls.push([x,h,z+.19])
 }
 for(let i=0;i<80;i++)foam.push([R(5.85,9.67),R(-8.38,-7.21),R(.14,.48),R(0,tau)])
 temple(3.6,3.15,-16.6);bridge()
 maple(-10.23,.68,-2.3,.92)
 maple(19,2,-14,.48)
 maple(-9,2,-17,.55)
 lantern(-8.65,.51,-6.76,1.08);lantern(3.92,.62,-10.1,1.12)
 for(let side of [-1,1]){
 for(let j=0;j<30;j++){
 let z=R(4.8,14),x=side*(sqrt(max(0,166-(z-1)**2))*.8+R(.1,2.5)),y=R(.04,.86)
 box(x,-2,z,1.78,y+2,1.7,pick(rock));box(x,y,z,1.73,.19,1.72,pick(grass))
 tuft(x,y+.19,z,1.5)
 }
 for(let j=0;j<130;j++){
 let z=R(-6,13.4),x=side*(sqrt(max(0,140-(z-1)**2))*.83+R(-.45,1.54)),h=R(.55,1.91)
 box(x,-.3,z,.089,h,.09,pick([0x73992d,0x639527,0x91c73d]))
 if(rand()<.23)box(x,h-.35,z,.135,.53,.135,0x98421c)
 }
 }
 for(let [a,b] of [[-6,7.12],[-8.6,2],[6.9,5.5],[4.9,9.53],[8.2,-3.45],[-6.7,-4.6],[2,-6.65],[-3.4,11.1]]){
 for(let j=0;j<12;j++){
 let x=a+R(-1.7,1.7),z=b+R(-1.2,1.2),s=R(.18,.55)
 if(pads.some(p=>hypot(x-p[0],z-p[1])<(s+p[2])*.92))continue
 pads.push([x,z,s]);lotus(x,z,s,j==0||rand()<.26)
 }}
 for(let i=0;i<520;i++){
 let x=R(-14,14),z=R(-12,15),s=R(.8,2.3)
 box(x,-6,z,s,R(1.25,2.03),s,pick([0x467472,0x688682,0x3f6167,0x837e57]))
 if(rand()<.21)for(let j=0;j<6;j++)box(x+R(-.44,.44),-4.35,z+R(-.4,.4),.11,R(.65,2.44),.12,pick([0x438539,0x83ac35,0x52bb68]))
 }
 box(0,-5,0,40,.1,38,0x758577)
 // Build up the banks with broken stone, flowering herbs and low foliage.
 for(let j=0;j<184;j++){
 let a=R(-2.64,2.64),x=sin(a)*R(10.42,12.3),z=1-cos(a)*R(10.6,12.3)
 if(z< -6.4&&x>-8.3&&x<9.3)continue
 let s=R(.46,1.52)
 box(x,-.6,z,s,s*R(.74,1.3),s,pick(rock))
 if(rand()<.43)tuft(x,.44,z,1.4)
 }
 for(let j=0;j<44;j++){
 let x=R(4.4,11.7),z=R(-8,-6.3)
 if(x>5.68&&x<9.64)continue
 block(x,-.44,z,R(.66,1.53),pick(rock))
 }
 for(let s of [-1,1])for(let j=0;j<48;j++){
 let z=R(-6,12),x=s*(sqrt(max(0,134-(z-1)**2))*.94+R(-.4,.85)),y=R(.74,1.54)
 box(x,0,z,.08,y,.08,0x57982e)
 let col=pick([0xffb213,0xf95643,0xffe693,0xfff5dc])
 box(x,y,z,.3,.11,.12,col);box(x,y,z,.12,.11,.3,col);block(x,y+.098,z,.13,0xff9e13)
 }
 for(let j=0;j<80;j++){
 let x=R(-12,12),z=R(-11,9),y=R(-4.4,-3.8)
 if(abs(x)<5&&z>4)continue
 let s=R(.6,2)
 box(x,-5,z,s,s,s,pick(rock))
 for(let i=0;i<4;i++){
 let h=R(.4,1.65),p=x+R(-.65,.65)
 box(p,y,z,.12,h,.12,0x3f9d64)
 for(let k=1;k<5;k++)box(p+(k%2?.105:-.105),y+h*k*.19,z,.28,.16,.12,pick([0x58bd56,0x7eaa47,0x29985e]))
 }
 }
}
garden()
seed=176
for(let j=0;j<44;j++){
 const x=R(-20,20),z=R(-22,-14)
 if(x<9&&x>-1)continue
 pine(x,1.8,z,R(.54,1.19))
}
for(let side of [-1,1]){
 for(let i=0;i<45;i++){
 let z=R(-9,10),x=side*R(11.1,16.6)
 bush(x,R(.1,1.6),z,R(.57,1.48))
 }
 for(let i=0;i<90;i++){
 let z=R(5,10.85),x=side*(sqrt(145-(z-1)**2)*.89-R(.38,1.1)),h=R(.3,1.48)
 if(x*side<3.5)continue
 box(x,0,z,.096,h,.091,pick([0x779938,0x669534,0x89b443,0x54873c]))
 if(rand()<.19)box(x,h-.03,z,.149,.42,.145,0x8a431d)
 }
 for(let i=0;i<145;i++){
 let z=R(-7,10.5),x=side*(sqrt(145-(z-1)**2)*.92+R(-.92,.25))
 tuft(x,.13,z,R(.84,1.62))
 }
 for(let i=0;i<28;i++){
 let z=R(8.2,11.1),x=side*(sqrt(147-(z-1)**2)*.89-R(.02,.85))
 let y=R(-.43,.38),s=R(.52,1.25)
 box(x,-.64,z,s,.64+y,s,pick(rock))
 box(x,y,z,s,.14,s,pick(grass))
 tuft(x,y+.12,z,1.38)
 }
}
for(let j=0;j<46;j++){
 let x=R(4.6,11),z=R(-8.45,-7.34)
 if(x>5.7&&x<9.7)continue
 tuft(x,.54,z,R(.7,1.4))
}
for(let j=0;j<80;j++){
 let x=R(-10,10),z=R(-7,9),s=R(.1,.3)
 if((abs(x)<5&&rand()<.95)||hypot(x,z)>10)continue
 lotus(x,z,s,false)
}
// A pair of floating gardens frames the near edge of the water.
for(let side of [-1,1]){
 for(let i=0;i<28;i++){
 let x=side*R(3.65,7.1),z=R(10.7,12.5),s=R(.38,1.31),y=R(.11,.59)
 box(x,-.8,z,s,.8+y,s,pick(rock));box(x,y,z,s,.135,s,pick(grass))
 tuft(x,y+.125,z,1.2)
 }
 for(let i=0;i<28;i++){
 let x=side*R(3.86,7.8),z=R(9.28,11.7),h=R(.42,1.68)
 box(x,0,z,.073,h,.073,pick([0x83a630,0x53852b,0x648f26]))
 if(rand()<.3)box(x,h,z,.112,.36,.124,0x733917)
 }
}
function frog(x,z,s){
 lotus(x,z,.61*s,false)
 box(x,.14,z,.56*s,.26*s,.57*s,0x67a52d)
 box(x,.27,z+.16,.69*s,.25*s,.41*s,0x9bc932)
 for(let k of [-1,1]){
 box(x+.22*k*s,.48,z+.24,.18*s,.15,.16,0xaddb51)
 box(x+.22*k*s,.49,z+.32,.095,.104,.06,0x213315)
 box(x+.3*k*s,.13,z-.05,.23,.14,.39,0x4d9126)
 }
}
frog(-5.47,4.11,1.04);frog(6.48,1.52,1.08)
