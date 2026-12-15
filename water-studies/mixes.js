// The original and five variations, all starting from the same Stillwater PCM.
// dry blend, low-pass smoothing, current, ripple strength, time between drops, drop level
const mixes=[
 [1,1,0,0,0,0],
 [.78,.31,.025,0,11,.14],
 [.19,.29,.105,.58,0,0],
 [.08,.23,.035,.09,6.5,.23],
 [.36,.37,.07,.36,8,.19],
 [.05,.16,.14,.23,0,0]
]
const rate=24000
function detail(which,seconds,random=Math.random){
 const [,,current,ripple,gap,level]=mixes[which]
 const n=seconds*rate,pcm=[new Float32Array(n),new Float32Array(n)]
 const range=(a,b)=>a+(b-a)*random()
 // A rounded impact and a rising air pocket, with no spray or high-frequency crackle.
 function pocket(t,hz,amp,pan,length,rise){
   const offset=Math.round(t*rate)
   let phase=0
   for(let j=0;j<length*rate&&j+offset<n;j++){
     const u=j/(length*rate)
     phase+=2*Math.PI*hz/rate*(1+rise*(1-Math.exp(-3*u)))
     const v=amp*Math.sin(phase)*Math.min(1,j/85)*Math.exp(-6.8*u)
     pcm[0][offset+j]+=v*Math.sqrt(1-pan)
     pcm[1][offset+j]+=v*Math.sqrt(pan)
   }
 }
 if(gap)for(let t=range(1.7,3.3);t<seconds-.6;t+=gap*range(.76,1.36)){
   const pan=range(.21,.79),f=range(430,730),a=level*range(.78,1.1)
   pocket(t,f*.54,a*.48,pan,.085,.12)
   pocket(t+.013,f,a,pan,.152,range(.36,.68))
   pocket(t+.038,f*1.17,a*.19,pan,.085,.27)
   if(random()<.26)pocket(t+.24,f*.85,a*.37,pan,.092,.42)
 }
 if(ripple)for(let t=range(.4,1.6);t<seconds-1.8;t+=range(3.4,6.8)){
   const p=range(.2,.8),span=range(.65,1.65)
   for(let k=0;k<32;k++){
     const u=random()
     pocket(t+u*span,range(185,615),ripple*range(.018,.097)*Math.sin(Math.PI*u),p+.13*(u-.5),range(.056,.14),range(.08,.32))
   }
 }
 return pcm
}
function mix(which,base,extra){
 if(!which)return base
 const [dry,alpha,current]=mixes[which]
 return base.map((data,c)=>{
   const out=new Float32Array(data.length)
   let lp=0,energy=0,original=0
   for(let i=0;i<data.length;i++){
     const t=i/rate
     lp+=alpha*(data[i]-lp)
     const swell=1+current*(Math.sin(t*1.24+c*.54)+.54*Math.sin(t*.69+c))
     out[i]=(dry*data[i]+(1-dry)*lp)*swell+extra[c][i]
     original+=data[i]**2;energy+=out[i]**2
   }
   const gain=Math.sqrt(original/energy)
   for(let i=0;i<out.length;i++)out[i]*=gain
   return out
 })
}
if(typeof module!=='undefined')module.exports={mix,detail}
