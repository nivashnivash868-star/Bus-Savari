import * as T from './lib/three.module.min.js'
import {RoundedBoxGeometry} from './lib/rounded.js'

const clamp=T.MathUtils.clamp, still=matchMedia('(prefers-reduced-motion:reduce)')
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)}
const dimensions=(c,s)=>{
 const depth=11.8/c.rows[s.deck],width=c.cols===4?.55:c.cols===3?.69:1.1
 const x=s.col<Math.ceil(c.cols/2)?-1.43+width*(s.col+.5):1.43-width*(c.cols-s.col-.5)
 return {depth,width,x,y:s.deck?1.45:0,z:-.6-depth*(s.row+.5)}
}
function woodGrain(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=512
 const a=canvas.getContext('2d')
 for(let i=0;i<16;i++){
  a.fillStyle=['#bc875d','#c18c62','#bc8056','#b67750'][i%4];a.fillRect(i*32,0,32,512)
  a.fillStyle='#30150552';a.fillRect(i*32,0,1,512)
  a.fillRect(i*32,Math.random()*510,32,1)
 }
 for(let i=0;i<8000;i++){
  a.fillStyle=i%2?'#4217000d':'#ffefa018'
  a.fillRect(Math.random()*512,Math.random()*512,Math.random()*2,Math.random()*73)
 }
 const tex=new T.CanvasTexture(canvas);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(1,4);tex.colorSpace=T.SRGBColorSpace;return tex
}
export class Cabin {
 constructor(canvas,select){
  this.canvas=canvas;this.select=select
  this.gpu=canvas.getContext('webgl2',{antialias:true,alpha:false})
  if(!this.gpu){this.fallback=true;canvas.hidden=true;return}
  this.renderer=new T.WebGLRenderer({canvas,context:this.gpu,antialias:true})
  this.camera=new T.PerspectiveCamera(80,1,.025,80)
  this.cam=new T.Vector3()
  this.ray=new T.Raycaster()
  this.pic=new T.TextureLoader().load('track.png',()=>this.paint())
  this.pic.colorSpace=T.SRGBColorSpace
  this.wood=woodGrain()
  this.shapes={box:new T.BoxGeometry(),soft:new RoundedBoxGeometry(1,1,1,2,.135),round:new T.SphereGeometry(.5,10,8)}
  this.yaw=0;this.pitch=0;this.tick=this.tick.bind(this)
 }
 build(c,seats,picks){
  if(this.world)this.world.traverse(o=>{if(o.isInstancedMesh)o.dispose();o.material?.dispose();if(o.geometry&&!Object.values(this.shapes).includes(o.geometry))o.geometry.dispose()})
  const world=this.world=new T.Scene()
  const cream=0xffe1b6, ivory=0xfff2da, dark=0x131827, gold=0xc88b44
  const navy=[0x104642,0x0e3d53,0x202d52,0x6a2034,0x513624][['Zephyr','Volt','Orion','Eclipse','Monarch'].indexOf(c.name)]
  const led=0xffe7ad,ceil=2.69
  const batches={},temp=new T.Object3D()
  function add(shape,color,x,y,z,sx,sy,sz,id,tilt=0){
   const key=shape+(id?'Hit':'')
   temp.position.set(x,y,z);temp.scale.set(sx,sy,sz);temp.rotation.set(tilt,0,0);temp.updateMatrix()
   ;(batches[key]??=[]).push({mat:temp.matrix.clone(),color,id,shape})
  }
  const box=(...args)=>add('box',...args),soft=(...args)=>add('soft',...args),lamp=(...args)=>add('lit',...args)
  const screen=(x,y,z,w)=>{box(0x111318,x,y,z,w,w*.61,.04);add('screen',0xffffff,x,y,z,w*.92,w*.5,.045)}
  const env=new T.Mesh(new T.SphereGeometry(25,32,16),new T.MeshBasicMaterial({map:this.pic,side:T.BackSide}))
  env.position.z=-6;env.rotation.y=1.43;world.add(env)
  world.add(new T.HemisphereLight(0xfff4df,0xe2bbaa,1.65))
  const sun=new T.DirectionalLight(0xffdbb3,2.05);sun.position.set(5,4,2);world.add(sun)
  for(let z=0;z>-14;z-=3.1){
   const light=new T.PointLight(0xffd7a1,2.4,4.3,1.4);light.position.set(this.aisle,2.42,z);world.add(light)
  }
  add('wood',0xffffff,0,-.085,-6,3.15,.17,14.4)
  box(cream,0,ceil+.06,-6,3.1,.12,14.4)
  box(0xba9774,this.aisle,ceil-.014,-6,.5,.04,14.2)
  for(let i=0;i<13;i++){
   const z=.45-i*1.1
   box(gold,this.aisle,ceil-.036,z,.49,.01,.018)
   soft(ivory,this.aisle,ceil-.037,z-.44,.21,.044,.18)
   lamp(led,this.aisle,ceil-.059,z-.44,.15,.02,.12)
  }
  for(const sign of [-1,1]){
   const side=sign*1.5
   box(cream,side,.29,-6,.1,.58,14.28)
   box(dark,side,.58,-6,.13,.058,14.28)
   box(cream,side,1.5,-6,.11,.36,14.28)
   box(cream,side,2.54,-6,.13,.37,14.28)
   box(gold,this.aisle+sign*.34,2.65,-6,.074,.08,14.3)
   lamp(led,this.aisle+sign*.34,2.60,-6,.035,.02,14.3)
   box(0x4b3928,this.aisle+sign*.28,.024,-6,.055,.05,14.3)
   lamp(led,this.aisle+sign*.28,.053,-6,.018,.01,14.3)
   for(let i=0;i<=6;i++){
    const z=-i*2.1
    box(dark,side,1.49,z,.15,1.95,.115)
    for(let j=0;j<7;j++)soft(j%2?navy:dark,sign*(1.40-(j%2)*.016),1.48,z+j*.035,.06,1.95,.058)
    box(gold,sign*1.366,1.49,z+.115,.075,.14,.29)
   }
   if(c.rows.length===1){
    const w=1.47+sign*(-this.aisle)-.36
    soft(cream,side-sign*w/2,2.15,-6,w,.18,14.2)
    soft(navy,side-sign*w/2,2.23,-6,w,.07,14.2)
    lamp(led,side-sign*w*.93,2.055,-6,.03,.02,14.2)
   }
  }
  for(const z of [1.04,-13]){
   box(navy,0,.35,z,3,.7,.14)
   box(cream,0,2.25,z,3,.89,.16)
   for(const side of [-1,1])box(cream,side*1.35,1.25,z,.34,1.4,.16)
   screen(0,2.21,z===1.04?.93:-12.89,1.04)
   box(dark,0,.72,z,3,.09,.17)
  }
  for(const s of seats){
   const {depth:d,width:w,x,y,z}=dimensions(c,s)
   const id=s.id,cloth=s.taken?0x3e3c40:navy,marker=s.taken?0xff5269:picks.some(a=>a.id===id)?0xffc759:0x37f6ae
   if(!s.bed){
    const back=z-.21
    box(dark,x,.22,z,.34,.44,.35,id)
    soft(cloth,x,.47,z+.07,w*.89,.18,.65,id)
    soft(cloth,x,.88,back,w*.9,.87,.17,id,-.12)
    soft(cloth,x,.84,back+.09,w*.68,.63,.15,id,-.12)
    soft(cream,x,1.18,back+.036,w*.72,.26,.185,id)
    soft(cloth,x,1.165,back+.148,w*.48,.144,.05,id)
    lamp(marker,x,1.17,back+.175,w*.25,.019,.01,id)
    for(const sign of [-1,1]){
     soft(cloth,x+sign*w*.37,.82,back+.05,.097,.6,.198,id,-.14)
     box(dark,x+sign*w*.443,.52,z+.065,.051,.31,.45,id)
     soft(0x35303a,x+sign*w*.443,.685,z+.065,.068,.074,.54,id)
     lamp(marker,x+sign*w*.443,.69,z+.34,.053,.029,.01,id)
    }
    screen(x,.976,back-.126,w*.61)
    soft(0xb8a69a,x,.69,back-.098,w*.62,.17,.04,id)
   }else{
    const h=y+(y?.02:.15)
    soft(cream,x,h,z,w+.004,.17,d,id)
    lamp(led,x,h-.089,z,.035,.021,d*.91,id)
    soft(ivory,x,h+.147,z,w*.97,.14,d*.98,id)
    soft(0xffecd7,x,h+.256,z-d*.36,w*.84,.15,.34,id)
    for(let k=0;k<3;k++)soft(k%2?0xc4a78e:0xe3c9af,x,h+.246+.06*k,z+d*.26,w*.92,.082,d*.265,id)
    const end=z+d/2-.019
    box(cream,x,h+.53,end,w,1.09,.045,id)
    screen(x,h+.65,end-.045,w*.74)
    screen(x,h+.65,end+.045,w*.74)
    const side=x<0?1:-1
    const edge=x+side*(w/2-.04)
    for(let j=0;j<7;j++)soft(j%2?navy:dark,edge-.012*(j%2),h+.64,end-.04-j*.028,.061,1.065,.047,id)
    box(gold,edge,h+.637,end-.122,.097,.073,.197,id)
    box(gold,edge,h+.25,z-d*.28,.027,.03,d*.39,id)
    box(gold,edge,h+.144,z-d*.087,.027,.21,.032,id)
    lamp(marker,edge+side*.045,h,z,.02,.038,.34,id)
    if(c.cols===2)box(0x956743,edge,h+.44,z-d*.445,.052,.87,.17,id)
   }
  }
  this.hits=[]
  for(const list of Object.values(batches)){
   const shape=list[0].shape
   const material=['lit','screen'].includes(shape)?new T.MeshBasicMaterial({map:shape==='screen'?this.pic:null}):new T.MeshStandardMaterial({map:shape==='wood'?this.wood:null,roughness:.63})
   const mesh=new T.InstancedMesh(this.shapes[shape]||this.shapes.box,material,list.length)
   list.forEach((item,i)=>{mesh.setMatrixAt(i,item.mat);mesh.setColorAt(i,new T.Color(item.color))})
   if(list[0].id){mesh.userData.ids=list.map(x=>x.id);this.hits.push(mesh)}
   world.add(mesh)
  }
 }
 show(c,seats,picks,seat,deck,walking){
  this.live=true
  if(this.fallback){this.still=document.querySelector('#still');this.previewSeat=seat
   this.still.className=seat?(seat.bed?'berth':'recliner')+(seat.col===0?' reverse':''):''
   this.still.style.backgroundPosition=seat?'60% 50%':deck?'50% 16%':'50% 50%'
   this.still.style.transformOrigin=seat?'center':deck?'center 20%':'center'
   this.deck=deck
   this.walk(walking);return}
  const key=[c.name,seats.filter(s=>s.taken).map(s=>s.id),picks.map(s=>s.id)].join(':')
  this.aisle=c.cols===3?.345:0
  const changed=this.key!==key
  if(changed){this.key=key;this.build(c,seats,picks)}
  this.resize()
  const y=deck?2.02:c.rows.length>1?1.438:1.48
  const old=this.seated
  const end=new T.Vector3(this.aisle,y,.595-walking*.12)
  this.seated=!!seat
  let yaw=0,pitch=deck?-.09:-.105
  if(seat){
   const pos=dimensions(c,seat)
   end.set(pos.x,pos.y+(seat.bed?(deck?.57:.725):1.05),pos.z+(seat.bed?-pos.depth*.23:.085))
   yaw=pos.x<0?2.36:-2.36
   if(seat.position==='Aisle'||seat.bed)yaw=pos.x<0?2.86:-2.86
   pitch=-.055
  }
  if(!this.at||!old&&!seat&&changed){this.cam.set(this.aisle,y,.87);this.yaw=0;this.pitch=0}
  this.at=end;this.begin=this.cam.clone();this.startYaw=this.yaw;this.startPitch=this.pitch
  this.dstYaw=this.yaw+Math.atan2(Math.sin(yaw-this.yaw),Math.cos(yaw-this.yaw));this.dstPitch=pitch
  this.moving=performance.now();this.ms=still.matches?0:seat||old?850:400
  cancelAnimationFrame(this.frame);this.tick()
 }
 tick(){
  if(!this.live)return
  const t=this.ms?clamp((performance.now()-this.moving)/this.ms,0,1):1
  const u=this.seated?smooth((t-.47)/.53):smooth(t/.52),v=this.seated?smooth(t/.6):smooth((t-.42)/.58)
  this.cam.lerpVectors(this.begin,this.at,u);this.cam.z=T.MathUtils.lerp(this.begin.z,this.at.z,v)
  this.yaw=T.MathUtils.lerp(this.startYaw,this.dstYaw,smooth(t));this.pitch=T.MathUtils.lerp(this.startPitch,this.dstPitch,smooth(t))
  this.paint()
  if(t<1)this.frame=requestAnimationFrame(this.tick)
 }
 paint(){
  if(!this.live||!this.world)return
  this.camera.position.copy(this.cam)
  this.camera.rotation.set(this.pitch,this.yaw,0,'YXZ')
  this.renderer.render(this.world,this.camera)
 }
 hit(x,y){
  if(!this.live||this.fallback)return
  this.ray.setFromCamera(new T.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),this.camera)
  const hit=this.ray.intersectObjects(this.hits,false)[0]
  if(hit)this.select(hit.object.userData.ids[hit.instanceId])
 }
 turn(dx,dy){
  if(!this.live)return
  if(this.fallback){if(this.still.classList.contains('reverse'))dx=-dx;this.still.style.backgroundPositionY=clamp((parseFloat(this.still.style.backgroundPositionY)||50)-dy*.2,1,100)+'%';this.still.style.backgroundPositionX=clamp((parseFloat(this.still.style.backgroundPositionX)||50)-dx*.18,1,100)+'%';return}
  cancelAnimationFrame(this.frame)
  this.yaw+=dx*.005;this.pitch=clamp(this.pitch+dy*.005,-1.36,1.36);this.paint()
 }
 walk(v){
  if(!this.live)return
  if(this.fallback){this.still.style.scale=this.previewSeat?1.05+this.previewSeat.row*.012:(this.deck?1.45:1.04)+v/180;return}
  cancelAnimationFrame(this.frame)
  this.cam.set(this.aisle,this.at.y,.595-v*.12);this.paint()
 }
 resize(){
  if(!this.live||this.fallback)return
  this.renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));this.renderer.setSize(innerWidth,innerHeight,false)
  this.camera.aspect=innerWidth/innerHeight;this.camera.fov=innerWidth<innerHeight?98:76;this.camera.updateProjectionMatrix();this.paint()
 }
 pause(){this.live=false;cancelAnimationFrame(this.frame)}
}
