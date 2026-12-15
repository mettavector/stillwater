class Session {
 constructor(cfg,random=Math.random){this.cfg=cfg;this.random=random;this.reset()}
 reset(){this.index=0;this.running=false;this.left=this.duration;this.next=Infinity}
 get done(){return this.index>=2*this.cfg.count-1}
 get rest(){return !this.done&&this.index%2===1}
 get round(){return Math.min(this.cfg.count,Math.floor(this.index/2)+1)}
 get duration(){return this.done?0:(this.rest?this.cfg.rest:this.cfg.focus)*60000}
 plan(){let {low,high,chimes}=this.cfg
   this.next=chimes&&!this.rest&&!this.done?this.left-(low+this.random()*(high-low))*60000:Infinity
   if(this.next<2500)this.next=Infinity
 }
 start(now){if(this.running)return;if(this.done)this.reset()
   if(this.next===Infinity&&this.left===this.duration)this.plan()
   this.end=now+this.left;this.running=true
 }
 pause(now){let signal=this.tick(now);this.running=false;return signal}
 advance(){this.index++;this.left=this.duration;this.end+=this.left
   if(this.done)this.running=false
   this.plan()
 }
 tick(now){
   if(!this.running)return
   let changed=false
   while(this.running&&now>=this.end){this.advance();changed=true}
   if(this.running)this.left=this.end-now
   if(changed){
     if(this.next!==Infinity&&this.left<=this.next)this.plan()
     return this.done?'done':this.rest?'break':'focus'
   }
   if(this.next!==Infinity&&this.left<=this.next){
     let late=this.next-this.left;this.plan()
     if(late<4000&&this.left>2200)return 'ping'
   }
 }
}
if(typeof module!=='undefined')module.exports=Session
