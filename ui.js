'use strict';
const $=s=>document.getElementById(s)
const paths={
water:'M2 6q2.5-3 5 0t5 0 5 0 5 0M2 12q2.5-3 5 0t5 0 5 0 5 0M2 18q2.5-3 5 0t5 0 5 0 5 0',
sun:'M2 14h20 M5 17h14 M9 20h6 M6 14a6 6 0 0 1 12 0 M12 2v2 M4.5 5.5 6 7 M18 7l1.5-1.5 M1.5 10l2 .5 M20.5 10.5l2-.5',
settings:'M3 7h4m4 0h10M3 17h10m4 0h4 M7 7a2 2 0 1 0 4 0 2 2 0 1 0-4 0 M13 17a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
leaf:'M5 19C0 6 14 9 20 3c1 11-3 19-15 16Zm-2 3 12-11',
edit:'M4 16 16 4q2-2 4 0t0 4L8 20l-5 1z M14 6l4 4',
reset:'M3 10a9 9 0 1 1 2 8 M3 4v6h6',skip:'M6 5l10 7-10 7z M19 5v14',
bell:'M4 17c4-5 0-13 8-13s4 8 8 13H4z M10 20q2 2 4 0 M12 2v2',
spark:'M10 4q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9Z M19 2v6 M16 5h6',
wave:'M3 10v4 M7.5 6v12 M12 3v18 M16.5 7v10 M21 10v4',
close:'M5 5l14 14M5 19 19 5',play:'M6 4 20 12 6 20Z',pause:'M6 5h3v14H6z M15 5h3v14h-3z',
sound:'M3 9h4l5-4v14l-5-4H3z M16 8q4 4 0 8 M19 5q7 7 0 14',
mute:'M3 9h4l5-4v14l-5-4H3z M16 10l5 5 M16 15l5-5',down:'M6 9l6 6 6-6'}
function icon(name){return '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[name]+'"/></svg>'}
document.querySelectorAll('i[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon))
const native=window.webkit?.messageHandlers?.stillwater
const cfg={motion:true,shuffle:false,flow:false,waterLevel:45,focus:25,rest:5,count:4,low:2,high:3,chimes:true,volume:35,tone:'bowl',task:'',intent:'',mute:false}
try{let stored=window.savedSettings||localStorage.getItem('stillwater1');if(stored)Object.assign(cfg,JSON.parse(stored))}catch{}
if(!cfg.volume){cfg.mute=true;cfg.volume=35}
const timer=new Session(cfg)
function save(){
 const data=JSON.stringify(cfg)
 if(native)native.postMessage({save:data})
 else try{localStorage.setItem('stillwater1',data)}catch{}
}
let browserView
let ctx,removeToast,resizeID,lastStatus,lastRunning
function ready(){
 if(native&&!cfg.shuffle)return
 try{ctx??=new AudioContext();if(ctx.state==='suspended')ctx.resume()}catch{toast('Audio unavailable on this device')}
}
function toast(message){
 const notice=$('toast')
 clearTimeout(removeToast)
 notice.getAnimations().forEach(animation=>animation.cancel())
 notice.hidden=false
 notice.textContent=message
 removeToast=setTimeout(()=>{
   const fade=notice.animate([{opacity:1},{opacity:0}],{duration:1800,easing:'ease-in-out'})
   fade.onfinish=()=>{if(fade.playState==='finished')notice.hidden=true}
 },7000)
}
function cue(kind,settings=cfg){
 const msg=kind==='ping'?cfg.intent.trim()||'Take a breath.':kind==='done'?'Session complete':kind==='break'?'Time for a break':cfg.task.trim()||'Time to focus'
 const volume=cfg.mute&&kind!=='listen'?0:settings.volume/100
 const tone=kind==='ping'||kind==='listen'?settings.tone:'end'
 if(native){native.postMessage({tone,volume,message:kind==='listen'?'':msg});return}
 if(kind!=='listen'){toast(msg);browserView?.remind(msg)}
 if(volume&&ctx){
  const [frequency,length]=sounds[tone]
  for(const [freq,gain,delay] of [[frequency,.28,0],[frequency*2.01,.035,0],...(tone==='end'?[[660,.23,.34]]:[])]){
   let o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+delay
   o.frequency.value=freq;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(gain*volume,t+.024)
   g.gain.exponentialRampToValueAtTime(.00001,t+length);o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+length)
  }
 }
}
const sounds={bowl:[523.25,3.4],wood:[349.23,.55],drop:[783.99,1.6],end:[440,2.2]}
function adjust(){
 const m=$('measure'),t=$('task')
 m.style.font=getComputedStyle(t).font;m.textContent=t.value||t.placeholder
 t.style.width=(m.offsetWidth+10)+'px'
}
for(let id of ['task','intent']){
 $(id).value=cfg[id];$(id).oninput=()=>{cfg[id]=$(id).value;save();adjust()}
 $(id).onkeydown=e=>{if(e.key==='Enter')$(id).blur()}
}
function draw(){
 let n=Math.ceil(timer.left/1000),time=String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')
 if(!timer.done&&$('time').textContent!==time)$('time').textContent=time
 let phase=timer.done?'Complete':timer.rest?'Break':'Focus'
 let title=(timer.done?'':time+' · ')+phase+' · Stillwater'
 if(document.title!==title)document.title=title
 let state=[timer.index,cfg.count,timer.running,timer.left===timer.duration].join()
 browserView?.tick(time,phase,state!==lastStatus)
 if(state===lastStatus)return
 lastStatus=state
 const justFinished=timer.done&&$('gratitude').hidden
 document.body.classList.toggle('finished',timer.done)
 $('time').hidden=timer.done
 $('gratitude').hidden=!timer.done
 $('phase').textContent=phase
 $('round').textContent=timer.done?'Session complete':'Pomodoro '+timer.round+' of '+cfg.count
 document.querySelector('.dots').innerHTML=cfg.count<=10?Array.from({length:cfg.count},(_,i)=>'<b class="'+(timer.done||i<timer.index/2?'past':i===timer.round-1?'active':'')+'"></b>').join(''):''
 $('start').innerHTML=icon(timer.running?'pause':'play')+(timer.running?'Pause':timer.done?'Start again':timer.left===timer.duration?(timer.rest?'Start break':'Start focus'):'Resume')
 $('skip').disabled=timer.done;$('skip').style.opacity=timer.done?.4:1
 if(justFinished)celebrate()
 if(lastRunning!==timer.running){native?.postMessage({running:timer.running});lastRunning=timer.running;stopPreview();syncWater()}
}
function pulse(){
 const signal=timer.tick(Date.now())
 if(signal)cue(signal)
 draw()
}
function paint(){
 $('chimes').setAttribute('aria-checked',cfg.chimes)
 $('range').innerHTML=(cfg.low===cfg.high?cfg.low:cfg.low+'–'+cfg.high)+' min'+icon('down')
 const level=cfg.mute?0:cfg.volume
 $('quickVolume').value=level
 $('quickVolume').style.setProperty('--fill',level+'%')
 $('quickVolume').setAttribute('aria-valuetext',level+'%')
 $('quickVolume').title='Volume: '+level+'%'
 $('sound').innerHTML=icon(cfg.mute?'mute':'sound')
 $('sound').title=cfg.mute?'Unmute':'Mute all sounds';$('sound').setAttribute('aria-label',$('sound').title)
 draw()
}
$('start').onclick=()=>{ready();pulse();if(timer.running)timer.pause(Date.now());else timer.start(Date.now());draw()}
function setVolume(level){
 cfg.mute=level===0
 if(level>0)cfg.volume=level
 native?.postMessage({liveVolume:level/100});syncWater()
 save();paint()
}
$('sound').onclick=()=>setVolume(cfg.mute?cfg.volume:0)
$('quickVolume').oninput=e=>setVolume(e.target.valueAsNumber)
$('chimes').onclick=()=>{pulse();cfg.chimes=!cfg.chimes;timer.plan();save();paint()}
$('preview').onclick=()=>{ready();cue('ping')}
function confirmAction(title,detail,label,action){
 $('question').textContent=title;$('detail').textContent=detail;$('yes').textContent=label
 $('yes').onclick=()=>{$('confirm').close();action();draw()}
 $('confirm').showModal()
}
$('cancel').onclick=()=>$('confirm').close()
$('reset').onclick=()=>{if(timer.done||(!timer.index&&timer.left===timer.duration&&!timer.running)){timer.reset();draw();return}
 confirmAction('Restart session?','Your task and intention will stay. The timer will return to the first Pomodoro.','Reset',()=>timer.reset())}
$('skip').onclick=()=>{
 pulse();if(timer.done)return
 const i=timer.index
 confirmAction(timer.rest?'Skip break?':'End this focus early?',i===2*cfg.count-2?'This will finish the session.':timer.rest?'Move to your next Pomodoro.':'Move to your break.','Continue',()=>{
 pulse();if(i!==timer.index)return;timer.end=Date.now();timer.advance()
 })
}
const keys=['focus','rest','count','low','high','tone','volume']
function values(){return Object.fromEntries(keys.map(k=>[k,k==='tone'?$(k).value:Number($(k).value)]))}
function validate(){
 let v=values(),error=v.low>v.high?'Minimum gap must be at most the maximum.':''
 const reset=['focus','rest','count'].some(k=>v[k]!==cfg[k])&&!timer.done&&(timer.running||timer.index||timer.left!==timer.duration)
 $('save').disabled=Boolean(error);$('save').textContent=reset?'Save and restart session':'Save settings'
 $('warn').textContent=error?error:reset?'Changing session length or count resets progress.':v.low>=v.focus?'This focus period ends before the first ping.':''
}
function settings(id){
 for(const k of keys)$(k).value=cfg[k]
 if(cfg.mute)$('volume').value=0
 $('prefs').showModal();validate();if(id)$(id).focus()
}
$('settings').onclick=()=>settings();$('range').onclick=()=>settings('low');$('progress').onclick=()=>settings('count')
$('close').onclick=()=>$('prefs').close()
$('listen').onclick=()=>{ready();if(!values().volume){$('warn').textContent='Raise the volume to listen.';return}cue('listen',values())}
$('form').oninput=validate
$('form').onsubmit=e=>{
 e.preventDefault();pulse();validate();if($('save').disabled)return
 let v=values(),reset=['focus','rest','count'].some(k=>v[k]!==cfg[k]),newGap=v.low!==cfg.low||v.high!==cfg.high
 const level=v.volume;delete v.volume
 Object.assign(cfg,v);if(reset)timer.reset();else if(newGap)timer.plan()
 setVolume(level);$('prefs').close()
}
document.addEventListener('keydown',e=>{
 if(e.code==='Space'&&e.target===document.body&&!document.querySelector('dialog[open]')){e.preventDefault();if(!e.repeat)$('start').click()}
})
window.addEventListener('resize',()=>{clearTimeout(resizeID);resizeID=setTimeout(()=>{landscape($('art'));adjust()},140)})
let streamSource,streamGain,streamBuffer,previewTimeout,fadeTimeout
let shuffled,shuffleGain
const nextWater=waterBag()
function streamAudio(gain){
 if(cfg.shuffle&&gain){
   ready()
   if(!ctx)return
   if(!shuffled){
     shuffleGain=ctx.createGain()
     shuffleGain.gain.value=0
     shuffleGain.connect(ctx.destination)
     shuffled=waterShuffle(ctx,shuffleGain,nextWater)
   }
   shuffleGain.gain.setTargetAtTime(gain,ctx.currentTime,.06)
 }else if(shuffled){
   const old=shuffled,out=shuffleGain
   shuffled=shuffleGain=null
   out.gain.setTargetAtTime(0,ctx.currentTime,.045)
   setTimeout(()=>{old.stop();out.disconnect()},300)
 }
 if(cfg.shuffle)gain=0
 if(native){native.postMessage({stream:gain});return}
 if(!ctx)return
 clearTimeout(fadeTimeout)
 if(!streamSource&&gain){
   if(!streamBuffer){
     const samples=brook()
     streamBuffer=ctx.createBuffer(2,samples[0].length,24000)
     samples.forEach((data,i)=>streamBuffer.copyToChannel(data,i))
   }
   streamSource=ctx.createBufferSource()
   streamSource.buffer=streamBuffer;streamSource.loop=true
   streamGain=ctx.createGain();streamGain.gain.value=0
   streamSource.connect(streamGain).connect(ctx.destination)
   streamSource.start()
 }
 if(!streamSource)return
 const param=streamGain.gain,now=ctx.currentTime
 param.cancelScheduledValues(now)
 param.setTargetAtTime(gain,now,gain?.16:.055)
 if(!gain)fadeTimeout=setTimeout(()=>{
   streamSource.stop();streamSource.disconnect();streamGain.disconnect();streamSource=null
 },420)
}
function syncWater(){
 const playing=cfg.flow&&timer.running
 const amount=(playing||previewTimeout)&&!cfg.mute?cfg.waterLevel*cfg.volume/10000:0
 streamAudio(amount)
 $('shuffle').setAttribute('aria-checked',cfg.shuffle)
 $('flow').setAttribute('aria-checked',cfg.flow)
 $('waterLevel').value=cfg.waterLevel
 $('waterPct').textContent=cfg.waterLevel+'%'
 document.body.classList.toggle('effects',cfg.motion)
 $('motion').setAttribute('aria-checked',cfg.motion&&!calm.matches)
 $('motion').disabled=calm.matches
 $('reduceHint').hidden=!calm.matches
 $('waterPreview').hidden=playing
 $('waterPreview').textContent=previewTimeout?'Stop preview':'Listen'
 $('flowStatus').textContent=cfg.mute?'Master muted':cfg.waterLevel===0?'Volume is zero':playing?'Playing':previewTimeout?'Previewing':cfg.flow?'On with timer':'Off'
}
function stopPreview(){clearTimeout(previewTimeout);previewTimeout=null}
$('prefs').addEventListener('close',()=>{stopPreview();syncWater()})
$('shuffle').onclick=()=>{cfg.shuffle=!cfg.shuffle;ready();save();syncWater()}
$('flow').onclick=()=>{ready();stopPreview();cfg.flow=!cfg.flow;save();syncWater()}
$('waterLevel').oninput=e=>{cfg.waterLevel=e.target.valueAsNumber;save();syncWater()}
$('waterPreview').onclick=()=>{
 ready()
 if(previewTimeout)stopPreview()
 else if(!cfg.mute&&cfg.waterLevel)previewTimeout=setTimeout(()=>{stopPreview();syncWater()},cfg.shuffle?192000:8000)
 syncWater()
}
$('motion').onclick=()=>{cfg.motion=!cfg.motion;save();animateScene();syncWater()}
calm.addEventListener('change',syncWater)
const celebrate=setupLeaves($('leaves'))
landscape($('art'));adjust();paint()

document.addEventListener('visibilitychange',pulse)
