// From the project root, with Node 22+ and @napi-rs/canvas installed:
// node tools/check-motion88.cjs
// Runs the real game closure with a small in-memory DOM and local assets.
// The test never writes saves, uses the network or adds hooks to the game.
const fs=require('fs'),vm=require('vm'),{createCanvas,Image,Path2D}=require('@napi-rs/canvas'),assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const checksum=x=>createHash('sha256').update(x).digest('hex');
const doc=new Map(),eventHandlers={};
class Mock extends EventTarget{
 constructor(){super();Object.assign(this,{style:{setProperty(){}},classList:{contains:()=>false,add(){},remove(){},toggle(){}},dataset:{},children:[],hidden:false})}
 querySelector(x){return node(x)}
 querySelectorAll(){return []}
 replaceChildren(...a){this.children=a}
 append(...a){this.children.push(...a)}
 appendChild(a){this.append(a);return a}
 remove(){}click(){}setAttribute(){}getAttribute(){return ''}setPointerCapture(){}
 getBoundingClientRect(){return {left:0,top:0,width:110,height:110}}
}
function node(id){if(!doc.has(id))doc.set(id,/canvas|portrait|minimap|mapCanvas|^icon|Avatar/i.test(id)?createCanvas(id==='portrait'?120:160,id==='portrait'?120:90):new Mock());return doc.get(id)}
const root='roguelite/',document=new Mock();
document.createElement=v=>v==='canvas'?createCanvas(100,100):new Mock();
document.createElementNS=()=>new Mock();document.getElementById=node;document.body=new Mock();
class FileReader{
 async readAsDataURL(b){this.result='data:'+b.type+';base64,'+Buffer.from(await b.arrayBuffer()).toString('base64');this.onload()}
}
function fetch(url){
 const p=String(url).replace(/^https?:\/\/local.test\/roguelite\//,'').replace(/\?.*$/,'');
 if(!fs.existsSync(p))return Promise.resolve(new Response('',{status:404}));
 return Promise.resolve(new Response(fs.readFileSync(p),{headers:{'Content-Type':p.endsWith('.webp')?'image/webp':'text/plain'}}));
}
const store=new Map();
const globals={console,Blob,Response,fetch,FileReader,Image,Path2D,URL,document,checksum,
 localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)},
 location:{protocol:'https:',href:'https://local.test/roguelite/v59.html?build=88'},
 devicePixelRatio:2,performance,requestAnimationFrame(){},setTimeout,clearTimeout,matchMedia(){return {matches:false}},
 addEventListener(k,fn){eventHandlers[k]=fn},assert};
