let audio
const storeKey='bs:swipe-sound'
export let sound=true
try{sound=localStorage.getItem(storeKey)!=='off'}catch{}
export function wakeAudio(){
 if(!sound)return
 try{
  if(!audio)audio=new (window.AudioContext||window.webkitAudioContext)()
  if(audio.state==='suspended')audio.resume().catch(()=>{})
 }catch{}
}
export function toggleAudio(){
 sound=!sound
 try{localStorage.setItem(storeKey,sound?'on':'off')}catch{}
 if(sound)swipe(1)
}
export function swipe(direction){
 if(!sound)return
 wakeAudio()
 if(!audio||audio.state==='closed')return
 // Band-limited air noise moves across the stereo field with the coach.
 const start=audio.currentTime+.008,len=.49
 const wave=audio.createBuffer(1,Math.floor(audio.sampleRate*len),audio.sampleRate)
 const samples=wave.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
 const noise=audio.createBufferSource(),filter=audio.createBiquadFilter(),vol=audio.createGain()
 noise.buffer=wave;filter.type='bandpass';filter.Q.value=.72
 filter.frequency.setValueAtTime(240,start)
 filter.frequency.exponentialRampToValueAtTime(1500,start+.195)
 filter.frequency.exponentialRampToValueAtTime(170,start+len)
 vol.gain.setValueAtTime(0,start);vol.gain.linearRampToValueAtTime(.16,start+.2);vol.gain.exponentialRampToValueAtTime(.0001,start+len)
 const end=noise.connect(filter).connect(vol)
 if(audio.createStereoPanner){
  const pan=audio.createStereoPanner();pan.pan.setValueAtTime(-direction*.7,start);pan.pan.linearRampToValueAtTime(direction*.7,start+len);end.connect(pan).connect(audio.destination)
 }else end.connect(audio.destination)
 noise.start(start)
}
export const address='nivashnivash868@gmail.com'
export function mailto(pnr){
 const subject='Bus Savari support'+(pnr?' · '+pnr:'')
 return 'mailto:'+address+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent('Hello Bus Savari,\n\n'+(pnr?'I need help with my trip '+pnr+'.\n':'')+'I would like help with ')
}
