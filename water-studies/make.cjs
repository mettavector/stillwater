const fs=require('fs'),brook=require('../stream.js'),{mix,detail}=require('./mixes.js')
const base=brook(),n=base[0].length
for(const [k,name] of ['original','one-drop','ripples','still-pool','bend','deep'].entries()){
 let seed=71109+k
 const [left,right]=mix(k,base,detail(k,36,()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)))
const pcm=Buffer.alloc(44+4*left.length)
pcm.write('RIFF');pcm.writeUInt32LE(pcm.length-8,4);pcm.write('WAVEfmt ',8)
pcm.writeUInt32LE(16,16);pcm.writeUInt16LE(1,20);pcm.writeUInt16LE(2,22)
pcm.writeUInt32LE(24000,24);pcm.writeUInt32LE(96000,28);pcm.writeUInt16LE(4,32)
pcm.writeUInt16LE(16,34);pcm.write('data',36);pcm.writeUInt32LE(pcm.length-44,40)
for(let i=0;i<left.length;i++){
 pcm.writeInt16LE(Math.round(left[i]*32767),44+i*4)
 pcm.writeInt16LE(Math.round(right[i]*32767),46+i*4)
}
fs.writeFileSync(name+'.wav',pcm)
}
