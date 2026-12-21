import {env} from 'cloudflare:workers'
import {getChatGPTUser,chatGPTSignInPath,chatGPTSignOutPath} from '../../chatgpt-auth'
import {runAction, driverAllowed} from '../../../lib/savari.mjs'
export const dynamic='force-dynamic'
const reply=(data:unknown,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'private, no-store, max-age=0','Vary':'Cookie'}})
export async function GET(){
 const visitor=await getChatGPTUser()
 return reply({
  signIn:chatGPTSignInPath('/'),signOut:chatGPTSignOutPath('/'),
  user:visitor?{name:visitor.displayName,email:visitor.email,driver:driverAllowed(visitor)}:null
 })
}
export async function POST(req:Request){
 const visitor=await getChatGPTUser()
 if(!visitor)return reply({error:'Please sign in to continue.'},401)
 if(req.headers.get('x-savari')!=='1'||!req.headers.get('content-type')?.startsWith('application/json')||req.headers.get('sec-fetch-site')==='cross-site')return reply({error:'This action requires Bus Savari.'},403)
 if(!env.DB)return reply({error:'Service temporarily unavailable.'},503)
 const raw=await req.text()
 if(raw.length>10000)return reply({error:'Request too large.'},413)
 try{
  const [status,result]=await runAction(env.DB,visitor,JSON.parse(raw))
  return reply(result,Number(status))
 }catch(e){
  if(e instanceof SyntaxError)return reply({error:'Invalid request.'},400)
  return reply({error:'Unable to update Bus Savari. Please retry.'},503)
 }
}
