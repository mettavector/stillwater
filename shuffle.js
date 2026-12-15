function waterBag(random=Math.random){
 let bag=[],last
 return ()=>{
   if(!bag.length){
     bag=[0,1,2,3,4,5]
     for(let i=bag.length-1;i>0;i--){
       const j=Math.floor(random()*(i+1))
       ;[bag[i],bag[j]]=[bag[j],bag[i]]
     }
     if(bag[5]===last){
       const j=Math.floor(random()*5)
       ;[bag[5],bag[j]]=[bag[j],bag[5]]
     }
   }
   return last=bag.pop()
 }
}
// Schedule on the audio clock, with the next crossfade ready well ahead of time.
function waterShuffle(context,output,next,seconds=36,overlap=4){
 const live=new Set()
 let stopped=false,at=0,preload
 function enqueue(){
   if(stopped)return
   const which=next()
   const base=brook(seconds,24000,1+Math.floor(Math.random()*2147483645))
   const samples=which?mix(which,base,detail(which,seconds)):base
   const buffer=context.createBuffer(2,samples[0].length,24000)
   samples.forEach((data,i)=>buffer.copyToChannel(data,i))
   const node=context.createBufferSource(),gain=context.createGain()
   node.buffer=buffer
   node.connect(gain).connect(output)
   const start=Math.max(at,context.currentTime+.02)
   const curve=Float32Array.from({length:129},(_,i)=>Math.sin(i*Math.PI/256))
   gain.gain.setValueCurveAtTime(curve,start,at?overlap:.15)
   gain.gain.setValueCurveAtTime(curve.slice().reverse(),start+seconds-overlap,overlap)
   at=start+seconds-overlap
   const entry={node,which,start}
   live.add(entry)
   node.onended=()=>{live.delete(entry);node.disconnect();gain.disconnect();enqueue()}
   node.start(start)
 }
 enqueue()
 preload=setTimeout(enqueue,250)
 return {
   current(){return [...live].reverse().find(e=>e.start<=context.currentTime)?.which},
   stop(){
     stopped=true;clearTimeout(preload)
     for(const {node} of live)node.stop()
     live.clear()
   }
 }
}
if(typeof module!=='undefined')module.exports={waterBag,waterShuffle}
