function landscape(canvas){
 const d=Math.min(devicePixelRatio,2), w=innerWidth,h=Math.max(innerHeight,620)
 canvas.width=w*d;canvas.height=h*d
 const c=canvas.getContext('2d');c.scale(d,d)
 let seed=37
 function rand(){seed=seed*16807%2147483647;return seed/2147483647}
 const grad=(y,z,...colors)=>{let g=c.createLinearGradient(0,y,0,z);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
 function rect(x,y,a,b,col){c.fillStyle=col;c.fillRect(x,y,a,b)}
 function line(x,y,X,Y,col,l=1){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=col;c.lineWidth=l;c.stroke()}
 function disk(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
 const H=h*.698, S=w*.781, sy=H-.15*h,R=Math.min(w*.052,h*.077)
 rect(0,0,w,h,grad(0,H,'#afd0ce','#e3e6d7','#fff2d8','#ffd4ad'))
 let haze=c.createRadialGradient(S,sy,R,S,sy,h*.56);haze.addColorStop(0,'#ffdab2cc');haze.addColorStop(1,'#fff1d000');rect(0,0,w,H,haze)
 disk(S,sy,R,'#ef9466');disk(S,sy,R*.96,'#f69b6c')
 for(let i=0;i<160;i++){let x=rand()*w,y=(.14+rand()*.51)*h;rect(x,y,rand()*w*.14,rand()*1.7,'#fff8e53d')}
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
 rect(0,H,w,h-H,grad(H,h,'#f6d6af','#a2c0b6','#528584','#2a5a5d'))
 for(let i=0;i<1700;i++){
   let y=rand()**1.65,x=rand()*w
   rect(x,H+y*(h-H),rand()*(5+y*60),rand()*1.45,rand()>.5?'#f9eed94a':'#376b7123')
 }
 for(let i=0;i<240;i++){
   let y=rand()**1.35
   rect(S+(rand()-.5)*R*(2-y)-R*.2,H+y*(h-H),rand()*R*.6,rand()*2,'#ffe0a994')
 }
 ridge([[0,.49],[.13,.61],[.19,.64],[.31,.697],[.43,.716],[.47,.74],[1,.81]],'#4d7b77',h*.723,.7,h*.026)
 ridge([[0,.85],[.61,.75],[.72,.707],[.84,.68],[.91,.62],[1,.56]],'#416d69',h*.736,.8,h*.035)
 function bank(right){
   c.save();if(right){c.translate(w,0);c.scale(-1,1)}
   let col=right?'#204f50':'#214e4d',base=right?.84:.8
   ridge([[0,base-.16],[.08,base-.087],[.16,base-.045],[.21,base-.01],[.27,base],[1,1.4]],col,h*base,1,h*.053)
   for(let i=0;i<70;i++){
     let t=rand();tree(t*w*.18,h*(base-.13+.13*t),h*(1-t)*(.06+.21*rand()),col)
   }
   for(let i=0;i<90;i++)rect(rand()*w*.24,h*base+rand()**2*h*.04,rand()*w*.04,1,'#1f494d88')
   ridge([[0,.78],[.08,.89],[.18,.96],[.27,1.01],[1,1.3]],'#123b3c',h,1.45,h*.08)
   for(let i=0;i<34;i++){let t=rand();tree(t*w*.13,h*(.83+.14*t),h*(.08+rand()*.27)*(1-t*.7),'#153d3c')}
   c.restore()
 }
 bank(false);bank(true)
 for(let [x,y,z] of [[.155,.32,9],[.195,.29,12],[.23,.34,7],[.261,.31,6],[.12,.38,5]]){
  c.save();c.translate(w*x,h*y);c.rotate(-.2);c.beginPath();c.moveTo(-z,-z*.35);c.quadraticCurveTo(-z*.35,-z*.4,0,0);c.quadraticCurveTo(z*.35,-z*.4,z,-z*.3);c.quadraticCurveTo(z*.4,-z*.17,0,z*.19);c.fillStyle='#395958';c.fill();c.restore()
 }
 const data=c.getImageData(0,0,canvas.width,canvas.height),p=data.data
 for(let i=0;i<p.length;i+=4){let v=(rand()+rand()-1)*10;p[i]+=v;p[i+1]+=v;p[i+2]+=v}
 c.putImageData(data,0,0)
}
