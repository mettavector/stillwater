const test=require('node:test')
const assert=require('node:assert/strict')
const {waterBag}=require('./shuffle')
test('all six streams play once per round without adjacent repeats',()=>{
 for(const random of [()=>0,()=>.99999,Math.random]){
   const next=waterBag(random)
   let last
   for(let round=0;round<1000;round++){
     const bag=Array.from({length:6},next)
     assert.notEqual(bag[0],last)
     assert.equal(new Set(bag).size,6)
     last=bag[5]
   }
 }
})
