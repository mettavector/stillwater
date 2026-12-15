const fs=require('fs')
for(const [name,[freq,duration]] of Object.entries({bowl:[523.25,3.4],wood:[349.23,.55],drop:[783.99,1.6],end:[440,2.6]})){
 const rate=44100,n=Math.round(duration*rate),b=Buffer.alloc(44+2*n)
 b.write('RIFF');b.writeUInt32LE(b.length-8,4);b.write('WAVEfmt ',8)
 b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22)
 b.writeUInt32LE(rate,24);b.writeUInt32LE(rate*2,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(n*2,40)
 function sound(t,f,len){
   if(t<0)return 0
   const a=Math.PI*2*f*t
   return Math.min(1,(duration-t)*30)*(1-Math.exp(-t/(name==='wood'?.003:.018)))*Math.exp(-7*t/len)*
   (.41*Math.sin(a)+.055*Math.sin(2.01*a)*Math.exp(-5*t)+.027*Math.sin(3.98*a)*Math.exp(-10*t))
 }
 for(let j=0;j<n;j++){
  let t=j/rate,v=sound(t,freq,duration)
  if(name==='end')v+=sound(t-.36,660,2.1)*Math.min(1,(duration-t)*30)
  b.writeInt16LE(Math.round(32767*v),44+j*2)
 }
 fs.writeFileSync(process.argv[2]+'/'+name+'.wav',b)
}
