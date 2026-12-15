// Generate the complete cels once using Node and @napi-rs/canvas. No rig textures
// or source images. All dimensions below are in 3 drawing units per game unit.
'use strict';
const {createCanvas,Path2D}=require('@napi-rs/canvas');
const fs=require('node:fs');
const {PI,sin,cos,sqrt,hypot,min,max,atan2}=Math,TAU=2*PI;
const stride=144, count=24, dist=3*stride/count, W=480,H=396,ax=264,ay=378;
const ink='#201824',edge='#301e2d',shine='#ffddb4',hot='#ffbb86',gold='#f2ba6b';
let g,w,f,t,step,h,lean,twist,bob,dart,night,big,clothes;
const at=(x,y,a,fn)=>{g.save();g.translate(x,y);g.rotate(a);fn();g.restore()};
const xy=(point)=>point.join(' ');
const grad=(x,y,u,v,...colors)=>{
 const a=g.createLinearGradient(x,y,u,v);
 colors.forEach((c,i)=>a.addColorStop(i/(colors.length-1),c));return a
};
function path(s,c=null,st=null,l=1.8){
 const p=new Path2D(s);
 if(c){g.fillStyle=c;g.fill(p)}
 if(st){g.lineWidth=l;g.strokeStyle=st;g.stroke(p)}
 return p
}
function draw(s,c,st=ink,l=2.35){return path(s,c,st,l)}
function line(s,c,l=1.5){path(s,null,c,l)}
function dot(x,y,r,c,ry=r,a=0){g.beginPath();g.ellipse(x,y,r,ry,a,0,TAU);g.fillStyle=c;g.fill()}
function clip(p,fn){g.save();g.clip(p);fn();g.restore()}
function rot(p,a){return [p[0]*cos(a)-p[1]*sin(a),p[1]*cos(a)+p[0]*sin(a)]}
function add(a,b){return [a[0]+b[0],a[1]+b[1]]}
function stretch(a,b,z){return [a[0]+(b[0]-a[0])*z,a[1]+(b[1]-a[1])*z]}
function arc(q,list){
 let k=1;while(k+1<list.length&&q>list[k][0]) k++;
 const a=list[k-1],b=list[k],len=b[0]-a[0],u=(q-a[0])/len;
 return [1,2,3].map(i=>a[i]+(b[i]-a[i])*u*u*(3-2*u)+len*u*(1-u)*((1-u)*a[i+3]-u*b[i+3]))
}
// A full step has 7 intervals of support followed by flight. Roll the ankle
// around a planted ball of the foot, then follow a periodic heel recovery.
function foot(i){
 if(i<=7){
  let u=max(0,(i-4)/3),a=.57*u*u;
  let [x,y]=rot([36,22],a);
  return [60-i*dist+36-x,-y,a]
 }
 let [x,y]=rot([36,22],.57);
 return arc(i,[
  [7,-30-x,-y,.57,-8,-x*.38,.38],
  [9,-94,-61,1.16,-17,-13,.18],
  [11,-112,-84,1.48,0,-8,.07],
  [13,-87,-95,1.43,22,-1,-.09],
  [15,-33,-89,1.16,26,6,-.18],
  [17,17,-77,.75,26,4,-.27],
  [19,66,-69,.16,22,6,-.30],
  [21,95,-54,-.29,1,12,-.08],
  [23,78,-29,-.18,-17,10,.18],
  [24,60,-22,0,-dist,0,.08]
 ])
}
function knee(a,b,l1,l2,side=1){
 const dx=b[0]-a[0],dy=b[1]-a[1],d=max(.1,hypot(dx,dy));
 const m=(l1*l1-l2*l2+d*d)/2/d, bend=side*sqrt(max(0,l1*l1-m*m));
 return [a[0]+(dx*m+dy*bend)/d,a[1]+(dy*m-dx*bend)/d]
}
function legData(near){
 const phase=(f+(near?0:12))%24;
 let [x,y,a]=foot(phase),ankle=[x,y],hip=[(near?-1:1)*(4-5*cos(t+.55)), -h+(near?1:-1)*1.6*sin(t)];
 let k=knee(hip,ankle,75,77);
 return {near,hip,k,ankle,a,phase}
}
function setup(weapon,frame){
 w=weapon;f=frame;t=TAU*f/24;step=t*2;twist=cos(t+.35);bob=cos(step-1.55);
 dart=w===3;big=w===2;night=w===1;
 h=153-7.3*bob-(night?3:big?1:0);
 lean=(night?.455:big?.36:dart?.32:.345)+.024*sin(step-.8)+.016*twist;
 clothes=dart?['#201e27','#343032','#514d42','#686650','#888568','#aaa583']:['#251e28','#3b2c2e','#543e38','#725246','#906b56','#b38a6a']
}
// Each leg has a single outer contour through the folds at the knee.
function shoe(leg){
 const {ankle,a,near}=leg;
 at(...ankle,a,()=>{
  const light=near?'#e5dce1':'#a89eac',mid=near?'#8c7b8a':'#655566',rim=near?'#c4b1b8':'#8a7883';
  draw('M-14 -6 Q-7 -13 9 -10 L14 -14 22 -12 24 -5 34 1 Q46 3 47 13 L46 16 40 20 31 21 -12 20 Q-19 16 -17 9Z',
   grad(-7,-11,-3,20,mid,'#473744','#302936'));
  draw('M-17 10 L-9 11 Q0 11 8 14 L21 15 Q36 16 47 10 L48 16 Q47 19 36 21.8 L15 21.8 8 20 3 22 -15 22 Q-19 19 -17 10Z',grad(-17,12,45,19,'#554452',rim,'#55404c',light),'#211a24',1.85);
  line('M-15 17 L-3 18 M15 19 L27 19 M33 19 L43 16',ink,1.2);
  draw('M-12 -3 L-16 -9 -10 -13 Q5 -7 13 -13 L16 -6 8 4 -3 5Z',grad(-10,-9,6,5,'#493c4e',mid,'#524656'),ink,1.6);
  draw('M-15 -1 Q-9 -5 -3 -1 L5 5 13 7 19 14 Q5 14 0 11 L-13 9Z',grad(-3,-2,-2,12,mid,'#443644'),ink,1.4);
  path('M-13 0 L-10 -1 -4 3 10 9 1 8 -5 6Z',light);
  draw('M23 13 Q28 3 37 2 Q45 3 46 10 Q38 15 23 13Z',grad(31,2,31,14,light,rim,mid),edge,1.45);
  line('M32 5 Q39 3 43 8 M-11 -10 L-6 -8',light,1.8);
  for(let j=0;j<4;j++){
   let x=12+j*4,y=-6+3*j;
   dot(x-2,y+2,2.2,ink);line('M'+(x-2)+' '+(y+2)+'l7 -4',j%2?rim:light,1.65)
  }
  path('M-16 11 L-8 12 0 17 -12 16Z','#322339a3');
  if(dart)path('M-8 -5 L3 -4 5 2 -4 1Z','#ad9eb2');
 })
}
function trousers(leg){
 const {hip,k,ankle,a,near}=leg;
 const ua=atan2(k[1]-hip[1],k[0]-hip[0])-PI/2;
 const va=atan2(ankle[1]-k[1],ankle[0]-k[0])-PI/2;
 let interior=(va-ua+TAU)%TAU;if(interior>PI)interior-=TAU;
 const T=(x,y)=>xy(add(hip,rot([x,y],ua)));
 const B=(x,y)=>xy(add(ankle,rot([x,y],va)));
 const K=(x,y)=>xy(add(k,rot([x,y],ua+interior*.5)));
 const tone=near?(dart?['#231f2c','#34303a','#47404a','#584f57','#766a70']:['#211b28','#332633','#4a3543','#624451','#82606b']):['#161421','#231c28','#302534','#44333e','#56414a'];
 const [d,s,m,l,lit]=tone;
 const skin=near?'#e5a086':'#ae716d';
 draw(`M${B(-12,-26)} L${B(11,-26)} ${B(10,1)} ${B(-11,1)}Z`,dart?s:skin);
 shoe(leg);
 const cuff=dart?14:19;
 const outer=`M${T(-27,-4)} Q${T(-31,6)} ${T(-26,22)}
 L${T(-28,29)} ${T(-22,44)}
 Q${T(-24,58)} ${K(-15,1)}
 Q${B(-24,-57)} ${B(-24,-49)}
 L${B(-28,-43)} Q${B(-27,-32)} ${B(-17,-cuff-2)}
 Q${B(-12,-cuff+4)} ${B(13,-cuff+2)}
 L${B(24,-cuff-6)} ${B(23,-cuff-10)} Q${B(30,-38)} ${B(22,-52)}
 L${B(25,-60)} ${B(22,-68)}
 Q${K(28,0)} ${T(21,61)} L${T(25,56)}
 Q${T(31,19)} ${T(25,3)}
 Q${T(5,-23)} ${T(-27,-4)}Z`;
 const outline=draw(outer,grad(...add(hip,rot([-27,10],ua)),...add(hip,rot([26,10],ua)),s,m,l,m),ink,2.55);
 clip(outline,()=>{
  path(`M${T(-31,-6)}L${T(-14,18)} ${T(-18,26)} ${T(-10,40)} ${T(6,53)} ${T(-7,50)} ${K(-6,-4)} ${K(10,-3)} ${B(-6,-49)} ${B(4,-36)} ${B(-13,-17)} ${B(-36,-19)} ${B(-31,-70)} ${T(-42,49)}Z`,s);
  path(`M${T(-26,28)} Q${T(-13,58)} ${K(8,0)} L${K(-13,-7)} ${K(-20,14)} ${B(-9,-58)} ${B(-16,-41)} ${B(-32,-48)}Z`,d);
  path(`M${T(-11,19)} Q${T(1,41)} ${T(24,47)} L${T(11,39)} ${T(7,31)} ${T(17,38)} ${T(4,18)}Z`,s);
  path(`M${T(26,14)} Q${T(30,39)} ${T(18,54)} L${T(9,48)} ${T(20,48)} ${T(13,34)}Z`,l);
  path(`M${T(-5,39)} Q${T(16,52)} ${T(23,51)} L${T(4,49)}Z`,lit);
  path(`M${K(-10,-8)} Q${K(21,-3)} ${K(23,-16)} Q${K(20,2)} ${K(6,11)} L${K(10,2)} ${K(-2,2)}Z`,s);
  path(`M${K(20,-7)} Q${K(31,5)} ${B(13,-58)} L${K(17,1)} ${K(6,-2)}Z`,lit);
  path(`M${B(-26,-57)} Q${B(-7,-37)} ${B(22,-61)} L${B(13,-54)} ${B(25,-51)} L${B(3,-40)} ${B(10,-41)} Q${B(10,-32)} ${B(-11,-25)} L${B(-31,-35)}Z`,m);
  path(`M${B(-4,-56)} Q${B(6,-54)} ${B(17,-63)} L${B(13,-51)} ${B(-7,-41)} ${B(6,-43)} ${B(-5,-37)} ${B(-21,-39)}Z`,l);
  path(`M${B(-25,-47)} Q${B(-13,-30)} ${B(9,-39)} L${B(-8,-30)} ${B(-14,-31)} ${B(-7,-21)} ${B(17,-38)} ${B(14,-32)} ${B(29,-41)} ${B(28,-13)} ${B(-20,-10)}Z`,s);
  path(`M${B(22,-51)} Q${B(31,-32)} ${B(9,-26)} L${B(14,-34)} ${B(7,-33)} Q${B(21,-41)} ${B(22,-51)}`,l);
  line(`M${T(24,13)} Q${T(28,32)} ${T(23,43)} M${K(18,-4)} L${K(24,-8)} M${B(21,-40)} L${B(15,-35)}`,lit,1.75);
  line(`M${T(-18,8)} Q${T(-18,32)} ${T(-11,41)} L${K(-9,-6)} M${B(-16,-47)} L${B(-17,-37)}`,d,1.4)
 });
 at(...ankle,va,()=>{
  draw(`M-17 ${-cuff-6} q12 5 31 0 l-2 9 q-15 4 -26 -1Z`,grad(-16,0,13,0,d,s,m,s),ink,1.7);
  for(let i=-11;i<11;i+=5)line(`M${i} ${-cuff-3}l1 5`,d,1.3)
 });
 if(near)at(...hip,ua,()=>{
  draw('M-26 10 L-4 13 -6 46 Q-10 51 -28 47 L-29 34Z',grad(-28,20,-5,35,d,m,s),d,1.9);
  path('M-26 26 L-10 27 -11 44 -17 42 -19 30 -25 40Z',l);
  draw('M-27 11 L-4 13 -3 23 -13 26 -29 22Z',grad(-14,11,-14,25,l,s),d,1.8);
  line('M-25 13 L-7 15 M-12 30 L-13 41',lit,1.2);dot(-9,20,1.5,'#c9a27f')
 })
}
// The locks fan out behind the cap. A delayed travelling wave gives each tip
// a different velocity as the head settles after each contact.
function hair(){
 const dark=dart?'#321c2b':'#411931',deep=dart?'#552332':'#642236',base=dart?'#783544':'#9c3b52',mid=dart?'#944758':'#c05265',hi=dart?'#d47978':'#f68b8a';
 const lift=sin(step-.7),offset=sin(step-2.4);
 const lock=(x,y,n=0)=>xy([x,y+(x/-154)*(12*sin(step+x*.032+n)+4.5*cos(t+x*.021))+sin(step-.35)*x/19]);
 at(-27,-48,.03*twist,()=>{
  path(`M-2 -2 C-33 -54 ${lock(-55,-43)} ${lock(-71,-28)} Q${lock(-48,-40)} -20 -10Z`,deep);
  const p=draw(`M0 6 C-25 8 ${lock(-34,29)} ${lock(-82,25)} Q${lock(-80,34)} ${lock(-54,38)} Q${lock(-81,43)} ${lock(-97,30)} C${lock(-125,42)} ${lock(-124,57)} ${lock(-117,66)} Q${lock(-143,52)} ${lock(-124,26)} Q${lock(-150,30)} ${lock(-162,47)} Q${lock(-157,20)} ${lock(-129,10)} Q${lock(-162,13)} ${lock(-169,-7)} C${lock(-143,8)} ${lock(-116,-20)} ${lock(-95,-20)} Q${lock(-114,-20)} ${lock(-123,-34)} C${lock(-95,-21)} ${lock(-69,-37)} -36 -26 Q-15 -23 1 -5Z`,grad(-62,-34,-84,45,mid,base,deep,dark),'#321b2c',2.05);
  clip(p,()=>{
   path(`M2 2 C-41 -25 ${lock(-60,17)} ${lock(-96,7)} Q${lock(-86,15)} ${lock(-65,13)} C${lock(-90,29)} ${lock(-115,2)} ${lock(-137,46)} Q${lock(-114,13)} ${lock(-102,29)} L${lock(-89,55)} L4 9Z`,dark);
   path(`M-4 0 C${lock(-51,-17)} ${lock(-65,24)} ${lock(-105,5)} C${lock(-80,10)} ${lock(-52,-30)} -4 0`,base);
   path(`M-12 -7 C${lock(-49,-41)} ${lock(-80,11)} ${lock(-143,3)} Q${lock(-128,2)} ${lock(-109,-10)} L${lock(-128,-6)} Q${lock(-86,-23)} ${lock(-67,-15)} Q${lock(-38,-32)} -12 -7`,mid);
   path(`M-15 -7 C${lock(-55,-25)} ${lock(-84,23)} ${lock(-136,10)} Q${lock(-115,7)} ${lock(-103,1)} L${lock(-109,6)} Q${lock(-62,-18)} ${lock(-44,-15)}Z`,deep);
   path(`M-15 -14 Q${lock(-51,-31)} ${lock(-82,-20)} L${lock(-74,-24)} L${lock(-93,-24)} Q${lock(-58,-41)} -15 -14Z`,mid);
   line(`M-8 -5 Q${lock(-36,-31)} ${lock(-91,-10)} M${lock(-100,-6)} Q${lock(-136,9)} ${lock(-156,5)}`,hi,1.45);
   line(`M-1 3 Q${lock(-33,-3)} ${lock(-63,20)} M${lock(-110,21)} Q${lock(-147,41)} ${lock(-125,64)}`,base,2.3);
  });
  path(`M-6 0 C${lock(-47,-1)} ${lock(-54,61,.4)} ${lock(-115,49,.4)} Q${lock(-84,51,.4)} ${lock(-66,14)} Q-36 -11 -6 0`,deep);
  line(`M-15 -1 C${lock(-66,5)} ${lock(-64,42,.4)} ${lock(-101,46,.4)}`,base,1.5);
  line(`M-2 -8 C${lock(-72,-83,.4)} ${lock(-87,28,.3)} ${lock(-161,-27,.5)} M-12 -4 C${lock(-78,-37)} ${lock(-145,50,.35)} ${lock(-180,12,.35)}`,deep,1.55);
  line(`M-20 -12 Q${lock(-50,-45)} ${lock(-77,-27)} M${lock(-99,22)} Q${lock(-165,18,1)} ${lock(-154,57,1)}`,base,1.45);
  draw('M-9 -14 Q-14 -7 -13 4 L-5 13 7 9 9 -3 3 -15Z','#332738',ink,1.9);
  for(let j=0;j<3;j++)dot(-9+j*1.5,-6+j*6,2,shine,1.25,-.42)
 })
}
function head(){
 const cap=dart?['#28242c','#524d55','#827a7c','#b8aaa9']:['#211a28','#3c2939','#5e414e','#82616a'];
 draw('M-21 -11 Q-37 -25 -31 -50 Q-19 -71 15 -56 Q34 -51 30 -29 Q37 -11 26 -8 L18 -10 -16 -3Z',grad(-18,-41,9,-12,'#91384b','#481e30','#241629'));
 draw('M-12 -25 L-14 -40 26 -40 Q32 -31 29 -23 L33 -16 29 -14 28 -8 21 2 Q14 3 1 -4 L-5 -2 -15 -15Z',grad(14,-33,14,3,'#ba6260','#ffba97','#ffe4c5'),'#442331',1.8);
 path('M-11 -23 L-6 -38 26 -39 30 -27 21 -28 11 -33 5 -23 5 -17 0 -11 8 -2 -3 -6Z','#bc6264');
 path('M27 -23 L29 -19 31 -17 27 -17Z','#ffead2');
 line('M24 -9 L28 -10 M23 -7 L25 -7','#8f434e',1.22);
 draw('M8 -21 Q12 -26 22 -25 L22 -23 Q21 -13 15 -15 L11 -17Z','#fff0d8','#783c43',.9);
 dot(18,-20,3.55,'#27182b',5.1,.18);dot(18,-18.5,2.45,dart?'#d77850':night?'#b77deb':'#49bfc2',2.5);dot(19,-22,1.45,'#fffbe4');dot(16.2,-17,1,'#fff6da');
 path('M6 -25 L12 -25 Q16 -29 24 -25 L20 -24 Q13 -24 12 -19Z','#251521');
 line('M11 -30 L22 -27','#451d2c',1.95);line('M12 -13 L14 -14 M15 -12 L17 -13','#df8278',1);
 draw('M-3 -29 Q-12 -32 -11 -20 Q-7 -11 -1 -15Z','#e88d7a',edge,1.3);line('M-8 -24 Q-6 -27 -4 -21 L-6 -20','#a34d54',1.2);
 dot(-6,-14,2.9,ink);dot(-6,-14,1.9,shine);
 draw('M-26 -42 Q-34 -22 -17 -12 L-23 -13 Q-20 -5 -5 -5 Q-12 -12 -9 -20 Q-4 -32 5 -27 L-1 -15 16 -34 Q22 -28 27 -25 L25 -33 Q34 -20 31 -13 Q43 -23 34 -43Z',grad(3,-41,9,-6,'#441c31','#85344a','#3c2031'),edge,1.6);
 path('M-26 -31 Q-24 -21 -16 -18 L-18 -23 -12 -20 -8 -29 -1 -33 -17 -30 -14 -35Z','#ab4959');
 line('M-19 -29 Q-15 -29 -11 -33 M1 -25 L7 -31 M28 -31 Q34 -26 33 -23','#d4666b',1.5);
 path('M-29 -37 Q-9 -48 33 -39 L38 -31 Q8 -34 -21 -27Z','#220f24a8');
 draw('M-32 -31 Q-40 -52 -24 -65 Q-11 -76 9 -71 Q27 -68 33 -48 L36 -40 Q20 -44 4 -40 Q-23 -34 -32 -31Z',grad(-24,-27,0,-73,...cap),ink,2.15);
 path('M-31 -36 Q-32 -52 -24 -59 Q-23 -51 -19 -48 L-16 -51 -14 -41 13 -44Z',cap[1]);
 line('M-12 -39 Q-23 -59 -4 -71 M13 -43 Q11 -63 0 -71',cap[0],1.35);
 line('M-10 -41 Q-19 -56 -7 -66 M16 -44 Q14 -59 5 -67',cap[3],1.12);
 line('M-29 -57 Q-15 -75 8 -70 M14 -67 Q25 -62 28 -54',dart?'#d7cbca':'#b1807a',1.55);
 dot(-1,-71.5,4,cap[1],2.25);dot(-2,-72.3,2.4,cap[3],1);
 dot(-23,-49,2,ink);dot(-23,-50,1,cap[3]);dot(1,-55,1.5,cap[0]);
 path('M13 -58 L19 -55 22 -59 23 -54 28 -53 24 -51 28 -46 21 -49 16 -46 18 -51 13 -52 18 -53Z','#fff3e1');
 draw('M-1 -38 Q12 -49 33 -44 Q56 -39 51 -33 Q45 -27 28 -32 Q17 -37 -1 -38Z',grad(23,-44,23,-31,cap[2],cap[1],cap[0]),ink,1.9);
 line('M5 -39 Q32 -43 49 -35',dart?'#ece0d5':'#ad8580',1.6);
 line('M13 -38 Q30 -36 34 -34',cap[3],1);
}
function torso(){
 const [d,s,m,l,lit,rim]=clothes;
 draw('M-24 -13 Q-19 -36 -27 -70 L-13 -87 -8 -113 11 -118 12 -93 Q25 -88 35 -66 L23 -47 18 -39 23 -16Z',grad(0,-76,0,-9,'#ba6662','#e79474','#ffceb0','#c26b67'));
 path('M-6 -98 Q2 -86 14 -86 L6 -79 -6 -81 -9 -67 -18 -84Z','#a1484e');
 path('M-12 -44 Q3 -43 19 -47 L14 -38 10 -29 14 -19 -7 -17Z','#ffdfbe');
 path('M0 -42 L9 -43 6 -31 8 -21 4 -24 3 -31Z','#d9866a');line('M10 -26 L11 -23','#944854',1.5);
 draw('M-18 -77 Q1 -78 17 -64 L27 -76 Q43 -64 29 -48 Q14 -40 -18 -44Z',grad(0,-77,3,-42,'#281d29','#634251','#241d2a'));
 path('M-12 -67 Q4 -62 15 -62 L9 -57 1 -58Z M21 -60 L29 -68 32 -64Z','#865f6b');
 line('M-14 -50 Q11 -42 17 -52 Q22 -45 29 -50','#17141f',2);
 draw('M8 -93 Q28 -94 33 -83 L41 -59 33 -39 21 -34 28 -51 Q37 -61 21 -78Z',grad(20,-85,34,-57,m,l,s),ink,2);
 path('M16 -87 L25 -83 31 -68 29 -80 26 -88Z',lit);
 draw('M-36 -75 L-38 -47 -43 -35 -37 -28 -15 -30 -5 -42 1 -66 9 -77 -8 -94Z',grad(-38,-60,0,-54,d,m,l,s));
 path('M-12 -71 L-14 -51 -27 -38 -19 -40 -26 -32 -13 -34 -8 -51Z',d);
 line('M-18 -31 L-7 -47 1 -67 8 -77',lit,1.9);
 line('M-36 -34 L-29 -36 M-9 -42 L-6 -49',rim,1.65);
 draw('M-38 -75 Q-54 -85 -46 -94 L-39 -95 Q-30 -110 -13 -100 Q-4 -95 9 -83 L7 -75 Q-15 -87 -38 -75Z',grad(-22,-103,-19,-76,l,m,s,d));
 path('M-43 -89 Q-28 -102 -10 -91 L-16 -95 -7 -92 3 -82 Q-21 -93 -43 -89Z',lit);
 line('M-41 -93 Q-28 -105 -15 -99 M-32 -82 Q-11 -86 2 -79',rim,1.55);
 line('M5 -79 Q0 -66 -12 -58',d,2.5);dot(-12,-58,1.6,shine)
}
function belt(){
 const lift=sin(step-1.6),loose=cos(step+.1);
 at(0,-h,.18+.05*sin(t),()=>{
  draw('M-27 -17 L23 -18 27 -3 20 6 2 13 -24 5 -32 1Z',grad(-3,-18,-6,6,'#271928','#483443','#382736'),ink,1.8);
  path('M-20 -1 L8 5 13 -6 12 6 22 3 13 14 2 10Z','#211725');
  draw('M-30 -20 Q-8 -16 22 -21 L26 -11 Q-3 -6 -32 -11Z','#332332',ink,2);
  line('M-29 -18 Q-8 -14 20 -19','#946865',1.3);
  for(let j=-25;j<15;j+=8)dot(j,-14,1,'#cc9872');
  draw('M12 -21 L24 -22 25 -11 12 -10Z',grad(12,-20,23,-11,'#d9b486','#7d6860','#e8c393'),ink,1.3);
  path('M15 -18 L22 -19 22 -14 15 -13Z',ink);
  draw('M-19 -19 L-10 -19 -10 -6 -20 -6Z','#342437',ink,1.7);dot(-15,-11,1.6,shine);
  draw(`M-11 -7 Q-42 ${3+lift*9} -80 ${13+loose*9} L-72 ${5+loose*9} -80 ${3+loose*9} Q-54 ${4+lift*8} -14 -12Z`,grad(-77,3,-10,-5,'#78446e','#61305b','#34233e'),ink,1.6);
  draw(`M-14 -7 Q-34 ${14+lift*7} -57 ${28+loose*7} L-64 ${16+loose*7} Q-41 ${6+lift*7} -24 -8Z`,grad(-55,12,-16,-7,dart?'#69518b':'#883965','#422238','#99486d'),ink,1.6);
  line(`M-21 -5 Q-45 ${15+lift*6} -58 ${22+loose*7}`,'#c67080',1.3);
  dot(-27,1,1.6,gold);dot(-34,5+lift*2,1.3,gold)
 })
}
function armData(near){
 let sh=add([0,-h],rot([near?-15-6*twist:19+5*twist,near?-72:-69],lean));
 const swing=cos(t+.04)*(near?1:-1);
 let el,hand,ang;
 if(big){
  const pommel=[-11-5*twist,-h-13+3*sin(step+.65)],angle=-.28+.047*cos(step+.6)+.045*twist;
  hand=add(pommel,rot([near?0:35,0],angle));
  el=knee(sh,hand,45,43,near?-1:1);ang=angle
 }else{
  let a=.42+.91*swing,b=-1.33+1.02*swing;
  if(near&&!dart){
   a=(night?1.05:.94)+.43*swing;
   b=(night?.36:.11)+.64*cos(t-.14)
  }
  if(!near&&night){a=-.19+.36*swing;b=-1.93+.45*swing}
  if(!near&&!night){a=.18+.82*swing;b=-1.61+.72*cos(t+PI-.16)}
  if(dart&&near){a=.47+1.03*swing;b=-1.06+1.39*cos(t-.13)}
  el=add(sh,rot([0,46],a));hand=add(el,rot([0,47],b));
  ang=near?(dart?-.34+.26*swing:night?-.5+.12*swing:-.285-.04*swing):.9+.10*swing
 }
 return {near,sh,el,hand,ang}
}
function sleeve(q){
 const {near,sh,el,hand}=q;
 const [d,s,m,l,lit,rim]=clothes;
 const theta=atan2(el[1]-sh[1],el[0]-sh[0])-PI/2,phi=atan2(hand[1]-el[1],hand[0]-el[0])-PI/2;
 at(...el,phi,()=>{
  let len=hypot(hand[1]-el[1],hand[0]-el[0]);
  draw(`M-10 -5 L11 -4 Q14 6 10 16 L8 ${len} -8 ${len} -10 20 Q-14 5 -10 -5Z`,grad(-10,10,9,6,...(near?['#c57364','#ffb693','#ffdfb7']:['#8f4c4d','#c47462','#efa486'])),edge,1.95);
  path('M-12 0 L9 -2 10 9 -3 12 -5 27 -10 19Z','#8938436e');
  draw(`M-10 ${len-24} Q-2 ${len-19} 10 ${len-23} L12 ${len-5} -10 ${len-4}Z`,grad(-8,22,10,26,'#271d2e','#534251','#271f2e'),ink,1.9);
  line(`M-6 ${len-20} L7 ${len-20} M-8 ${len-13} L9 ${len-11}`,'#91757c',1.5);
  dot(-4,len-15,1.2,gold)
 });
 at(...sh,theta,()=>{
  draw('M-17 4 Q-18 -12 -4 -16 Q12 -19 17 -3 L17 8 21 17 18 24 22 32 20 43 Q12 52 -18 46 L-22 37 -19 29 -21 22 -17 16Z',grad(-21,0,19,0,s,m,l,lit,m),ink,2.4);
  path('M-17 -4 L-9 -12 -9 5 -2 17 -13 10 -8 21 -16 28 -7 24 14 25 -10 31 -18 35 -19 24 -16 18Z',s);
  path('M-14 27 Q1 30 14 23 L11 17 19 19 15 23 19 28 14 32 17 33 2 35 -8 32 8 32Z',m);
  path('M-10 -10 Q5 -20 14 -5 L13 6 9 -4 6 3 7 -6Z',lit);
  line('M-6 -12 Q6 -16 12 -7 M16 12 L18 18 M10 25 L16 22',rim,1.5);
  draw('M-20 37 Q-12 28 4 31 Q19 32 21 42 L18 48 Q4 41 -14 50 Q-21 47 -20 37Z',grad(0,31,0,49,lit,m,s,d),ink,2.1);
  line('M-16 39 Q-2 31 13 38',lit,2.1);
  line('M-10 47 Q2 42 14 46',d,2.2);
  if(near){
   at(1,12,-theta+twist*.24,()=>{
    for(let j=0;j<6;j++){let a=TAU*j/6;dot(6.25*cos(a),6.25*sin(a),3,'#f5dcb8',1.45,a)}
    dot(0,0,1.9,'#fff3d3')
   })
  }else path('M-17 4 L-7 23 1 32 -6 46 -16 47 -21 36 -18 22Z','#20172484')
 })
}
function knuckles(q){
 const {hand,el,near}=q;
 let angle=big?q.ang:(night||!dart&&near?q.ang:atan2(hand[1]-el[1],hand[0]-el[0])-PI/2);
 at(...hand,angle,()=>{
  draw('M-12 -5 Q-10 -12 -1 -11 L8 -11 14 -4 14 6 9 11 -7 12 -14 5Z',grad(-10,-9,12,8,'#634956','#302234','#221926'),ink,2.3);
  path('M-10 -5 L-4 -9 5 -9 -2 -5 -4 0 -10 -1Z','#765664');
  let skin=near?'#ffc097':'#dc946f';
  for(let i=0;i<4;i++)at(-7+i*5,7-(i-1.5)**2*.8,-.17,()=>{
   draw('M-1 0 Q2 -3 3 0 L3 4 Q2 7 -1 5 L-2 2Z',skin,edge,1.25)
  });
  draw('M5 -6 Q11 -8 14 -3 L12 4 Q9 6 7 1 L4 -2Z','#503947',ink,1.4);
  line('M9 -4 L11 -3 M-7 2 L-4 0','#997079',1.35)
 })
}
function grip(x0,x1){
 draw(`M${x0} -5 H${x1} V5 H${x0}Z`,grad(0,-5,0,5,'#87555a','#422237','#2b1a2b'),ink,1.95);
 for(let x=x0+4;x<x1-2;x+=7)path(`M${x} -3 l3 3 -3 3 -3 -3Z`,x%2?'#df976d':'#c98869');
 draw(`M${x1-5} -6 h6 v12 h-6Z`,grad(0,-6,0,6,gold,'#966040',shine),ink,1.5)
}
function blade(q){
 const {hand,ang,near}=q;
 at(...hand,ang,()=>{
  if(big){
   grip(-26,59);
   draw('M-26 -12 Q-129 -13 -213 -19 Q-206 -3 -179 1 Q-109 11 -26 11Z',grad(-112,-17,-114,10,'#191a29','#423a49','#282330','#161a27'),ink,2.8);
   path('M-211 -17 Q-180 -1 -117 1 L-33 5 -27 11 Q-107 11 -180 2 Q-206 -1 -211 -17Z',grad(-206,0,-27,3,'#ffe9bc','#9895a4','#e8decf','#ab9e97'));
   line('M-202 -14 Q-117 -9 -31 -9','#af8777',1.65);
   line('M-61 -3 L-93 -5 -121 -4 M-79 -2 L-91 -3 M-149 -9 L-172 -11','#82737c',1.3);
   for(let j=0;j<3;j++)path(`M${-41-j*8} -7 l4 4 -4 4 -4 -4Z`,'#d9aa71');
   draw('M-31 -12 L-25 -17 -22 -23 -18 -21 -19 -13 -16 -8 -18 13 -21 23 -26 22 -26 15 -32 12Z',grad(-26,-18,-20,21,shine,'#82503a','#dea35e','#573a34',gold),ink,2.1);
   line('M-25 -12 L-25 11 M-22 -16 L-21 -8',shine,1.8);
   draw('M-29 0 L-24 -6 -18 0 -24 6Z','#5a273b',gold,1.5)
  }else if(night){
   if(!near)g.scale(-1,1);
   grip(-20,24);
   draw('M-18 -6 L-38 -8 Q-60 -8 -88 1 Q-54 7 -40 8 L-18 5Z',grad(-46,-8,-46,8,'#c3a2cc','#674c72','#352a48','#eddae4'),ink,2.1);
   path('M-85 1 L-36 1 -22 5 -41 7Z','#e3d5ed');
   line('M-70 -1 L-39 -6 -26 -5','#d898e1',1.5);
   draw('M-24 -6 L-19 -13 -15 -13 -16 -3 -14 13 -20 12 -22 6Z',grad(-20,-9,-20,9,shine,'#91543e',gold),ink,1.8);
   dot(-20,0,3,'#9360aa');dot(-20,-1,1.45,'#f6c5ed')
  }else if(!dart){
   grip(-20,26);
   draw('M-18 -6 Q-81 -5 -132 -12 Q-130 -7 -116 -3 Q-89 4 -19 6Z',grad(-90,-10,-91,6,'#664454','#473044','#99747b','#f8d4c3'),ink,2.25);
   path('M-130 -11 Q-106 -2 -20 2 L-21 5 Q-117 2 -130 -11Z','#f6e4cf');
   line('M-113 -8 L-62 -2 -30 -2','#b89597',1.6);
   draw('M-20 -14 Q-13 -12 -15 0 Q-12 13 -19 15 L-23 9 -21 3 -24 -5Z',grad(-16,-14,-22,14,gold,'#684535',shine),ink,1.8);
   path('M-32 -5 L-24 -5 -23 4 -31 4Z',gold);
   dot(-18,0,3,'#972f46');dot(-17,-1,1.4,hot)
  }else{
   for(let j=-1;j<=1;j++)at(-3,0,j*.27,()=>{
    draw('M-5 -2 L-21 -3 -29 -7 -62 0 -30 6 -21 2 -5 2Z',grad(-41,-6,-41,6,'#dab8de','#57445c','#9d92b0'),ink,1.8);
    path('M-58 0 L-30 -4 -25 0Z','#ecdded');
    line('M-25 -4 L-24 3',gold,2.25)
   })
  }
 })
}
function render(weapon,frame){
 setup(weapon,frame);
 let back=armData(false),front=armData(true);
 let hip=[0,-h],chin=add(hip,rot([5,-99],lean)),tilt=.015+.025*sin(step-.8)+.02*twist;
 at(...chin,tilt,hair);
 if(!big){sleeve(back);if(night)blade(back);knuckles(back)}
 trousers(legData(false));
 dot(-2,-h,29,'#2e2131',22);
 trousers(legData(true));at(...hip,lean,torso);belt();
 if(big)sleeve(back);
 at(...chin,tilt,head);
 sleeve(front);blade(front);
 if(big)knuckles(back);
 knuckles(front)
}

