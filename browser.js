'use strict'
if(!native){
 document.body.classList.add('browser')
 $('webOptions').hidden=false
 const onlineApp=location.protocol!=='file:'&&window.isSecureContext
 const hasWorker=onlineApp&&'serviceWorker' in navigator
 const registration=hasWorker?navigator.serviceWorker.register('./sw.js').catch(()=>null):Promise.resolve(null)
 const floating=onlineApp&&window.documentPictureInPicture?.requestWindow&&window.documentPictureInPicture
 const locks=onlineApp&&navigator.wakeLock
 const canNotify=onlineApp&&'Notification' in window
 cfg.awake??=matchMedia('(pointer:coarse)').matches
 let lock,pending=false,leaving=false,mini,clockWindow=window,interval,noticeUntil=0,openPending=false,lastTime
 function awakeStatus(text){
   $('awake').setAttribute('aria-checked',!!cfg.awake&&!!locks)
   $('awakeHint').textContent=text
 }
 function wantLock(){return cfg.awake&&timer.running&&!document.hidden&&!leaving}
 async function syncLock(){
   if(!locks){
     $('awakeRow').hidden=true
     return awakeStatus('Screen wake lock is unavailable in this browser.')
   }
   if(!wantLock()){
     const old=lock;lock=null
     old?.release().catch(()=>{})
     return awakeStatus(cfg.awake?'Keeps this screen on during focus and breaks while visible.':'Your usual screen timeout applies.')
   }
   if(pending||lock)return
   pending=true
   try{
     const sentinel=await locks.request('screen')
     if(!wantLock()){await sentinel.release();return}
     if(sentinel.released)throw Error()
     lock=sentinel
     awakeStatus('Screen awake while Stillwater is visible.')
     sentinel.addEventListener('release',()=>{
       if(lock!==sentinel)return
       lock=null
       awakeStatus('Your device released the screen lock. Toggle to try again.')
     },{once:true})
   }catch{awakeStatus('Your device couldn’t keep the screen on. Check power-saving settings.')}
   finally{pending=false}
 }
 $('awake').onclick=()=>{cfg.awake=!cfg.awake;save();syncLock()}
 function notifyStatus(hint){
   const allowed=canNotify&&Notification.permission==='granted'
   $('notifyRow').hidden=!canNotify
   $('notify').setAttribute('aria-checked',!!cfg.notify&&allowed)
   $('notifyHint').textContent=hint||(!canNotify?'Reminders appear inside Stillwater.':Notification.permission==='denied'?
   'Notifications are blocked in your browser settings.':'Show task and intention text outside this tab when it’s hidden. Keep the app open.')
 }
 let requesting=false
 function firstStart(){
   if(!canNotify||cfg.notify!==undefined||Notification.permission==='denied')return
   requestReminders()
 }
 async function requestReminders(){
   if(requesting)return
   requesting=true
   // Remember a dismissal even if the tab closes while the prompt is open.
   cfg.notify=false
   save()
   try{
     const permission=Notification.permission==='default'?await Notification.requestPermission():Notification.permission
     cfg.notify=permission==='granted'
     save();notifyStatus(permission==='default'?'Permission dismissed. Reminders stay in the app.':'')
   }catch{notifyStatus('Notifications unavailable. Reminders stay in the app.')}
   finally{requesting=false}
 }
 $('notify').onclick=()=>{
   if(cfg.notify&&Notification.permission==='granted'){cfg.notify=false;save();notifyStatus();return}
   requestReminders()
 }
 async function remind(message){
   if(mini&&!mini.closed){
     noticeUntil=Date.now()+8000
     mini.document.querySelector('p').textContent=message
     return
   }
   if(!document.hidden||!cfg.notify||!canNotify||Notification.permission!=='granted')return
   const options={body:message,tag:'stillwater-reminder',icon:'icon-192.png',silent:true}
   try{
     const reg=await registration
     if(!document.hidden||!cfg.notify||mini)return
     if(reg?.active&&reg.showNotification)await reg.showNotification('Stillwater',options)
     else new Notification('Stillwater',options)
   }catch{notifyStatus('System reminders unavailable. Reminders stay in the app.')}
 }
 function renderMini(time,phase){
   if(!mini||mini.closed)return
   const doc=mini.document
   const text=timer.done?'Session complete':time
   if(doc.querySelector('strong').textContent!==text)doc.querySelector('strong').textContent=text
   doc.querySelector('small').textContent=timer.done?'Stillwater':phase+' · '+timer.round+' / '+cfg.count
   doc.querySelector('button').textContent=timer.running?'Pause':timer.done?'Start again':timer.left===timer.duration?'Start':'Resume'
   if(Date.now()>=noticeUntil)doc.querySelector('p').textContent=timer.done?$('gratitude').textContent:timer.rest?'Take a breath.':cfg.task||'Focus deeply. Return gently.'
 }
 function runClock(){
   if(!clockWindow.closed)clockWindow.clearInterval(interval)
   clockWindow=mini||window
   interval=clockWindow.setInterval(pulse,250)
 }
 $('floatTimer').hidden=!floating
 const floatInfo=floating?'Keep the timer and reminders above other windows.':'Floating windows are unavailable here. Reminders still appear in the app.'
 $('floatHint').textContent=floatInfo
 $('floatTimer').onclick=async()=>{
   if(mini&&!mini.closed){mini.close();return}
   if(openPending)return
   openPending=true
   try{
     const win=await floating.requestWindow({width:350,height:186})
     mini=win;noticeUntil=0
     win.addEventListener('pagehide',()=>{
       if(mini!==win)return
       mini=null;runClock();$('floatTimer').textContent='Open floating timer'
     },{once:true})
     win.document.title='Stillwater'
     win.document.body.innerHTML=`<style>
       body{margin:0;background:linear-gradient(155deg,#c2ded9,#fff1d6);color:#173f40;font:14px system-ui;display:grid;grid-template-columns:1fr auto;align-items:center;gap:6px 10px;padding:14px 19px}
       small{grid-column:1/-1;text-transform:uppercase;letter-spacing:2px;font-weight:600}
       strong{font-size:clamp(24px,12vw,50px);font-weight:300;font-variant-numeric:tabular-nums}
       button{border:0;border-radius:30px;background:#173f40;color:white;padding:11px 16px;cursor:pointer}
       p{grid-column:1/-1;font:17px Georgia;margin:0;overflow-wrap:anywhere}
     </style><small></small><strong></strong><button></button><p role="status"></p>`
     win.document.querySelector('button').onclick=()=>$('start').click()
     $('prefs').close();$('floatTimer').textContent='Close floating timer';$('floatHint').textContent=floatInfo
     lastTime=null;runClock();pulse()
   }catch{$('floatHint').textContent='Couldn’t open a floating window. Use system reminders instead.'}
   finally{openPending=false}
 }
 function tick(time,phase,changed){
   if(changed)syncLock()
   if(timer.index===0&&timer.left===timer.duration)noticeUntil=0
   if(mini&&(changed||lastTime!==time||noticeUntil&&Date.now()>=noticeUntil)){
     if(Date.now()>=noticeUntil)noticeUntil=0
     renderMini(time,phase)
   }
   lastTime=time
 }
 browserView={tick,remind,firstStart}
 $('prefs').addEventListener('close',()=>{if(mini)pulse()})
 document.addEventListener('visibilitychange',()=>{syncLock();notifyStatus()})
 window.addEventListener('pagehide',()=>{leaving=true;syncLock();mini?.close()})
 window.addEventListener('pageshow',()=>{leaving=false;pulse();syncLock()})
 if(matchMedia('(pointer:coarse)').matches)$('intent').placeholder='Intention at each ping'
 notifyStatus();syncLock();runClock()
 landscape($('art'));adjust()
}
