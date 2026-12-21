import {routes} from './data.js'
export async function request(action,data={},keepalive=false){
 const res=await fetch('/api/savari',{method:'POST',credentials:'same-origin',cache:'no-store',keepalive,headers:{'Content-Type':'application/json','X-Savari':'1'},body:JSON.stringify({action,...data})})
 const result=await res.json().catch(()=>({error:'Unable to reach Bus Savari.'}))
 if(!res.ok||result.error)throw new Error(result.error||'Please try again.')
 return result
}

export function liveDriver({pop,btn,ib,icon,getUser,current,login,note,esc}){
 let session=null,viewing='',refreshTimer=null,lastView=null,watchVersion=0
 const area=()=>pop.querySelector('#fix')
 function liveName(ride){const route=routes[ride.route];return ride.coach+' · '+route.from+' → '+route.to}
 function panel(title,html){
  stopViewing()
  pop.className='panel info tracking'
  pop.innerHTML=`<div class="line"><h2>${title}</h2>${ib('close','x','Close')}</div>${html}`
  if(!pop.open)pop.showModal()
 }
 function open(){
  if(!getUser())return panel('Track driver','<p>Sign in to follow a driver using their private tracking code.</p>'+login('track'))
  if(session)return sharing()
  panel('Track driver',`
   <p>Enter the 16-character code from your driver to see their latest GPS position.</p>
   <form id="lookup"><label class="label" for="trackingKey">Tracking code</label>
   <input autocomplete="off" spellcheck="false" autocapitalize="characters" id="trackingKey" placeholder="XXXX XXXX XXXX XXXX" required maxlength="23">
   <button class="cta">${icon('pin')}Track driver</button></form>
   <div id="fix" role="status"></div>
   ${getUser().driver?`<div class="driverTools"><div class="label">Driver controls</div><p>Share this device’s location for the selected coach.</p>${btn('driver',icon('bus')+'Set up location sharing','wide')}</div>`:''}`)
 }
 function setup(){
  if(!getUser()?.driver||session)return open()
  panel('Driver location',`<div class="trackingRoute">${icon('bus')}${liveName(current())}</div>
  <p>Anyone signed in with your code can view this device’s precise GPS position and speed. Share the code only with your test passenger.</p>
  <p>Keep this tab open. Bus Savari replaces the previous reading at each update. The signal expires after one minute without a fresh fix.</p>
  ${btn('startGPS',icon('pin')+'Start sharing my location','cta')}${btn('track','Cancel','clear')}`)
 }
 function sharing(){
  if(!session)return open()
  panel('Sharing location',`<div class="trackingRoute">${icon('bus')}${liveName(session)}</div><div id="fix" role="status"></div>
  <div id="shareCode" ${session.started?'':'hidden'}><div class="label">Private tracking code</div><div class="line"><code>${session.code.match(/.{4}/g).join(' ')}</code>${btn('copyCode','Copy')}</div><small>Share only with the person testing this trip.</small></div>
  ${btn('stopGPS','Stop sharing','stopShare wide')}`)
  if(session.fix)render(session.fix)
  else area().textContent='Waiting for GPS permission and a fresh reading…'
 }
 function render(f){
  const box=area()
  if(!box)return
  const geo=f.latitude.toFixed(5)+', '+f.longitude.toFixed(5)
  const speed=f.speed==null?'—':Math.round(f.speed*3.6)+' km/h'
  const time=new Date(f.updated).toLocaleTimeString('en-IN',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',second:'2-digit'})
  const url='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(geo)
  box.innerHTML=`<div class="liveTitle"><i></i>Live GPS · ${time} IST</div><div class="coordinates">${geo}</div>
  <div class="line"><span>Accuracy ±${Math.round(f.accuracy)} m</span><span>Speed ${speed}</span></div>
  <a class="contactLink" href="${url}" rel="noopener noreferrer" target="_blank">${icon('pin')}Open in Google Maps</a>`
 }
 function start(){
  if(!getUser()?.driver||session)return
  if(!navigator.geolocation)return noteInPanel('Location access is unavailable. Open this site in a secure browser.')
  const code=Array.from(crypto.getRandomValues(new Uint8Array(8)),n=>n.toString(16).padStart(2,'0')).join('').toUpperCase()
  const ride=session={...current(),code,lastSent:0,lastSuccess:Date.now(),started:false}
  sharing()
  document.querySelector('#broadcast').innerHTML=btn('track','<i></i>GPS active · Manage','liveBadge')
  function reading(){
   if(ride!==session||ride.waiting)return
   if(Date.now()-ride.lastSuccess>55000)return end('GPS timed out. Start again when you have a signal.')
   ride.waiting=true
   navigator.geolocation.getCurrentPosition(async pos=>{
    if(session!==ride)return
    const {latitude,longitude,accuracy,speed}=pos.coords
    const fix={latitude,longitude,accuracy,speed:speed!=null&&speed>=0?speed:null,observed:Math.round(pos.timestamp)}
    try{
     const result=await request('publish',{code,coach:ride.coach,route:ride.route,fix,start:!ride.started})
     if(session!==ride){request('stop',{code},true).catch(()=>{});return}
     ride.started=true;ride.fix={...fix,updated:result.updated};ride.lastSuccess=Date.now()
     if(pop.open&&pop.querySelector('#shareCode')){pop.querySelector('#shareCode').hidden=false;render(ride.fix)}
    }catch(e){if(ride===session)end(e.message||'Connection lost. Sharing stopped.')}
    finally{ride.waiting=false}
   },err=>{
    if(session!==ride)return
    ride.waiting=false
    if(err.code===1)return end('Location access denied. Allow it in your browser to start sharing.')
    if(area())area().textContent='Waiting for a fresh GPS signal…'
   },{enableHighAccuracy:true,maximumAge:0,timeout:12000})
  }
  ride.timer=setInterval(reading,8000)
  reading()
 }
 function noteInPanel(msg){panel('Driver location',`<p>${esc(msg)}</p>`+btn('track','Back to tracking','cta'))}
 async function end(msg='Location sharing stopped.',leaving=false){
  if(!session)return
  const ride=session;session=null;clearInterval(ride.timer)
  document.querySelector('#broadcast').innerHTML=''
  if(!leaving&&pop.open&&pop.querySelector('#shareCode'))noteInPanel(msg)
  else if(!leaving)note(msg)
  try{await request('stop',{code:ride.code},true)}
  catch{if(!leaving)noteInPanel('GPS is off. The last update will expire within one minute.')}
 }
 function stopViewing(){watchVersion++;clearInterval(refreshTimer);viewing='';lastView=null}
 async function follow(code){
  code=code.toUpperCase().replace(/[\s-]/g,'')
  if(!/^[0-9A-F]{16}$/.test(code)){area().textContent='Enter all 16 characters from the driver’s code.';return}
  panel('Track driver','<div id="routeName" class="trackingRoute">Checking signal…</div><div id="fix" role="status"></div>'+btn('track','Use another code','wide'))
  viewing=code
  const rev=watchVersion
  let inFlight=false
  async function poll(){
   if(rev!==watchVersion||inFlight||!pop.open)return
   inFlight=true
   try{
    const result=await request('locate',{code})
    if(rev!==watchVersion||!area())return
    pop.querySelector('#routeName').textContent=liveName(result.fix)
    lastView=Date.now()-result.age
    render(result.fix)
   }catch(e){
    if(rev!==watchVersion||!area())return
    pop.querySelector('#routeName').textContent='Signal unavailable'
    area().textContent=e.message||'Waiting for a connection.'
   }finally{inFlight=false}
  }
  let counter=0
  refreshTimer=setInterval(()=>{
   if(lastView&&Date.now()-lastView>=60000&&area())area().textContent='Signal expired. Waiting for the driver…'
   if(++counter%6===0)poll()
  },1000)
  poll()
 }
 pop.addEventListener('close',stopViewing)
 window.addEventListener('pagehide',()=>{stopViewing();end('',true)})
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
 document.addEventListener('visibilitychange',()=>{
  if(!document.hidden&&session&&Date.now()-session.lastSuccess>55000)end('Sharing expired while this tab was inactive.')
  if(!document.hidden&&viewing&&pop.open)follow(viewing)
 })
 pop.addEventListener('submit',e=>{if(e.target.id==='lookup'){e.preventDefault();follow(e.target.querySelector('input').value)}})
 return {track:open,driver:setup,startGPS:start,stopGPS:()=>end(),copyCode:async()=>{
  if(!session)return
  try{await navigator.clipboard.writeText(session.code);pop.querySelector('[data-act=copyCode]').textContent='Copied'}catch{const r=document.createRange();r.selectNodeContents(pop.querySelector('code'));getSelection().removeAllRanges();getSelection().addRange(r)}
 }}
}