// From the repository root: node tools/draw-run87.cjs
// This build step uses @napi-rs/canvas for the inks and sharp for area
// downsampling and WebP. At runtime one drawImage call draws a whole frame.
async function build(){
 const sharp=require('sharp'),crypto=require('node:crypto'),assert=require('node:assert/strict');
 const cols=8,rows=12,cw=W*2/3,ch=H*2/3,images=[],seen=new Set();
 const info={width:cw*cols,height:ch*rows,channels:4,background:'#00000000'};
 const poses=[];
 for(let weapon=0;weapon<4;weapon++){
  let bounds=[cw,ch,0,0];
  for(let frame=0;frame<count;frame++){
   const cel=createCanvas(W*2,H*2);
   g=cel.getContext('2d');g.scale(2,2);g.translate(ax,ay);g.lineJoin=g.lineCap='round';
   render(weapon,frame);
   const input=await sharp(cel.toBuffer('image/png')).resize(cw,ch).ensureAlpha().raw().toBuffer();
   const id=crypto.createHash('sha256').update(input).digest('hex');assert(!seen.has(id));seen.add(id);
   let bottom=0;
   for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){
    if(input[4*(x+y*cw)+3]<24)continue;
    bounds=[min(x,bounds[0]),min(y,bounds[1]),max(x,bounds[2]),max(y,bounds[3])];bottom=max(bottom,y)
   }
   let support=frame%12;
   if(support<=7){
    const [x,y,ang]=foot(support);
    const [px,py]=add([x,y],rot([36,22],ang));
    assert(Math.abs(px/3+support*stride/count-32)<1e-5 && Math.abs(py)<1e-5);
    assert(Math.abs(bottom-ay*2/3)<3)
   }
   poses.push({weapon,frame,bottom});
   images.push({input,raw:{width:cw,height:ch,channels:4},left:frame%cols*cw,top:(weapon*3+Math.floor(frame/cols))*ch})
  }
  console.log({weapon,bounds});
  assert(bounds[0]>1&&bounds[1]>1&&bounds[2]<cw-2&&bounds[3]<ch-2)
 }
 const atlas=await sharp({create:info}).composite(images).webp({quality:94,alphaQuality:100,effort:5,smartSubsample:true}).toBuffer();
 fs.writeFileSync('roguelite/run-v87.webp',atlas);console.log('unique',seen.size,'atlas',info.width,info.height,'bytes',atlas.length);
}
if(require.main===module)build().catch(e=>{console.error(e);process.exitCode=1});
