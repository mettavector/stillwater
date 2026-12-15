const test=require('node:test')
const assert=require('node:assert/strict')
const brook=require('./stream')
test('brook loop is stereo, audible, unclipped and has no sharp seam',()=>{
 const channels=brook()
 assert.equal(channels.length,2)
 assert.notEqual(channels[0][1000],channels[1][1000])
 for(const data of channels){
  assert.equal(data.length,36*24000)
  let power=0,peak=0,delta=0
  for(let i=0;i<data.length;i++){
   power+=data[i]**2
   peak=Math.max(peak,Math.abs(data[i]))
   if(i)delta+=(data[i]-data[i-1])**2
  }
  assert.ok(peak<.95 && Math.sqrt(power/data.length)>.01)
  assert.ok(Math.abs(data[0]-data.at(-1))<4*Math.sqrt(delta/data.length))
 }
})
