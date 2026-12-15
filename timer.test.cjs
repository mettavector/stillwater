const test=require('node:test'),assert=require('node:assert/strict'),Session=require('./timer')
function create(settings={},random=()=>.5){
 const s=new Session({focus:25,rest:5,count:4,low:2,high:3,chimes:true,...settings},random)
 s.start(0);return s
}
test('pause keeps the same remaining delay',()=>{
 let s=create();s.pause(90000);assert.equal(s.tick(600000),undefined);s.start(600000)
 assert.equal(s.tick(659999),undefined);assert.equal(s.tick(660000),'ping');assert.equal(s.tick(660001),undefined)
})
test('each new interval is inside the selected range',()=>{
 for(let low=1;low<=5;low+=.5)for(let high=low;high<=5;high+=.5){
  let s=create({focus:180,low,high}),now=0
  for(let i=0;i<22;i++){
   const gap=s.left-s.next
   assert.ok(gap>=low*60000-1e-6&&gap<=high*60000+1e-6)
   s.random=Math.random;now+=Math.ceil(gap);assert.equal(s.tick(now),'ping')
  }
 }
})
test('sleep crosses phases without replaying old pings',()=>{
 let s=create();assert.equal(s.tick(25*60000+30000),'break');assert.equal(s.left,270000)
 assert.equal(s.next,Infinity);assert.equal(s.tick(30*60000),'focus')
 assert.equal(s.tick(92*60000),'focus');assert.equal(s.round,4)
 assert.equal(s.tick(115*60000),'done');assert.equal(s.running,false)
 assert.equal(s.tick(116*60000),undefined);s.start(120*60000);assert.equal(s.round,1)
})
test('missed pings do not pile up',()=>{
 let s=create();assert.equal(s.tick(12*60000),undefined);assert.equal(s.tick(14.5*60000),'ping')
})
test('one pomodoro ends without a trailing break or collision',()=>{
 let s=create({count:1,focus:2,low:2,high:2});assert.equal(s.next,Infinity)
 assert.equal(s.tick(120000),'done');s.reset();assert.equal(s.left,120000)
})
test('disabled pings and quiet breaks',()=>{
 let s=create({chimes:false});assert.equal(s.tick(150000),undefined);assert.equal(s.tick(1500000),'break')
 s.cfg.chimes=true;s.plan();assert.equal(s.next,Infinity);assert.equal(s.tick(1800000),'focus')
 assert.equal(s.tick(1950000),'ping')
})
