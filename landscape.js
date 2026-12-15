// A location-free clock arc. Leave space above the timer at midday and midnight.
function skyAt(now){
 const minutes=now.getHours()*60+now.getMinutes()
 const night=minutes<360||minutes>=1080
 const progress=((minutes+360)%720)/720
 const edge=Math.abs(2*progress-1)
 return {minutes,night,x:.09+.82*progress,y:.09+.35*edge**4,r:.043+.019*edge**2}
}
let skyTimer,paintedMinute,paintedNight,sceneLight
function refreshSky(){
 if(document.hidden){clearTimeout(skyTimer);skyTimer=null;clearTimeout(waterFrame);return}
 const now=new Date()
 if(!skyTimer||skyAt(now).minutes!==paintedMinute)landscape(document.getElementById('art'))
 else animateScene()
}
document.addEventListener('visibilitychange',refreshSky)
window.addEventListener('focus',refreshSky)
window.addEventListener('pageshow',refreshSky)
function landscape(canvas){
 const d=Math.min(devicePixelRatio,2), w=innerWidth,h=document.body.clientHeight
 canvas.width=w*d;canvas.height=h*d
 let c=canvas.getContext('2d');c.scale(d,d)
 let seed=37
 function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 const grad=(y,z,...colors)=>{let g=c.createLinearGradient(0,y,0,z);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
 function rect(x,y,a,b,col){c.fillStyle=col;c.fillRect(x,y,a,b)}
 function line(x,y,X,Y,col,l=1){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=col;c.lineWidth=l;c.stroke()}
 function disk(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
 const now=new Date(),sky=skyAt(now),night=sky.night
 paintedMinute=sky.minutes
 clearTimeout(skyTimer)
 skyTimer=setTimeout(()=>{skyTimer=null;refreshSky()},60020-now.getSeconds()*1000-now.getMilliseconds())
 if(paintedNight!==night){
   window.webkit?.messageHandlers?.stillwater?.postMessage({night})
   paintedNight=night
 }
 document.body.classList.toggle('night',night)
 // On compact windows the header spans most of the sky.
 const compact=w<=1000
 const H=h*.698,S=w*sky.x,sy=h*(compact?.16+.8*(sky.y-.09):sky.y)
 const R=Math.min(w*.052,h*sky.r*(compact?.68:1))
 sceneLight={x:S,y:sy,night,reach:Math.hypot(w,h)*.44}
 rect(0,0,w,H,night?grad(0,H,'#11273f','#27455e','#496880','#918995'):grad(0,H,'#afd0ce','#e3e6d7','#fff2d8','#ffd4ad'))
 if(night){
   // Keep the forest and lake seeds identical across day and night.
   const saved=seed
   for(let i=0;i<145;i++)disk(rand()*w,rand()*H,rand()**3*1.1+.28,'#fffbe5a8')
   seed=saved
 }
 const haze=c.createRadialGradient(S,sy,R,S,sy,h*(night?.22:.56))
 haze.addColorStop(0,night?'#e1f5ff52':'#ffdab2cc')
 haze.addColorStop(1,night?'#dfefff00':'#fff1d000')
 rect(0,0,w,H,haze)
 if(night){
   disk(S,sy,R,grad(sy-R,sy+R,'#fffdec','#d7e5ec'))
   for(const [x,y,r] of [[-.4,.2,.25],[.15,-.45,.19],[.42,.36,.13],[-.28,.57,.09]])
     disk(S+x*R,sy+y*R,r*R,'#6482a21c')
 }else{
   disk(S,sy,R,'#ef9466');disk(S,sy,R*.96,'#f69b6c')
 }
 for(let i=0;i<160;i++){let x=rand()*w,y=(.14+rand()*.51)*h;rect(x,y,rand()*w*.14,rand()*1.7,night?'#e6faff0c':'#fff8e53d')}
 function tree(x,y,size,color){
   line(x,y,x,y-size,color,Math.max(.65,size*.018))
   c.fillStyle=color
   for(let j=0;j<24;j++){
     let u=(j+1)/27,b=y-size+u*size,span=size*(.02+.15*u)*(.55+.6*rand())
     for(let s of [-1,1]){
       c.beginPath();c.moveTo(x,b-size*.10)
       for(let k=1;k<=6;k++)c.lineTo(x+s*span*k/6,b+size*(.05*k/6-.05*rand()))
       c.lineTo(x,b+size*.025);c.fill()
     }
   }
 }
 function ridge(points,col,bottom,rough,trees=0){
   let j=1,ys=[],n=rand()*40
   for(let x=0;x<=w;x++){
     let u=x/w;while(points[j][0]<u)j++
     let [a,b]=points[j-1],[A,B]=points[j],t=(u-a)/(A-a)
     n=n*.88+rand()*2-1
     let y=(b+(B-b)*t)*h+rough*(Math.sin(x*.024)*2+Math.sin(x*.064)+n+rand())
     ys.push(Math.min(bottom,y))
   }
   c.fillStyle=col;c.beginPath();c.moveTo(0,bottom);ys.forEach((y,x)=>c.lineTo(x,y));c.lineTo(w,bottom);c.fill()
   if(trees)for(let x=0;x<w;x+=1+rand()*trees*.13){
     if(ys[x|0]<bottom-1)tree(x,ys[x|0]+3,(.15+rand()*.85)*trees,col)
   }
 }
 ridge([[0,.41],[.13,.47],[.2,.455],[.34,.55],[.43,.575],[.54,.64],[.63,.59],[.7,.62],[.82,.53],[.88,.54],[1,.40]],grad(.43*h,H,'#b0bcb1','#f4d3b6'),H+1,1.9)
 ridge([[0,.45],[.1,.51],[.24,.56],[.33,.61],[.48,.657],[.6,.675],[.69,.645],[.74,.655],[.86,.58],[1,.50]],grad(.49*h,H,'#8aa7a3','#c4c9b6'),H+1,1.1)
 ridge([[0,.51],[.14,.57],[.26,.62],[.4,.68],[.53,.7],[.66,.7],[.8,.652],[.94,.56],[1,.54]],grad(.53*h,H,'#628c8b','#9cb5a9'),H+1,1,8)
 if(night)rect(0,.39*h,w,H-.39*h,grad(.39*h,H,'#11253e00','#142945b0','#112a41c9'))
 rect(0,H,w,h-H,night?grad(H,h,'#617e94','#34556c','#183b50','#102f42'):grad(H,h,'#f6d6af','#a2c0b6','#528584','#2a5a5d'))
 for(let i=0;i<600;i++){
   let y=rand()**1.65,x=rand()*w
   rect(x,H+y*(h-H),rand()*(5+y*60),rand()*1.45,rand()>.5?(night?'#cedff42b':'#f9eed94a'):'#376b7123')
 }
 // Paint the banks above the moving surface so the treeline never ripples.
 const shore=document.getElementById('shore')
 shore.width=canvas.width;shore.height=canvas.height
 c=shore.getContext('2d');c.scale(d,d)
 ridge([[0,.49],[.13,.61],[.19,.64],[.31,.697],[.43,.716],[.47,.74],[1,.81]],'#4d7b77',h*.723,.7,h*.026)
 ridge([[0,.85],[.61,.75],[.72,.707],[.84,.68],[.91,.62],[1,.56]],'#416d69',h*.736,.8,h*.035)
 // Cache the branch detail once, in the same seeded order as the static forest.
 const banks=[]
 function bank(right){
   const layer=document.getElementById(right?'pineRight':'pineLeft')
   const width=w*.25,height=h*.65
   layer.width=Math.ceil(width*d);layer.height=Math.ceil(height*d)
   const ctx=layer.getContext('2d'),pines=[]
   ctx.scale(layer.width/width,layer.height/height)
   banks.push(t=>{
     ctx.clearRect(0,0,width,height)
     for(const {x,y,size,sprite,half,top,phase} of pines){
       const wind=t===0?0:.018*Math.sin(t*.78-phase)+.006*Math.sin(t*1.43+size*.08)
       ctx.save()
       ctx.translate(x,y)
       ctx.transform(1,0,right?wind:-wind,1,0,0)
       ctx.drawImage(sprite,-half,-top,2*half,top+2)
       ctx.restore()
     }
   })
   function cachePine(x,y,size,color,i){
     const half=Math.ceil(size*.19)+2,top=Math.ceil(size*1.07)+2
     const sprite=document.createElement('canvas'),parent=c
     sprite.width=Math.ceil(2*half*d);sprite.height=Math.ceil((top+2)*d)
     c=sprite.getContext('2d');c.scale(sprite.width/(2*half),sprite.height/(top+2))
     tree(half,top,size,color)
     c=parent
     // A shared breeze travels across the lake. Each trunk pivots at its base.
     pines.push({x,y:y-h+height,size,sprite,half,top,phase:(right?w-x:x)*.008+i*.018})
   }
   c.save();if(right){c.translate(w,0);c.scale(-1,1)}
   let col=right?'#204f50':'#214e4d',base=right?.84:.8
   ridge([[0,base-.16],[.08,base-.087],[.16,base-.045],[.21,base-.01],[.27,base],[1,1.4]],col,h*base,1,h*.053)
   for(let i=0;i<70;i++){
     const t=rand(),x=t*w*.18,y=h*(base-.13+.13*t),size=h*(1-t)*(.06+.21*rand())
     if(size>h*.14)cachePine(x,y,size,col,i)
     else tree(x,y,size,col)
   }
   for(let i=0;i<90;i++)rect(rand()*w*.24,h*base+rand()**2*h*.04,rand()*w*.04,1,'#1f494d88')
   ridge([[0,.78],[.08,.89],[.18,.96],[.27,1.01],[1,1.3]],'#123b3c',h,1.45,h*.08)
   for(let i=0;i<34;i++){
     const t=rand(),x=t*w*.13,y=h*(.83+.14*t),size=h*(.08+rand()*.27)*(1-t*.7)
     cachePine(x,y,size,'#153d3c',i)
   }
   c.restore()
 }
 bank(false);bank(true)
 drawTrees=t=>banks.forEach(paint=>paint(t))
 setupBirds(w,h,d,night)
 for(const c of [canvas.getContext("2d"),shore.getContext("2d")]){
 const data=c.getImageData(0,0,canvas.width,canvas.height),p=data.data
 for(let i=0;i<p.length;i+=4){let v=(rand()+rand()-1)*10;p[i]+=v;p[i+1]+=v;p[i+2]+=v}
 c.putImageData(data,0,0)
 }
 surface(w,h,H,S,R,shore,rand,night)
}
let waterFrame,drawLake,drawBirds,drawTrees
function setupBirds(w,h,d,night){
 const birds=document.getElementById('birds')
 birds.width=w*d;birds.height=h*.36*d
 const c=birds.getContext('2d')
 c.scale(d,d);c.fillStyle=night?'#142938':'#395958'
 // Horizontal offsets, vertical offsets and wing spans in the loose formation.
 const flock=[[-.04,.03,9],[0,0,12],[.035,.05,7],[.066,.02,6],[-.075,.09,5]]
 drawBirds=t=>{
   c.clearRect(0,0,w,h*.36)
   const lead=((.295+t/68)%1.2)-.1
   for(let i=0;i<flock.length;i++){
     const [dx,dy,size]=flock[i],x=lead+dx+.005*Math.sin(t*.56+i)
     if(x<-.05||x>1.05)continue
     // Rise above the clock, then drift down toward the distant hills.
     const lift=Math.exp(-(((x-.5)/.177)**4))
     const y=(.29+dy+.014*Math.sin(t*.39+i*.7))*(1-lift)+(.135+dy*.2)*lift
     const flap=Math.sin(t*(4.3+i*.21)+i*1.8)
     const glide=.5+.5*Math.cos(t*.87+i)
     const tip=-.32+flap*(.09+.39*glide)
     c.save();c.translate(x*w,(y-.08)*h);c.rotate(-.13+.11*Math.sin(t*.5+i))
     c.scale(size,size);c.beginPath()
     c.moveTo(-1,tip)
     c.quadraticCurveTo(-.43,tip*.56-.24,0,0)
     c.quadraticCurveTo(.37,tip*.6-.22,1,tip+.07)
     c.quadraticCurveTo(.48,tip*.36-.07,.06,.15)
     c.lineTo(-.09,.12)
     c.quadraticCurveTo(-.48,tip*.33-.05,-1,tip)
     c.fill();c.restore()
   }
 }
}
const calm=matchMedia('(prefers-reduced-motion: reduce)')
function surface(w,h,H,S,R,shore,rand,night){
 const lake=document.getElementById('lake'),c=lake.getContext('2d')
 const height=h-H,scale=Math.min(1.5,devicePixelRatio,1600/w)
 lake.width=w*scale;lake.height=height*scale
 c.scale(scale,scale)
 const glints=Array.from({length:660},(_,i)=>{
   const z=rand()**1.35
   return {x:i<180?S+(rand()+rand()-1)*R*(1.4+z):rand()*w,
     y:z*height,width:(.15+rand())*(9+z*46),p:rand()*6.28,
     speed:.45+rand()*.78,depth:z,sun:i<180}
 })
 // Reflect the two shorelines around their separate water levels.
 const mirror=document.createElement('canvas')
 mirror.width=w;mirror.height=Math.ceil(height)
 const m=mirror.getContext('2d')
 for(const [start,width,base] of [[0,.46,.723],[.46,.54,.736],[0,.285,.8],[.715,.285,.84]]){
   m.save();m.beginPath();m.rect(start*w,(base*h-H),width*w,height);m.clip()
   m.translate(0,base*h-H);m.scale(1,-.56)
   m.drawImage(shore,0,-base*h,w,h);m.restore()
 }
 drawLake=t=>{
   c.clearRect(0,0,w,height)
   for(let y=0;y<height;y+=2){
     const z=y/height
     const shift=(3+z*13)*(Math.sin(y*.24+t)+.5*Math.sin(y*1.7-t*1.3))
     c.globalAlpha=.29*(1-z)
     c.drawImage(mirror,0,y,w,2,shift,y,w,2)
   }
   for(const g of glints){
     const phase=g.p+t*g.speed, wave=Math.sin(phase+g.x*.013)
     const shimmer=(1+Math.sin(phase*1.3+g.y*.15))*.5
     const x=g.x+(6+14*g.depth)*wave
     const y=g.y+Math.cos(phase)*(.55+g.depth*2)
     const width=g.width*(.42+.65*shimmer)
     c.fillStyle=g.sun?(night?'#d5ecff':'#fff2bb'):g.p<3?'#eaffef':'#1e5b5d'
     c.globalAlpha=(g.sun?.66:.28)*shimmer**2
     c.fillRect(x-width/2,y,width,(.55+g.depth)*(g.sun?1.45:1))
   }
   c.globalAlpha=1
 }
 animateScene()
}
function animateScene(){
 clearTimeout(waterFrame)
 if(document.hidden||!drawLake)return
 const still=calm.matches||!cfg.motion
 const seconds=still?0:performance.now()/1000
 drawLake(seconds);drawBirds(seconds);drawTrees(seconds)
 if(!still)waterFrame=setTimeout(animateScene,60)
}

calm.addEventListener('change',animateScene)
