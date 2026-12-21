import {liveDriver,request} from './live.js'
import {sound,wakeAudio,toggleAudio,swipe,mailto,address} from './features.js'
import {coaches,routes,dates,money,clock,duration,inventory} from './data.js'
const $=q=>document.querySelector(q), body=document.body, main=$('main'), header=$('header'), pop=$('dialog'),road=$('#road')
const icons={
 pin:'<path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.7"/>',
 sound:'<path d="M11 4 6 9H3v6h3l5 5zM15 9q3 3 0 6M18 5q7 7 0 14"/>',
 mute:'<path d="M11 4 6 9H3v6h3l5 5zM16 9l6 6M22 9l-6 6"/>',
 mail:'<rect x="2" y="5" width="20" height="14" rx="3"/><path d="m3 7 9 6 9-6"/>',
 left:'<path d="m15 5-7 7 7 7"/>',right:'<path d="m9 5 7 7-7 7"/>',down:'<path d="m5 9 7 7 7-7"/>',
 swap:'<path d="M3 8h17l-4-4M21 16H4l4 4"/>',help:'<circle cx="12" cy="12" r="9"/><path d="M9.4 9a2.7 2.7 0 1 1 4 2.4c-1.1.6-1.4 1.2-1.4 2.1m0 3h.01"/>',
 account:'<circle cx="12" cy="8" r="4.2"/><path d="M4 21a8 8 0 0 1 16 0"/>',x:'<path d="M5 5l14 14M5 19 19 5"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M7 3v4M17 3v4"/>',
 print:'<path d="M6 8V3h12v5M6 17H2V8h20v9h-4M6 14h12v7H6z"/>',
 lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 1 1 8 0v3"/>',
 check:'<path d="m5 12 5 5L20 7"/>',move:'<path d="M12 2v20M2 12h20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3m14-6 3 3-3 3"/>',
 bus:'<rect x="2" y="5" width="20" height="12" rx="3"/><path d="M2 12h20M6 5v7M7 17v2M17 17v2"/>'
}
const icon=(n,size=17)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[n]}</svg>`
const btn=(act,txt,cls='',more='')=>`<button type="button" class="${cls}" data-act="${act}" ${more}>${txt}</button>`
const ib=(act,i,title,cls='',size)=>btn(act,icon(i,size),'round '+cls,`aria-label="${title}" title="${title}"`)
const esc=v=>String(v??'').replace(/[&<>"']/g,x=>'&#'+x.charCodeAt(0)+';')
const logo=btn('home','<img src="mark.svg" alt=""><span>BUS <b>SAVARI</b></span>','brand','aria-label="Bus Savari home"')
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem('bs:'+k))??d}catch{return d}}
function save(k,v){try{localStorage.setItem('bs:'+k,JSON.stringify(v));return true}catch{return false}}
let ci=2,ri=0,di=0,stage='home',view='walk',deck=0,walking=0,seat=null,picks=[],trips=read('trips',[]),profile=read('profile',''),trip,form={},c,r,date,mins,seats,free,scene,busy=false,toastTimer
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
function note(t){$('#toast').textContent=t;$('#toast').classList.add('on');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('on'),2800)}
const supportLink=(pnr='')=>`<a href="${mailto(pnr)}" class="contactLink">${icon('mail')}Email customer care</a>`
let identity=null,ready=false,sessionError=false,syncFailed=false
let sessionData={signIn:'/signin-with-chatgpt?return_to=%2F',signOut:'/signout-with-chatgpt?return_to=%2F'}
const login=(destination='')=>`<a target="_top" class="cta authLink" data-return="${destination}" href="${sessionData.signIn}">${icon('account')}Sign in with ChatGPT</a>`
const accountKey=()=>identity?'profile:'+identity.email:'profile'
function soundButton(){
 return btn('sound',icon(sound?'sound':'mute',18),'round audioButton',`aria-pressed="${sound}" aria-label="Swipe sound" title="${sound?'Mute':'Enable'} swipe sound"`)
}
function guestOrUser(){
 if(!ready)return ib('account','account','Account')
 return identity?btn('account',esc(identity.name.trim().charAt(0).toUpperCase()),'round avatar','aria-label="Your account" title="Your account"'):btn('account',icon('account')+'<span>Sign in</span>','signIn','aria-label="Sign in" title="Sign in"')
}
const live=liveDriver({pop,btn,ib,icon,getUser:()=>identity,current:()=>({coach:c.name,route:ri}),login,note,esc})
const trackButton=()=>btn('track',icon('pin',16)+'<span>Track driver</span>','trackingBtn','aria-label="Track driver" title="Track driver"')
function profilePanel(){
 return (sessionError?'<p>Unable to check your sign-in. Reload to try again.</p>':'')+(identity?`<p class="signed"><b>${esc(identity.name)}</b><small>${esc(identity.email)}</small></p>${identity.driver?btn('track',icon('pin')+'Driver controls','wide'):''}`:`<p>Sign in to save your tickets across devices and track your driver with a private code.</p>${login()}`)+
 `<form id="profile"><label>Passenger display name<input name="name" maxlength="48" placeholder="Your name" value="${esc(profile)}"></label><small>Used for the first passenger on this browser.</small><button class="wide">Save name</button></form>`+
 (identity?`<a target="_top" class="signOut" href="${sessionData.signOut}">Sign out</a>`:'')
}
function tripsPanel(){
 const saved=identity?'your account':'this browser'
 return (syncFailed?'<p>Unable to sync all your trips. Check your connection.</p>':'')+(trips.length?`<p>Demo tickets saved to ${saved}</p>${trips.map((t,i)=>btn('ticket'+i,`<span><b>${esc(t.route.from)} → ${esc(t.route.to)}</b><small>${esc(t.date.label)} · ${esc(t.coach)} · ${esc(t.seats.map(x=>x.id).join(', '))}</small></span>${icon('right')}`,'tripRow')).join('')}`:'<p>Your demo tickets will appear here after you book.</p>')+
 btn('track',icon('pin')+'Track driver','wide')+(!identity?login('trips'):'')+(trips.length?btn('clear','Clear saved trips','clear'):'')
}
document.addEventListener('click',e=>{
 const link=e.target.closest('[data-return]')
 if(link)try{sessionStorage.setItem('bs:return',JSON.stringify({target:link.dataset.return,ci,ri,di}))}catch{}
})
async function getAccount(){
 try{
  const response=await fetch('/api/savari',{cache:'no-store',credentials:'same-origin'})
  if(!response.ok)throw Error('Unable to load account')
  sessionData=await response.json()
  identity=sessionData.user
  if(identity){
   profile=read(accountKey(),'')
   trips=[]
   try{trips=(await request('list')).trips}catch{syncFailed=true}
  }
 }catch{sessionError=true}
 ready=true
 try{
  const entry=JSON.parse(sessionStorage.getItem('bs:return'))
  sessionStorage.removeItem('bs:return')
  if(identity&&entry&&stage==='home'&&coaches[entry.ci]&&routes[entry.ri]&&dates[entry.di]){
   ci=entry.ci;ri=entry.ri;di=entry.di;go('home')
   if(entry.target==='track')live.track()
   if(entry.target==='trips')showInfo('trips')
  }
 }catch{}
 if(stage==='home'){
  refresh()
  const account=header.querySelector('[data-act="account"]')
  if(account)account.outerHTML=guestOrUser()
  if(identity){showroom();fit()}
 }
 if(pop.open&&pop.dataset.waiting){const action=pop.dataset.waiting;delete pop.dataset.waiting;action==='track'?live.track():showInfo(action)}
}
pop.addEventListener('close',()=>{delete pop.dataset.waiting})

function refresh(){
 c=coaches[ci];r=routes[ri];date=dates[di];mins=c.mins+r.mins-615
 seats=inventory(c,r,date,trips);free=seats.filter(s=>!s.taken).length
 body.style.setProperty('--h',c.h);body.style.setProperty('--shift',c.rotate+'deg')
}
function reset(){seat=null;picks=[];deck=0;view='walk';walking=0;form={board:0,drop:1,method:'UPI'}}
function headerBar(){
 let home=stage==='home',inside=['cabin','seat'].includes(stage)
 header.innerHTML=logo+(home?`
  ${btn('route',`<b>${r.from}</b>${icon('swap',15)}<b>${r.to}</b><span>${di===0?'Tonight · ':''}${date.label}${icon('down',13)}</span>`,'route','aria-haspopup="dialog"')}
  <nav class="serviceNav">${trackButton()}${btn('trips','My trips')}${soundButton()}${ib('help','help','Help and customer care')}${guestOrUser()}</nav>`:inside?`
  ${btn('home',icon('left',14)+'All coaches','back')}
  <div class="coachTag glass"><b>${c.name}</b>${c.type}</div>
  ${stage==='cabin'?`<nav><div class="seg glass">${btn('walk','Walk inside',view==='walk'?'active':'')}${btn('top','Top view',view==='top'?'active':'')}</div>
  ${c.rows.length>1?`<div class="seg glass">${btn('lower',c.beds?'Lower berths':'Recliners',deck?'':'active')}${btn('upper','Upper berths',deck?'active':'')}</div>`:''}</nav>`:''}`:'')
}
function showRoute(){
 pop.innerHTML=`<div class="label">Where to?</div><div class="options">${routes.map((x,i)=>btn('route'+i,`<strong>${x.a} → ${x.b}</strong><span>${x.from} → ${x.to}</span><small>${x.km} km</small>`,i===ri?'chosen':'')).join('')}</div>
 <div class="label">When?</div><div class="days">${dates.map((d,i)=>btn('date'+i,`${d.day}<strong>${d.num}</strong>${d.month}`,i===di?'active':'')).join('')}</div>`
 if(!pop.open){pop.className='picker panel';pop.showModal()}
}
function showInfo(a){
 pop.className='panel info'
 const [title,contents]={
 help:['Help & customer care',`<p>For booking questions or feedback, email Bus Savari.</p><div class="careAddress">${address}</div>${supportLink()}<h3>Booking help</h3><p>Choose your route and date, then swipe to compare coaches. Step inside and choose a green seat. Bookings and payments are simulated.</p><h3>Driver tracking</h3><p>Sign in and enter the private tracking code from your driver. Use the speaker icon to turn swipe sounds on or off.</p>${btn('track',icon('pin')+'Track driver','wide')}`],
 account:[identity?'Your account':'Sign in',profilePanel()],
 trips:['My trips',tripsPanel()],
 clear:['Clear saved trips?', '<p>All demo tickets will be removed from '+(identity?'your account':'this browser')+'.</p>'+btn('erase','Remove tickets','cta')+btn('trips','Keep tickets','clear')],
 amenities:[c.name+' amenities',`<p>${c.extras} · Reading light · Personal screen</p><p>${c.details}</p>`]
 }[a]
 pop.innerHTML=`<div class="line"><h2>${title}</h2>${ib('close','x','Close')}</div>${contents}`
 if(!pop.open)pop.showModal()
}
pop.addEventListener('click',e=>{if(e.target===pop){const box=pop.getBoundingClientRect();if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)pop.close()}})
function stat(name,value,sub,cls=''){return `<div class="stat ${cls}"><div class="label">${name}</div><b>${value}</b><small>${sub}</small></div>`}
function bar(){return `<div class="meter"><i style="width:${100*free/seats.length}%"></i></div>`}
function showroom(){
 const min=Math.min(...seats.filter(s=>!s.taken).map(s=>s.fare))
 $('#name').innerHTML=Array.from(c.name).map((l,i)=>`<span style="--i:${i}">${l}</span>`).join('')
 $('#name').style.setProperty('--size',Math.min(26,126/c.name.length)+'cqw')
 main.innerHTML=`
 <div class="hint">Drag · scroll · swipe</div>
 ${ib('prev','left','Previous coach','prev side',23)}${ib('next','right','Next coach','next side',23)}
 <section class="panel fleet tray">
 <div class="fleetHead">
 <div class="intro" aria-live="polite">
 <div class="rating label"><b>0${ci+1}</b> / 05 <span class="ticks">${coaches.map((_,i)=>`<i class="${ci===i?'here':''}"></i>`).join('')}</span> <em>★ ${c.rating}</em> (${c.reviews} reviews)</div>
 <h1>${c.motto[0]} <i>${c.motto[1]}</i></h1>
 <p>${c.details}</p>
 ${btn('amenities',c.extras+(c.rows.length>1?' &nbsp;+2':''),'amenities')}</div>
 <div class="names">${coaches.map((x,i)=>btn('coach'+i,`<i style="--dot:${x.dot}"></i>${x.name}`,ci===i?'active':'',`aria-pressed="${ci===i}"`)).join('')}</div>
 ${btn('enter','Step inside '+c.name+icon('right',16),'cta enter',free?'':'disabled')}</div>
 <div class="stats">
 ${stat('Coach',c.type,'Multi-axle · '+c.length,'extra')}${stat('Layout',c.layout,c.spec,'extra')}
 ${stat('<span>Departs → Arrives</span><u>Dep → Arr</u>',clock(c.time)+' → '+clock(c.time+mins)+'<sup>+1</sup>',r.a+' → '+r.b)}
 ${stat('Duration',duration(mins),r.km+' km')}
 ${stat('Seats <span>left</span>',free,bar()+'of '+seats.length,'big')}
 ${stat('Fare from',free?money(min):'Full','per '+(c.beds?'berth':'seat')+'<span> · incl. A/C</span>','big fare')}
 </div></section>`
 const names=$('.names'),active=$('.names .active')
 names.scrollLeft=ci<=2?0:active.offsetLeft-names.offsetLeft+active.offsetWidth/2-names.offsetWidth/2
}
function changeCoach(next,direction=1){
 if(busy||next===ci)return
 swipe(direction)
 busy=true
 const vehicle=$('#vehicle'), ms=reduced.matches?0:320
 vehicle.animate([{translate:'0 0'},{translate:direction*110+'vw 0'}],{duration:ms,easing:'ease-in',fill:'forwards'}).finished.then(()=>{
  ci=next;reset();refresh();showroom();fit()
  vehicle.getAnimations().forEach(a=>a.cancel())
  vehicle.animate([{translate:-direction*110+'vw 0'},{translate:'0 0'}],{duration:ms*1.5,easing:'cubic-bezier(.16,.7,.24,1)'}).finished.then(()=>{busy=false;if(enterAfterTransition){enterAfterTransition=false;enter()}})
 })
 $('#name').animate([{opacity:1},{opacity:0,translate:'0 25%'}],{duration:ms})
}
function fit(){
 const tray=$('.fleet')
 if(tray){
 const top=header.getBoundingClientRect().bottom
 const bottom=tray.offsetTop
 const available=Math.max(90,bottom-top)
 const mobile=innerWidth<760&&innerHeight>innerWidth
 const w=Math.min(innerWidth*(mobile?.928:.773),available*(mobile?1.72:2.09),1680)
 road.style.width=w+'px'
 road.style.top=(top+available*(mobile?.51:.586))+'px'
 body.style.setProperty('--mid',road.style.top)
 body.style.setProperty('--ground',(top+available*(mobile?.51:.586)+w*.062)+'px')
 }
 if(scene&&(stage==='cabin'||stage==='seat'))scene.resize()
}
window.addEventListener('resize',fit)
document.fonts.ready.then(fit)
const price=ss=>ss.reduce((v,s)=>v+s.fare,0)
const chosen=s=>picks.some(x=>x.id===s.id)
const status=s=>s.taken?'taken':chosen(s)?'mine':'open'
function map(big=false){
 const rows=c.rows[deck],cols=c.cols
 const places=seats.filter(s=>s.deck===deck)
 return `<div class="plan ${big?'large':'mini'}" style="--rows:${rows};--cols:${cols}">
 <div class="matrix">${places.map(s=>{
 const title=s.id+' · '+s.position+' '+s.kind.toLowerCase()+' · '+(s.taken?'Booked':money(s.fare)+(chosen(s)?' · Selected':''))
 return btn('seat'+s.id,big?s.id:'',status(s)+(s.bed?' bed':''),`style="grid-column:${rows-s.row};grid-row:${s.col+1+(s.col>=Math.ceil(cols/2)?1:0)}" title="${title}" aria-label="${title}" ${s.taken?'disabled':''}`)
 }).join('')}</div>
 <div class="driver">◉</div></div>`
}
function cabin(){
 const large=view==='top'
 main.innerHTML=`
 <div class="glass instruction">${icon('move',15)} ${large?'Pick a seat on the map':'Drag to look around · 360°'}</div>
 <aside class="glass legend"><span>Available</span><span>Booked</span><span>Your pick</span><div><div class="label">Seats left</div><strong>${free}</strong> / ${seats.length}${bar()}</div></aside>
 ${large?`<div class="overhead">${map(true)}</div>`:''}
 <section class="panel tray selection">
 <div class="mapWrap"><div class="line label">${deck?'Upper':'Lower'} deck map <span>Front →</span></div>${map()}${large?'':`<input type="range" min="0" max="100" aria-label="Walk along aisle" value="${walking}">`}</div>
 <div class="selected">${picks.length?`<div class="label">${picks.length} selected</div><div class="tags">${picks.map(s=>btn('remove'+s.id,s.id+' ×')).join('')}</div>`:'<div class="label">No seats picked yet</div><p>Tap a green seat to see your view</p>'}</div>
 <div class="sum"><div class="label">Total</div><strong>${money(price(picks))}</strong></div>
 ${btn('continue','Continue'+icon('right',16),'cta',picks.length?'':'disabled')}
 </section>`
}
function journey(t){
 return `<div class="journey"><div><strong>${t.route.a}</strong>${t.route.from} · ${clock(t.dep)}</div>
 <div class="distance">${duration(t.arr-t.dep)}${icon('bus',22)}</div>
 <div><strong>${t.route.b}</strong>${t.route.to} · ${clock(t.arr)}${t.arr>=1440?' +1':''}</div></div>`
}
const field=(n,v)=>`<div><small>${n}</small><b>${v}</b></div>`
function seated(){
 const total=price(picks)+seat.fare
 main.innerHTML=`<div class="glass instruction">${icon('move',15)} Drag to look around · Your view</div>
 <section class="seatCard">
 <article class="paper">
 <div class="ribbon line label"><b>Boarding pass · ${c.name}</b><span>${seat.kind} · ${seat.position}</span>${deck?'Upper':'Lower'} deck</div>
 <div class="paperBody"><div>${journey({route:r,dep:c.time,arr:c.time+mins})}
 <div class="fields">${field('Date',date.label)}${field('Boarding',r.boarding[0].split(' ')[0])}${field('Type',seat.position)}${field('Fare',money(seat.fare))}</div></div>
 <div class="stub"><small>${seat.bed?'Berth':'Seat'}</small><strong>${seat.id}</strong><div class="barcode"></div></div></div>
 </article>
 <div class="actions">${btn('book','Book '+(picks.length?picks.length+1+' seats':seat.id)+' · '+money(total)+icon('right',15),'cta')}${btn('add','＋ Add & pick more')}</div>
 <div class="actions">${btn('aisle',icon('left',14)+'Back to aisle')}${btn('upgrade','See '+coaches[(ci+1)%5].name+icon('right',14))}</div>
 </section>`
}
function costs(){
 const base=price(picks),gst=Math.round(base*.05),fee=78,extras=(form.insurance?39*picks.length:0)+(form.dinner?149*picks.length:0)+(form.flex?99:0)
 return {base,gst,fee,extras,total:base+gst+fee+extras}
}
const departure=()=>c.time+[0,25,55][form.board]
const arrival=()=>c.time+mins+[-40,0,45][form.drop]
const title=(i,text)=>`<h3 class="label"><span>${i}</span>${text}</h3>`
function checkout(){
 const stops=(key,points,values)=>points.map((p,i)=>`<label class="option"><input type="radio" name="${key}" value="${i}" ${form[key]==i?'checked':''}>${p}<small>${clock(values[i])}</small></label>`).join('')
 const input=(n,placeholder,attrs='',d='')=>`<input type="text" aria-label="${placeholder}" placeholder="${placeholder}" name="${n}" value="${esc(form[n]??d)}" maxlength="64" ${attrs}>`
 const extra=(key,text,cost)=>`<label class="option"><input type="checkbox" name="${key}" ${form[key]?'checked':''}>${text}<small>+ ${money(cost)}</small></label>`
 main.innerHTML=`<form class="panel checkout" id="buy">
 <div class="line"><div><div class="label">Step 2 of 2</div><h2>Review <i>& pay</i></h2></div>${btn('aisle',icon('left',14)+'Seats')}</div>
 <div class="scroll">
 <div class="summary"><div class="line label">${c.name} · ${c.type}<span>${date.label}</span></div>
 <div id="times"></div><div class="tags">${picks.map(s=>`<span>${s.id} · ${money(s.fare)}</span>`).join('')}</div></div>
 ${title(1,'Boarding point')}${stops('board',r.boarding,[0,25,55].map(m=>c.time+m))}
 ${title(2,'Dropping point')}${stops('drop',r.drops,[-40,0,45].map(m=>c.time+mins+m))}
 ${title(3,'Passengers')}<p>Use sample details for this demo. ${identity?'Tickets and passenger names are saved to your account.':'Guest tickets are saved on this browser.'}</p>
 ${picks.map((s,i)=>`<div class="passenger"><b>${s.id}</b>${input('name'+s.id,'Passenger '+(i+1),'',i===0?profile:'')}${input('age'+s.id,'Age','inputmode="numeric" pattern="([1-9]|[1-9][0-9]|1[01][0-9]|120)" title="Enter an age from 1 to 120"')}</div>`).join('')}
 ${title(4,'Contact')}<div class="contact">${input('phone','10-digit mobile number','inputmode="tel" pattern="[0-9]{10}" title="Enter 10 digits"')}<input aria-label="Email address" type="email" placeholder="Email address" name="email" value="${esc(form.email)}"></div>
 ${title(5,'Add-ons')}${extra('insurance','Travel insurance',39*picks.length)}${extra('flex','Free cancellation',99)}${c.name==='Monarch'?'':extra('dinner','Dinner box',149*picks.length)}
 ${title(6,'Payment method')}<div class="methods">${['UPI','Card','Net banking'].map(x=>`<label class="option"><input type="radio" name="method" value="${x}" ${form.method===x?'checked':''}>${x}</label>`).join('')}</div>
 ${title(7,'Fare summary')}<div id="bill"></div>
 </div>
 <footer class="line"><div><div class="label">To pay</div><strong id="total"></strong></div><div><button class="cta">${icon('lock')}Pay securely</button><small>Demo only · No real payment</small></div></footer></form>`
 recalc()
}
function recalc(){
 const v=costs()
 $('#times').innerHTML=`<div class="line"><div><strong>${clock(departure())}</strong>${r.from}</div><div class="distance">${icon('bus')}${duration(arrival()-departure())}</div><div><strong>${clock(arrival())}<sup>+1</sup></strong>${r.to}</div></div>`
 $('#bill').innerHTML=['Base fare','Add-ons','GST (5%)','Booking fee','Total'].map((x,i)=>`<div class="line">${x}<b>${money([v.base,v.extras,v.gst,v.fee,v.total][i])}</b></div>`).join('')
 $('#total').textContent=money(v.total)
}
function confirmTrip(){
 const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
 const pnr=Array.from(crypto.getRandomValues(new Uint8Array(9)),v=>alphabet[v%alphabet.length]).join('')
 trip={pnr,coach:c.name,type:c.type,route:r,date,dep:departure(),arr:arrival(),pickup:r.boarding[form.board],drop:r.drops[form.drop],seats:picks.map((s,i)=>({...s,passenger:form['name'+s.id]?.trim()||'Passenger '+(i+1)})),total:costs().total}
 trips.unshift(trip)
 if(identity){
  request('save',{ticket:trip}).then(()=>syncFailed=false).catch(()=>{syncFailed=true;note('Ticket sync failed. Print a copy now.')})
 }else if(!save('trips',trips))note('Saved for this session only')
 go('paying')
 setTimeout(()=>go('ticket'),reduced.matches?150:2400)
}
function ticket(){
 const t=trip
 main.innerHTML=`<div class="final">
 <article class="paper ticket">
 <div class="ribbon line"><div><div class="label">Bus Savari · Demo e-ticket · ${t.type}</div><strong>${t.coach}</strong></div><b>${icon('check',21)} Booking confirmed</b><div class="ref"><small>PNR</small>${t.pnr}</div></div>
 <div class="paperBody"><div>${journey(t)}
 <div class="fields">${field('Date',t.date.label+' '+t.date.id.slice(0,4))}${field('Boarding at',t.pickup)}${field('Dropping at',t.drop)}${field('Coach',t.coach)}${field('Demo total',money(t.total))}${field('Distance',t.route.km+' km')}</div>
 ${t.seats.map(s=>`<div class="person"><strong>${s.id}</strong><b>${esc(s.passenger)}</b><span>${s.kind} · ${s.position}</span></div>`).join('')}</div>
 <div class="stub"><div id="qr"></div><p>Demo ticket only<br>Not valid for travel</p><div class="barcode"></div></div></div></article>
 <div class="actions">${btn('home','Book another trip','cta')}${btn('print',icon('print')+'Download / print')}${btn('calendar',icon('calendar')+'Add to calendar')}${trackButton()}${supportLink(t.pnr)}</div></div>`
 const qr=qrcode(0,'M')
 qr.addData(['BUS SAVARI DEMO',t.pnr,t.coach,t.date.id,t.route.a+'-'+t.route.b,t.seats.map(x=>x.id).join(',')].join(' | '));qr.make()
 $('#qr').innerHTML=qr.createSvgTag(4,12)
}
function calendar(){
 const stamp=m=>new Date(Date.parse(trip.date.id+'T00:00:00+05:30')+60000*m).toISOString().replace(/[-:]/g,'').replace('.000','')
 const data=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Bus Savari//Demo//EN','BEGIN:VEVENT','UID:'+trip.pnr+'@bussavari.demo','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+/,''),
 'DTSTART:'+stamp(trip.dep),'DTEND:'+stamp(trip.arr),'SUMMARY:Bus Savari demo - '+trip.route.from+' to '+trip.route.to,'LOCATION:'+trip.pickup,'DESCRIPTION:Demo only - '+trip.coach+' - PNR '+trip.pnr,'END:VEVENT','END:VCALENDAR',''].join('\r\n')
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([data],{type:'text/calendar'}));link.download='Bus-Savari-'+trip.pnr+'.ics';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000)
}
let loading,enterAfterTransition=false
function setScene(){
 if(!['seat','cabin'].includes(stage)||view==='top'&&stage==='cabin'){scene?.pause();return}
 if(scene){scene.show(c,seats,picks,seat,deck,walking);if(scene.fallback)$('.instruction').innerHTML=icon('move',15)+(seat?'Drag to pan · '+seat.kind+' preview':'Drag to pan · Use the seat map');return}
 if(!loading)loading=import('./scene.js').then(({Cabin})=>{scene=new Cabin($('#scene'),select);setScene()}).catch(()=>{$('#scene').hidden=true;$('.instruction').textContent='Select a seat on the map'})
}
function go(to){
 if(pop.open)pop.close()
 stage=body.dataset.stage=to
 if(to==='home'){reset();refresh()}
 if(to==='cabin')seat=null
 body.dataset.view=view
 headerBar()
 if(to==='home')showroom()
 if(to==='cabin')cabin()
 if(to==='seat')seated()
 if(to==='checkout')checkout()
 if(to==='paying')main.innerHTML='<article class="panel processing"><h2>Confirming your journey</h2>'+['Checking seats','Simulating payment','Creating your ticket'].map((v,i)=>`<p style="--i:${i}">${icon('check')}${v}</p>`).join('')+'</article>'
 if(to==='ticket')ticket()
 fit();setScene()
}
function select(id){
 const s=seats.find(x=>x.id===id)
 if(!s||s.taken||stage!=='cabin')return
 if(chosen(s)){picks=picks.filter(x=>x!==s);go('cabin');return}
 if(picks.length>=6)return note('Choose up to six seats per booking')
 seat=s;deck=s.deck;go('seat')
}
function cycle(d){changeCoach((ci+d+5)%5,d)}
function walk(v){walking=Math.max(0,Math.min(100,v));const range=$('[type=range]');if(range)range.value=walking;scene?.walk(walking)}
function enter(){
 if(busy)return
 busy=true
 road.classList.add('entering')
 setTimeout(()=>{go('cabin');road.classList.remove('entering');busy=false},reduced.matches?0:570)
}
document.addEventListener('click',e=>{
 const el=e.target.closest('[data-act]');if(!el||stage==='paying')return
 if(busy){if(el.dataset.act==='enter'&&!road.classList.contains('entering'))enterAfterTransition=true;return}
 const a=el.dataset.act
 if(['trips','account','track'].includes(a)&&!ready){
  pop.className='panel info';pop.innerHTML='<p>Checking your account…</p>';pop.dataset.waiting=a
  if(!pop.open)pop.showModal()
  return
 }
 if(a==='sound'){toggleAudio();el.outerHTML=soundButton();note(sound?'Swipe sound on':'Swipe sound off');return}
 if(Object.hasOwn(live,a)){live[a]();return}
 if(a==='home')go('home')
 else if(a==='route')showRoute()
 else if(a.startsWith('route')){ri=Number(a.slice(5));refresh();headerBar();showroom();fit();showRoute();$('.chosen')?.focus()}
 else if(a.startsWith('date')){di=Number(a.slice(4));go('home')}
 else if(a==='close')pop.close()
 else if(['help','account','trips','clear','amenities'].includes(a))showInfo(a)
 else if(a==='erase'){
   const clear=()=>{trips=[];if(!identity)save('trips',[]);go('home')}
   if(identity)request('clear').then(clear).catch(()=>{pop.close();note('Unable to clear tickets. Try again.')})
   else clear()
 }
 else if(a.startsWith('ticket')){trip=trips[Number(a.slice(6))];go('ticket')}
 else if(a==='prev'||a==='next')cycle(a==='next'?1:-1)
 else if(a.startsWith('coach'))changeCoach(+a.slice(5),+a.slice(5)>ci?1:-1)
 else if(a==='enter')enter()
 else if(a==='walk'||a==='top'){view=a;go('cabin')}
 else if(a==='upper'||a==='lower'){deck=+(a==='upper');go('cabin')}
 else if(a.startsWith('seat'))select(a.slice(4))
 else if(a.startsWith('remove')){picks=picks.filter(s=>s.id!==a.slice(6));go('cabin')}
 else if(a==='aisle')go('cabin')
 else if(a==='upgrade'){ci=(ci+1)%coaches.length;go('home')}
 else if(a==='add'||a==='book'){picks.push(seat);seat=null;go(a==='add'?'cabin':'checkout')}
 else if(a==='continue'&&picks.length)go('checkout')
 else if(a==='print')window.print()
 else if(a==='calendar')calendar()
})
document.addEventListener('input',e=>{
 const t=e.target
 if(t.type==='range')walk(+t.value)
 if(t.closest('#buy')){form[t.name]=t.type==='checkbox'?t.checked:t.value;recalc()}
})
document.addEventListener('submit',e=>{
 e.preventDefault()
 if(e.target.id==='profile'){profile=e.target.elements.name.value.trim();save(accountKey(),profile);pop.close();note('Profile saved on this browser')}
 if(e.target.id==='buy')confirmTrip()
})
let start, lastWheel=0
window.addEventListener('wheel',e=>{
 if(pop.open||Math.abs(e.deltaY)+Math.abs(e.deltaX)<6||e.target.closest('.names,.tray .tags'))return
 const d=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY
 if(stage==='home'&&performance.now()-lastWheel>850&&!busy){lastWheel=performance.now();cycle(Math.sign(d))}
 if(stage==='cabin'&&view==='walk')walk(walking+d*.045)
},{passive:true})
window.addEventListener('keydown',e=>{
 if(pop.open||busy)return
 if(e.key==='Escape'&&['checkout','cabin','seat','ticket'].includes(stage)){go(['seat','checkout'].includes(stage)?'cabin':'home');return}
 if(e.target.matches('input'))return
 if(stage==='home'&&['ArrowLeft','ArrowRight'].includes(e.key))cycle(e.key==='ArrowLeft'?-1:1)
 if(stage==='cabin'&&view==='walk'&&e.key.startsWith('Arrow')){e.preventDefault();walk(walking+(['ArrowUp','ArrowRight'].includes(e.key)?7:-7))}
})
window.addEventListener('pointerdown',e=>{
 if(stage==='home'&&!pop.open)wakeAudio()
 if(pop.open||e.target.closest('button,header,section,aside,dialog,form'))return
 start={x:e.clientX,y:e.clientY,stage}
})
window.addEventListener('pointermove',e=>{
 if(!start&&e.pointerType==='mouse'&&innerWidth>759&&stage==='home'&&!busy&&!reduced.matches){road.style.setProperty('--dx',(e.clientX/innerWidth-.5)*12+'px');return}
 if(!start||start.stage!==stage||!['cabin','seat'].includes(stage)||stage==='cabin'&&view==='top')return
 const dx=e.clientX-start.x,dy=e.clientY-start.y
 if(!start.drag&&Math.hypot(dx,dy)<4)return
 scene?.turn(dx,dy);start.x=e.clientX;start.y=e.clientY;start.drag=true
})
window.addEventListener('pointercancel',()=>start=null)
window.addEventListener('pointerup',e=>{
 if(!start)return
 const dx=e.clientX-start.x
 if(stage==='home'&&start.stage==='home'&&Math.abs(dx)>38)cycle(dx<0?1:-1)
 if(stage==='cabin'&&view==='walk'&&!start.drag&&e.target===main)scene?.hit(e.clientX,e.clientY)
 start=null
})
go('home')
getAccount()
if(!reduced.matches){
 const mark=$('.brand'),x=innerWidth/2-mark.offsetWidth/2-mark.offsetLeft,y=innerHeight/2-mark.offsetHeight/2-mark.offsetTop
 mark.animate([{transform:`translate(-120%,${y}px) scale(1.6)`,opacity:0},{transform:`translate(${x}px,${y}px) scale(1.65)`,opacity:1,offset:.36},{transform:`translate(${x}px,${y}px) scale(1.65)`,offset:.53},{transform:'none'}],{duration:1100,easing:'cubic-bezier(.33,.02,.22,1)'})
}
window.requestIdleCallback?.(()=>{import('./scene.js');let image=new Image();image.src='cabin.png'})
