import {z} from 'zod'
export const driverAllowed=user=>!!user?.userId && user.email?.toLowerCase()==='nivashnivash868@gmail.com'
const safe=z.string().min(1).max(90).regex(/^[^<>\u0000-\u001f]*$/)
const number=z.number().int().min(0).max(200000)
const code=z.string().regex(/^[A-F0-9]{16}$/)
const fix=z.object({
 latitude:z.number().min(-90).max(90),longitude:z.number().min(-180).max(180),
 accuracy:z.number().nonnegative().max(1000000),speed:z.number().nonnegative().nullable(),
 observed:z.number().int().positive()
})
const ticket=z.object({
 pnr:z.string().regex(/^[A-Z2-9]{9}$/),coach:safe,type:safe,
 route:z.object({a:safe,b:safe,from:safe,to:safe,km:number}),
 date:z.object({id:z.string().regex(/^\d{4}-\d\d-\d\d$/),label:safe}),
 dep:number,arr:number,pickup:safe,drop:safe,total:number,
 seats:z.array(z.object({id:z.string().regex(/^[A-Z0-9]{2,3}$/),kind:safe,position:safe,passenger:z.string().max(64)})).min(1).max(6)
})
const fail=[400,{error:'Please check your details and try again.'}]
const gone=[404,{error:'No live signal. Check the code or ask the driver to start sharing.'}]
const forbidden=[403,{error:'Only the authorised driver can share a location.'}]
const lifetime=60000
export async function runAction(db,user,body,now=Date.now()){
 if(!user?.userId)return [401,{error:'Sign in to continue.'}]
 const owner=user.userId
 const query=(sql,...args)=>db.prepare(sql).bind(...args)
 switch(body?.action){
  case 'list':{
   const rows=await query('SELECT document FROM tickets WHERE owner=? ORDER BY created DESC LIMIT 100',owner).all()
   return [200,{trips:rows.results.map(t=>JSON.parse(t.document))}]
  }
  case 'save':{
   const result=ticket.safeParse(body.ticket)
   if(!result.success)return fail
   await query('INSERT OR IGNORE INTO tickets (owner,pnr,document,created) VALUES(?,?,?,?)',owner,result.data.pnr,JSON.stringify(result.data),now).run()
   return [200,{saved:true}]
  }
  case 'clear':{
   await query('DELETE FROM tickets WHERE owner=?',owner).run()
   return [200,{cleared:true}]
  }
  case 'publish':{
   if(!driverAllowed(user))return forbidden
   const data=fix.safeParse(body.fix)
   if(!data.success||!code.safeParse(body.code).success||!['Zephyr','Volt','Orion','Eclipse','Monarch'].includes(body.coach)||!Number.isInteger(body.route)||body.route<0||body.route>4)return fail
   const f=data.data
   if(now-f.observed>45000||f.observed-now>15000)return [409,{error:'Waiting for a fresh GPS reading.'}]
   if(body.start===true){
    await query('INSERT OR REPLACE INTO live_driver(owner,code,route,coach,latitude,longitude,accuracy,speed,observed,updated) VALUES(?,?,?,?,?,?,?,?,?,?)',owner,body.code,body.route,body.coach,f.latitude,f.longitude,f.accuracy,f.speed,f.observed,now).run()
   }else{
    const result=await query('UPDATE live_driver SET latitude=?,longitude=?,accuracy=?,speed=?,observed=?,updated=? WHERE owner=? AND code=? AND observed<=? AND updated>?',f.latitude,f.longitude,f.accuracy,f.speed,f.observed,now,owner,body.code,f.observed,now-lifetime).run()
    if(!result.meta.changes)return gone
   }
   return [200,{updated:now}]
  }
  case 'stop':{
   if(!driverAllowed(user))return forbidden
   if(!code.safeParse(body.code).success)return fail
   await query('DELETE FROM live_driver WHERE owner=? AND code=?',owner,body.code).run()
   return [200,{stopped:true}]
  }
  case 'locate':{
   if(!code.safeParse(body.code).success)return gone
   const row=await query('SELECT route,coach,latitude,longitude,accuracy,speed,updated FROM live_driver WHERE code=? AND updated>? AND observed>?',body.code,now-lifetime,now-lifetime).first()
   if(!row){await query('DELETE FROM live_driver WHERE updated<=? OR observed<=?',now-lifetime,now-lifetime).run();return gone}
   return [200,{fix:row,age:Math.max(0,now-row.updated)}]
  }
  default:return fail
 }
}
