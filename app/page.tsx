'use client'
import { useEffect } from 'react'
export default function BusSavari(){
 useEffect(()=>{
   const script=document.createElement('script')
   script.src='/app.js';script.type='module'
   document.body.appendChild(script)
   const qr=document.createElement('script')
   qr.src='/lib/qrcode.js'
   document.head.appendChild(qr)
 },[])
 return <>
 <div id="world" aria-hidden="true"><div id="track"/><div id="road"><div id="name"/><div id="vehicle">
 <img src="/coach.png" alt="" draggable={false}/><img className="glazing" src="/coach.png" alt=""/><img className="glazing nose" src="/coach.png" alt=""/>
 </div></div></div>
 <div id="interior"><div id="still"/><canvas id="scene"/></div>
 <header/><main/><dialog id="popup"/><div id="toast" role="status"/><div id="broadcast"/>
 </>
}
