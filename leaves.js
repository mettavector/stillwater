// Keep the largest rolling 10-second burst until 5 seconds of inactivity.
function leafCounter(random=Math.random){
 let times=[],base=0,peak=0
 return now=>{
   const last=times.at(-1)
   if(last===undefined||now-last>=5000||now<last){
     base=6+Math.floor(random()*3)
     peak=base
     times=[]
   }
   times=times.filter(t=>now-t<10000).slice(-12)
   times.push(now)
   peak=Math.max(peak,Math.min(18,base+times.length-1))
   return peak
 }
}
// Each pair runs from a shaded leaf to its sunlit or moonlit color.
const daylightLeaves=[
 [[39,103,81],[237,178,60]],[[121,105,43],[235,132,44]],
 [[42,114,99],[180,192,69]],[[84,119,56],[248,198,75]],[[143,73,37],[240,147,60]]
]
const moonlitLeaves=[
 [[65,143,143],[192,234,247]],[[85,126,176],[195,214,255]],
 [[80,159,146],[186,244,223]],[[113,121,178],[220,213,255]],[[78,137,160],[222,242,248]]
]
function leafLight(light,x,y,angle,index){
 const dx=light.x-x,dy=light.y-y
 const distance=Math.hypot(dx,dy)
 const strength=Math.exp(-((distance/light.reach)**2)*2.3)
 const [shade,lit]=(light.night?moonlitLeaves:daylightLeaves)[index]
 const rgb=shade.map((v,i)=>Math.round(v+(lit[i]-v)*strength))
 // Project the light direction onto the normal of the turning central vein.
 const facing=(dx*Math.sin(angle)-dy*Math.cos(angle))/Math.max(1,distance)
 return {rgb,facing,strength}
}
// Rotate the whole spray, then vary each direction within its own arc.
function leafRay(i,n,rotation,random=Math.random){
 const angle=rotation+(i+.34*(random()-.5))*2*Math.PI/n
 const reach=78+random()*46
 return {dx:Math.cos(angle)*reach,dy:Math.sin(angle)*reach}
}
if(typeof module!=='undefined')module.exports={leafCounter,leafLight,leafRay}

function setupLeaves(canvas){
 const stage=document.body,pen=canvas.getContext('2d')
 const rand=(a,b)=>a+Math.random()*(b-a)
 let particles=[],frame,last=0,count=leafCounter()
 function clear(){
   cancelAnimationFrame(frame)
   frame=null;particles=[];count=leafCounter()
   pen.clearRect(0,0,canvas.width,canvas.height)
 }
 function scatter(x,y,n=count(Date.now()),celebration=false){
   const rotation=rand(0,2*Math.PI)
   const scale=Math.min(1,stage.clientWidth/570)
   for(let i=0;i<n;i++){
     const side=(i+rand(.1,.9))/n*2-1
     // Keep the completion fan above the gratitude message.
     const ray=celebration
       ? {dx:side*rand(65,127),dy:-rand(65,129)*(1-.35*side*side)}
       : leafRay(i,n,rotation)
     particles.push({x,y,scale,side,ray,celebration,age:-rand(0,.12),life:rand(2.1,2.95),
       len:rand(14,26)*(.78+.22*scale),p:rand(0,6.28),phase:rand(2.5,4.8),variant:i%daylightLeaves.length})
   }
   particles=particles.slice(-144)
   if(!frame){
     const d=Math.min(devicePixelRatio,2)
     canvas.width=stage.clientWidth*d;canvas.height=stage.clientHeight*d
     pen.setTransform(d,0,0,d,0,0)
     last=performance.now();frame=requestAnimationFrame(draw)
   }
 }
 function draw(now){
  const dt=Math.min(.06,(now-last)/1000);last=now
  pen.clearRect(0,0,stage.clientWidth,stage.clientHeight)
  for(const q of particles){
    q.age+=dt
    const t=q.age,u=t/q.life
    if(u<=0||u>=1)continue
    const ease=1-Math.exp(-3*t),flutter=Math.sin(q.phase*t+q.p)
    const dx=(q.ray.dx+14*flutter)*ease
    const dy=q.ray.dy*(q.celebration?1-Math.exp(-5*t):ease)+167*u**1.65
    const a=q.side*.8+q.p+t*(q.side*2+.6)+flutter*.48
    const x=q.x+dx*q.scale,y=q.y+dy*q.scale
    const {rgb,facing,strength}=leafLight(sceneLight,x,y,a,q.variant)
    pen.save()
    pen.translate(x,y)
    pen.globalAlpha=.96*Math.min(1,t*9,(1-u)*3.2)
    pen.rotate(a)
    const size=q.len*Math.min(1,.28+7*t)
    pen.scale(size,size*(.2+.8*Math.abs(Math.cos(q.p+t*3.1))))
    pen.fillStyle='rgb('+rgb.join(',')+')';pen.beginPath();pen.moveTo(-.5,0)
    pen.bezierCurveTo(-.18,-.33,.14,-.17,.53,.02);pen.bezierCurveTo(.2,.07,-.1,.35,-.5,0);pen.fill()
    pen.save()
    pen.globalAlpha*=Math.abs(facing)*(.22+.32*strength)
    pen.fillStyle=sceneLight.night?'#f4fbff':'#fff4b2'
    pen.beginPath();pen.moveTo(-.5,0)
    if(facing>0)pen.bezierCurveTo(-.18,-.33,.14,-.17,.53,.02)
    else pen.bezierCurveTo(-.1,.35,.2,.07,.53,.02)
    pen.quadraticCurveTo(.07,-.05,-.5,0);pen.fill()
    pen.restore()
    pen.strokeStyle=sceneLight.night?'#29496599':'#35452b99';pen.lineWidth=.028;pen.beginPath();pen.moveTo(-.68,.055);pen.quadraticCurveTo(-.27,-.035,.31,0);pen.stroke()
    pen.restore()
  }
  particles=particles.filter(q=>q.age<q.life)
  frame=particles.length?requestAnimationFrame(draw):null
 }
 stage.addEventListener('click',event=>{
   if(!cfg.motion||calm.matches||event.button!==0||!event.detail)return
   if(!event.target.matches('body,main,header'))return
   const rect=canvas.getBoundingClientRect()
   scatter(event.clientX-rect.left,event.clientY-rect.top)
 })
 window.addEventListener('resize',clear)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clear()})
 calm.addEventListener('change',()=>{if(calm.matches)clear()})
 document.getElementById('motion').addEventListener('click',clear)
 return function celebrate(){
   if(!cfg.motion||calm.matches||document.hidden)return
   const message=document.getElementById('gratitude').getBoundingClientRect()
   const bounds=canvas.getBoundingClientRect()
   scatter(message.left+message.width/2-bounds.left,message.top-bounds.top+10,7,true)
 }
}
