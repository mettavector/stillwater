const test=require('node:test')
const assert=require('node:assert/strict')
const {leafCounter,leafLight}=require('./leaves')
test('fresh sprays span 6–8, quick clicks add one and cap at 18',()=>{
 for(const [r,start] of [[0,6],[.5,7],[.9999,8]]){
   const count=leafCounter(()=>r)
   for(let i=0;i<30;i++)assert.equal(count(i*100),Math.min(18,start+i))
 }
})
test('rolling window excludes clicks exactly 10 seconds old and holds the peak',()=>{
 const count=leafCounter(()=>0)
 assert.deepEqual([0,3500,7000,10000,10100,15099].map(count),[6,7,8,8,9,9])
})
test('5 seconds of inactivity resets even after a large spray',()=>{
 let r=.99
 const count=leafCounter(()=>r)
 for(let i=0;i<20;i++)count(i)
 r=0
 assert.equal(count(5018),18)
 assert.equal(count(10018),6)
})
test('color follows the light source and the highlight switches sides as a leaf turns',()=>{
 const sun={x:150,y:50,reach:400,night:false}
 const moon={...sun,night:true}
 const near=leafLight(sun,150,70,0,0)
 const far=leafLight(sun,760,70,0,0)
 assert.ok(near.rgb[0]>far.rgb[0] && near.strength>far.strength)
 assert.ok(leafLight(moon,150,70,0,0).rgb[2]>near.rgb[2])
 assert.ok(near.facing>0 && leafLight(sun,150,70,Math.PI,0).facing<0)
 assert.equal(leafLight(sun,150,50,0,0).facing,0)
})

test('each click spreads leaves through all four quadrants at every spray size',()=>{
 const {leafRay}=require('./leaves')
 for(let n=6;n<=18;n++)for(let turn=0;turn<360;turn++){
   const quadrants=new Set()
   for(let i=0;i<n;i++){
     const {dx,dy}=leafRay(i,n,turn*Math.PI/180,()=>i%2?.999:0)
     quadrants.add(Math.sign(dx||1)+','+Math.sign(dy||1))
   }
   assert.equal(quadrants.size,4)
 }
})
