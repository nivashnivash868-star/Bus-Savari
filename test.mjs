import {inventory, coaches, routes, dates} from './public/data.js'
import assert from 'node:assert/strict'
import {Texture,BoxGeometry} from './public/lib/three.module.min.js'
globalThis.matchMedia=()=>({matches:false})
const {Cabin}=await import('./public/scene.js')
let n=0
for(let c of coaches){
 for(let r of routes)for(let d of dates){
  let seats=inventory(c,r,d,[])
  assert.deepEqual(seats,inventory(c,r,d,[]))
  assert.equal(new Set(seats.map(s=>s.id)).size,seats.length)
  assert.ok(seats.every(s=>s.fare>0&&s.fare%10===9))
  let booking=seats.find(s=>!s.taken)
  assert(inventory(c,r,d,[{route:r,date:d,coach:c.name,seats:[booking]}]).find(s=>s.id===booking.id).taken)
  n++
 }
 const cabin=Object.create(Cabin.prototype)
 cabin.shapes={box:new BoxGeometry()}
 cabin.aisle=c.cols===3?.345:0
 cabin.pic=new Texture();cabin.wood=new Texture()
 const seats=inventory(c,routes[0],dates[0],[])
 cabin.build(c,seats,[])
 assert.equal(new Set(cabin.hits.flatMap(s=>s.userData.ids)).size,seats.length)
 console.log(c.name,seats.length,'interactive seats')
}
console.log(n,'itineraries passed')
