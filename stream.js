// Synthesize a small stream entirely offline. The same PCM feeds Web Audio and macOS.
function brook(seconds=36,rate=24000,seed=34687){
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const n=seconds*rate,blend=rate*2
 const channels=[new Float32Array(n+blend),new Float32Array(n+blend)]
 // Water over rocks: low turbulent flow, brighter splashes, slow independent swells.
 for(const data of channels){
   let low=0,mid=0,air=0,drift=0,rush=0,foam=0
   for(let i=0;i<data.length;i++){
     const noise=random()*2-1
     low+=.06*(noise-low);mid+=.30*(noise-mid);air+=.73*(noise-air)
     drift+=.016*(low-drift)
     rush+=.00012*(random()-.5-rush)
     foam+=.0014*(random()-.5-foam)
     data[i]=(.27+8*rush)*(low-drift)+(.098+1.8*foam)*(mid-low)+.021*(air-mid)
   }
 }
 // Short, rising resonances of bubbles bursting at varying depths.
 for(let i=0;i<(seconds+2)*165;i++){
   let at=Math.floor(random()*(n+blend)),pan=random(),f=340+random()**2*2400
   const length=(.014+random()*.057)*rate,amp=.009+.045*random()**3
   const rise=.03+random()*.25,omega=2*Math.PI*f/rate
   for(let k=0;k<length && at+k<n+blend;k++){
     const u=k/length
     const v=amp*Math.sin(omega*k*(1+rise*u))*Math.exp(-5*u)*Math.min(u*18,1)
     channels[0][at+k]+=v*(1-pan);channels[1][at+k]+=v*pan
   }
 }
 return channels.map((data,ch)=>{
   for(let i=0;i<blend;i++){
     const angle=i/blend*Math.PI/2
     data[i]=data[i]*Math.sin(angle)+data[n+i]*Math.cos(angle)
   }
   return data.subarray(0,n)
 })
}
if(typeof module!=='undefined')module.exports=brook