globals.window=globals;
async function verify(){
 const html=fs.readFileSync(root+'v59.html','utf8');
 node('canvas').clientWidth=820;node('canvas').clientHeight=460;
 const code=html.match(/<script>([\s\S]*?)<\/script>/)[1];
 const k=code.lastIndexOf('})();');
 if(k<0)throw Error('Missing game closure');
 process.chdir(root);
 const call=code.slice(0,k)+'\nwindow.done=(async()=>{'+checks+'})();\n'+code.slice(k);
 const context=vm.createContext(globals);
 vm.runInContext(call,context,{filename:'v59.html',displayErrors:false});
 await context.done
}
const checks=String.raw`
await runReady87;
for(let i=0;i<800&&!(artImages.hero24&&lightPack43&&katanaPack31&&dartPack22&&nightBodyPack74&&nightPack69&&foxPack44&&foxUltimatePack64&&soulArt75&&slashArt79);i++)
 await new Promise(ok=>setTimeout(ok,25));
assert(!!nightBodyPack74&&!!runImage87&&!!lightPack43&&!!dartPack22&&!!katanaPack31&&!!foxPack44&&!!foxUltimatePack64&&!!nightPack69&&!!soulArt75&&!!slashArt79);
assert(typeof STYLE88==='object');
let report={},cases=0,frames=0,actions=0;
function pose88(v){
 const a=v.act,w=run.weapon;
 if(v.running)return 'run-'+cel87(v.runDistance);
 if(a?.type==='basic'){
  return ['light','night','katana','dart'][w]+':'+(w===0?lightFrame43(a):w===1?nightCombo74(a):w===2?(a.combo===2?odachiFrame34(a):katanaFrame31(a)):a.combo===2?dartFrame30(a):dartFrame22(a));
 }
 if(a?.skill){
  if(w===0)return a.skill+foxFrame44(a);
  if(w===1&&a.skill==='nightEX')return a.skill+soulPose75(a).join('/');
  if(w===1){
   const k=a.hitTimes.filter(i=>a.age>=i).length,seq=forms74[a.skill];
   const l=a.hitTimes[k-1]??0,r=a.hitTimes[k]??a.end;
   return a.skill+'_'+k+'_'+Math.floor((a.age-l)/(r-l)*seq[Math.min(k,seq.length-1)][0].length)
  }
 }
 if(v.roll>0||!v.ground||v.land>.02||v.hurt>.025||a)return classic42(v);
 return 'rest'
}
for(let w=0;w<4;w++){
 for(let dir of [1,-1]){
  for(let action of ['combo','s1','s2','s3','s4','run','roll','jump','hurt']){
   seed=302301;auto=false;profile.talents={};training();assert(chooseTrainingWeapon71(w));
   p.x=dir===1?433:567;p.face=dir;es=es.slice(0,1);room.platforms=[];
   for(let n=0;n<181;n++)update(STEP);
   {assert(p.idle88>3);assert(canIdle88(p,w))}
   if(action==='combo')swing();else if(action[0]==='s')swing(action);
   else if(action==='hurt'){trainingMode=false;hurt(6,-dir);trainingMode=true}
   else if(action==='run')joy=.84*dir;
   else down(action,'key');
   const key=[w,dir,action].join('-'),track=report[key]=[];
   let full=action==='combo'||action[0]==='s',seen=new Set();
   
   for(let i=0;i<300;i++){
    if(action==='combo'&&p.act&&p.act.age>p.act.end*.60&&p.act.combo<2)swing();
    if(action==='run'&&i===45)joy=-dir;
    if(action==='run'&&i===90)joy=0;
    previousPose=before41();update(STEP);frames++;
    if(action==='jump'&&i===19)down('jump','key2');
    if(i===0){assert.equal(p.idle88,0,key);assert(!canIdle88(p,w),key)}
    const a=p.act,frame=pose88(p);
    if(a)seen.add(a);
    const state=[p.x,p.y,p.vx,p.vy,p.face,p.ground,p.hp,p.roll,p.hurt,p.land,p.runDistance,p.combo,frame,a?.skill,a?.age,a?.hitsDone,a?.hitTimes,a?.end,p.cd.slice(),freeze,es[0].x,es[0].hp,es[0].state,streak,shots.map(s=>[s.x,s.y,s.vx,s.life]),fx.map(f=>[f.type,f.x,f.y,f.life])];
    track.push(state);
    if(full&&!p.act&&shots.length===0&&i>4)break;
    if(!full&&i>119)break;
   }
   if(full){assert.equal(seen.size,action==='combo'?3:1,key);actions+=seen.size}

   if(w===1&&action==='s4')assert.equal(streak,15);
   if(w===0&&action==='s4')assert.equal(streak,5);
   cases++;
  }
 }
}

// Captured in both directions on V8.7 (2117b816), before adding any new rendering.
// Covers trajectories, pose choices, contacts, damage, cooldowns and effect lifetimes.
assert.equal(checksum(JSON.stringify(report)),'cedf15ff8b8b1d99aed82be05e35d2a50432edc0eca844ae0c24e74380a97a3d');
console.log('Matched V8.7 simulation', {cases,frames,actions});
for(let w=0;w<4;w++){
 auto=false;training();chooseTrainingWeapon71(w);p.x=415;
 const resting=new Set();
 for(let j=0;j<250;j++){
  previousPose=before41();update(STEP);
  if(j%20===0){
   g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,820,460);hero(p);
   resting.add(checksum(g.getImageData(310,235,220,159).data));
   assert.equal(p.x,415);assert.equal(p.y,390);
  }
 }
 assert.equal(resting.size,13);
 const age=p.idle88;
 freeze=.12;update(STEP);assert.equal(p.idle88,age);freeze=0;
 screen='pause';update(STEP);assert.equal(p.idle88,age);screen='play';
 // Sample visual time twice, ensuring that neither render advances simulation.
 for(let slot=1;slot<=4;slot++){
  training();chooseTrainingWeapon71(w);p.x=435;es=es.slice(0,1);swing('s'+slot);
  let count=0;
  while(p.act&&count++<280){
   previousPose=before41();update(STEP);
   if(!p.act||previousPose.hits===p.act.hitsDone)continue;
   const snapshot=()=>JSON.stringify({p,es,fx,shots,nums,dust,run});
   const before=snapshot();
   sample41(.1);sample41(.85);
   assert.equal(snapshot(),before);
  }
  assert(!p.act)
 }
}
console.log('Idle, freeze, pause and interpolated skill frames passed.');
assert(runImage87&&artImages.hero24&&lightPack43&&dartPack22&&katanaPack31);
console.log("Game ready",runStatus87(),runImage87.width,runImage87.height);
const raw=g.drawImage.bind(g),all=new Set();let tiles=[];
g.drawImage=(im,...a)=>{if(im===runImage87){let idx=a[0]/320+8*a[1]/264;tiles.push(idx);all.add(idx);return}return raw(im,...a)};
function eq(x,y,msg){assert(Math.abs(x-y)<1e-6,msg+' '+x+' != '+y)}
function checkRun(){
 tiles.length=0;hero(p);assert.equal(tiles.length,1);
 assert.equal(tiles[0],run.weapon*24+Math.round(p.runDistance/6)%24)
}
const stats=[];
for(let k=0;k<4;k++){
 for(let [amount,bonus] of [[1,0],[.5,0],[1,25],[-1,15],[-.35,10]]){
  auto=false;training();assert(chooseTrainingWeapon71(k));p.x=amount>0?245:945;
  profile.talents={'1-0':Number(bonus===15||bonus===25),'1-5':Number(bonus===10||bonus===25)};
  joy=amount;
  let startMark,start=p.x,prev=0,frames=new Set(),wraps=0,total=0;
  for(let j=0;j<118;j++){
   update(STEP);assert(p.running,JSON.stringify([k,j,amount,bonus,p.x,p.vx,p.runDistance,p.ground,screen]));eq(p.runDistance,Math.abs(p.x-start),'distance');
   assert.equal(p.runFace,Math.sign(amount));let cell=cel87(p.runDistance);frames.add(cell);
   assert((cell-prev+24)%24<=1);
   if(cell<prev)wraps++;
   prev=cell;checkRun();
   if(j===9)startMark=p.x;
   if(j===69)total=Math.abs(p.x-startMark)
  }
  eq(total,Math.abs(amount)*245*(1+bonus/100),'speed');
  if(Math.abs(amount)>=.5){assert.equal(frames.size,24);assert(wraps>=1)}
  stats.push([k,amount,bonus,total.toFixed(3),frames.size,wraps]);
  joy=0;for(let j=0;j<12;j++)update(STEP);assert(!p.running);eq(p.runDistance,0,'idle');
  tiles.length=0;hero(p);assert(!tiles.length);
 }
 profile.talents={};training();chooseTrainingWeapon71(k);
 // Running into an edge must stop playback, then a reversal must recover.
 joy=-1;for(let j=0;j<75;j++)update(STEP);assert.equal(p.x,18);assert(!p.running);
 joy=1;for(let j=0;j<24;j++)update(STEP);checkRun();joy=-1;for(let j=0;j<10;j++)update(STEP);
 checkRun();assert.equal(p.runFace,-1);
 joy=1;down('jump','test');update(STEP);clear();assert(!p.ground&&!p.running);tiles.length=0;hero(p);assert(!tiles.length);
 training();chooseTrainingWeapon71(k);joy=1;down('roll','test');update(STEP);clear();assert(p.roll>0&&!p.running);tiles.length=0;hero(p);assert(!tiles.length);
 training();chooseTrainingWeapon71(k);joy=1;update(STEP);swing();update(STEP);assert(p.act?.type==='basic'&&!p.running);tiles.length=0;hero(p);assert(!tiles.length);
 training();chooseTrainingWeapon71(k);p.hurt=.23;joy=1;update(STEP);assert(!p.running);tiles.length=0;hero(p);assert(!tiles.length);
 training();chooseTrainingWeapon71(k);joy=1;for(let j=0;j<15;j++)update(STEP);
 let parked=p.runDistance;freeze=.11;for(let j=0;j<5;j++)update(STEP);eq(parked,p.runDistance,'hit stop');
 training();chooseTrainingWeapon71(k);joy=0;auto=true;p.x=28;p.cd=[10,10,10,10];update(STEP);checkRun();auto=false
}
assert.equal(all.size,96);g.drawImage=raw;
console.log('All 96 cells visited. 20 speed/direction runs plus reversals, wall stops, jumps, rolls, attacks, hit stun, hit stop and auto pursuit passed.',stats.slice(0,5));
artMenu();assert(screen==='art');close();
console.log('Loaded weapon packs',!!nightPack69,!!foxUltimatePack64);

`;
verify().catch(e=>{console.error(e.stack.slice(-1400));process.exitCode=1});
