export const coaches = [
 {name:'Zephyr',type:'A/C Recliner',layout:'2+2',spec:'Extra legroom',length:'12 m',motto:['Lean back.','Let the miles drift by.'],details:'Wide reclining seats with calf supports and individual reading lights.',extras:'Wi-Fi · Charging · Water · Reading light',time:1200,mins:660,price:799,rows:[10],cols:4,booked:14,rating:'4.5',reviews:'2,418',h:173,dot:'#28e1be',rotate:-58},
 {name:'Volt',type:'Electric A/C Seater',layout:'2+1',spec:'Single seats on the right',length:'12 m',motto:['All electric.','Quiet all the way.'],details:'A quiet electric ride with roomy reclining seats and a single-seat row.',extras:'Wi-Fi · USB-C · Water · Reading light',time:1230,mins:690,price:949,rows:[11],cols:3,booked:9,rating:'4.7',reviews:'1,825',h:195,dot:'#4adaff',rotate:-30},
 {name:'Orion',type:'A/C Seater + Sleeper',layout:'2+1',spec:'Recliners below, berths above',length:'14.9 m',motto:['Recline below.','Stretch out above.'],details:'Semi-sleeper recliners on the lower deck, private sleeper berths stacked above.',extras:'Wi-Fi · Charging · Blanket · Water',time:1290,mins:615,price:1099,upper:1499,rows:[10,5],cols:3,booked:11,rating:'4.6',reviews:'3,172',h:221,dot:'#ffc75e',rotate:0},
 {name:'Eclipse',type:'A/C Sleeper',layout:'2+1',spec:'Two sleeper decks',length:'14.9 m',motto:['Draw the curtains.','Sleep till sunrise.'],details:'Full-length sleeper berths with privacy curtains, pillows and soft bedding.',extras:'Wi-Fi · Charging · Blanket · Water',time:1320,mins:630,price:1399,upper:1299,rows:[6,6],cols:3,beds:true,booked:12,rating:'4.8',reviews:'2,637',h:349,dot:'#ff5678',rotate:125},
 {name:'Monarch',type:'A/C Private Suite',layout:'1+1',spec:'Individual window suites',length:'14.9 m',motto:['Your own suite.','Your own sky.'],details:'Private window suites with individual screens, plush duvets and warm reading lamps.',extras:'Wi-Fi · Charging · Duvet · Dinner',time:1350,mins:600,price:1899,upper:1799,rows:[5,5],cols:2,beds:true,booked:7,rating:'4.9',reviews:'984',h:32,dot:'#ecd2ad',rotate:176}
]
export const routes = [
 ['Bengaluru','Goa','BLR','GOI',560,1,615,['Majestic Bus Stand','Yeshwanthpur','Nelamangala Toll'],['Mapusa','Panaji Kadamba','Margao']],
 ['Bengaluru','Hyderabad','BLR','HYD',575,1.08,570,['Majestic Bus Stand','Hebbal','Yelahanka'],['Shamshabad','Lakdi Ka Pul','Miyapur']],
 ['Chennai','Bengaluru','MAA','BLR',345,.72,390,['Koyambedu','Maduravoyal','Poonamallee'],['Electronic City','Silk Board','Majestic Bus Stand']],
 ['Mumbai','Goa','BOM','GOI',590,1.18,710,['Dadar East','Sion Circle','Vashi Plaza'],['Mapusa','Panaji Kadamba','Margao']],
 ['Chennai','Kochi','MAA','COK',690,1.25,765,['Koyambedu','Guindy','Tambaram'],['Aluva','Edappally','Vyttila Hub']]
].map(([from,to,a,b,km,factor,mins,boarding,drops])=>({from,to,a,b,km,factor,mins,boarding,drops}))
export const money = n=>'₹'+n.toLocaleString('en-IN')
export const clock=m=>[Math.floor(m/60)%24,m%60].map(n=>String(n).padStart(2,'0')).join(':')
export const duration=m=>Math.floor(m/60)+'h '+String(m%60).padStart(2,0)+'m'
const today=new Date(new Date().toLocaleString('en-US',{timeZone:'Asia/Kolkata'}))
export const dates=Array.from({length:7},(_,i)=>{
 const d=new Date(today.getFullYear(),today.getMonth(),today.getDate()+i,12)
 const fmt=opts=>d.toLocaleDateString('en-GB',opts)
 const day=fmt({weekday:'short'}), num=d.getDate(),month=fmt({month:'short'})
 return {day,num,month,label:day+', '+num+' '+month,id:[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(num).padStart(2,'0')].join('-')}
})
export function inventory(c,r,date,trips){
 let seed=17
 for(const letter of c.name+r.a+r.b+date.id)seed=(Math.imul(seed,31)+letter.charCodeAt(0))>>>0
 const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const bookedCount=c.booked+(c.name==='Orion'&&r.b==='GOI'&&r.a==='BLR'&&date===dates[0]?0:Math.floor(random()*7)-3)
 const seats=c.rows.flatMap((rows,deck)=>Array.from({length:rows*c.cols},(_,i)=>{
  const row=Math.floor(i/c.cols),col=i%c.cols,bed=!!(deck||c.beds)
  const id=bed?(deck?'U':'L')+(i+1):(row+1)+String.fromCharCode(65+col)
  const position=col===0||col===c.cols-1?'Window':'Aisle'
  const kind=c.cols===2?'Suite':bed?'Sleeper':'Recliner'
  const fare=Math.round((deck?c.upper:c.price)*r.factor/10)*10-1
  return {id,deck,row,col,position,kind,bed,fare,score:random()}
 }))
 seats.slice().sort((a,b)=>a.score-b.score).slice(0,bookedCount).forEach(s=>s.taken=true)
 for(const t of trips)if(t.coach===c.name&&t.date.id===date.id&&t.route.a===r.a&&t.route.b===r.b)for(const s of seats)if(t.seats.some(x=>x.id===s.id))s.taken=true
 return seats
}
