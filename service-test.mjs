import {runAction} from './lib/savari.mjs'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {coaches,routes,dates,inventory} from './public/data.js'
const sql=new DatabaseSync(':memory:')
sql.exec(readFileSync('drizzle/0000_small_the_phantom.sql','utf8'))
const db={prepare(stmt){return {bind(...args){const q=sql.prepare(stmt);return {
 run(){return {meta:q.run(...args)}},first(){return q.get(...args)},all(){return {results:q.all(...args)}}
}}}}}
const driver={userId:'sample-owner',email:'nivashnivash868@gmail.com'},user={userId:'example-rider',email:'example@example.org'}
const now=Date.now()
const query=(person,data,offset=0)=>runAction(db,person,data,now+offset)
const code='A123B456C789D012'
const info={action:'publish',code,route:1,coach:'Orion',fix:{latitude:12,longitude:78,speed:null,accuracy:30,observed:now},start:true}
const fetchPoint={action:'locate',code}
const expect=async(promise,status)=>assert.equal((await promise)[0],status)
await expect(query(null,info),401)
await expect(query(user,info),403)
await expect(query(driver,{...info,fix:{...info.fix,latitude:92}}),400)
await expect(query(driver,info),200)
await expect(query(null,fetchPoint),401)
await expect(query(user,{...fetchPoint,code:'AA11BB22CC33DD44'}),404)
await expect(query(user,fetchPoint),200)
await expect(query(driver,{...info,start:false,fix:{...info.fix,latitude:13,observed:now+1000}},1000),200)
assert.equal((await query(user,fetchPoint,2000))[1].fix.latitude,13)
assert.equal(sql.prepare('select count(*) as count from live_driver').get().count,1)
await expect(query(user,{action:'stop',code}),403)
await expect(query(driver,{action:'stop',code}),200)
await expect(query(user,fetchPoint),404)
await expect(query(driver,{...info,start:false}),404)
await expect(query(driver,info),200)
await expect(query(user,fetchPoint,61000),404)
console.log('GPS access, updates, stop, expiry and validation passed')
const c=coaches[2],r=routes[0],date=dates[0]
const seat=inventory(c,r,date,[]).find(s=>!s.taken)
const t={pnr:'ABCDEF234',coach:c.name,type:c.type,route:r,date,dep:c.time,arr:c.time+615,pickup:r.boarding[0],drop:r.drops[0],seats:[{...seat,passenger:'Passenger 1'}],total:1232}
await expect(query(user,{action:'save',ticket:t}),200)
assert.equal((await query(user,{action:'list'}))[1].trips[0].pnr,t.pnr)
assert.equal((await query(driver,{action:'list'}))[1].trips.length,0)
await expect(query(user,{action:'clear'}),200)
assert.equal((await query(user,{action:'list'}))[1].trips.length,0)
console.log('Account ticket storage and isolation passed')
