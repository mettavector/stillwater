const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const vm=require('node:vm')

test('offline shell covers the web interface and installed app icons',()=>{
 const scope='https://example.org/stillwater/'
 const context=vm.createContext({self:{registration:{scope},addEventListener(){}}})
 vm.runInContext(fs.readFileSync('sw.js','utf8'),context)
 const shell=vm.runInContext('shell',context)
 const html=fs.readFileSync('index.html','utf8')
 const manifest=JSON.parse(fs.readFileSync('manifest.webmanifest','utf8'))
 for(const item of shell)assert.ok(fs.existsSync(item),item)
 for(const [,path] of html.matchAll(/(?:src|href)="([^"]+)"/g))assert.ok(shell.includes(path),path)
 for(const icon of manifest.icons)assert.ok(shell.includes(icon.src))
 assert.ok(shell.includes(manifest.start_url))
 assert.equal(new URL(manifest.scope,scope).href,scope)
})

function testBrowser(Notification){
 const events={},fields={},requests=[]
 const context=vm.createContext({
   native:false,location:{protocol:'https:'},window:{isSecureContext:true,clearInterval(){},addEventListener(){}},
   document:{hidden:false,body:{classList:{add(){}}},addEventListener(name,fn){events[name]=fn}},
   navigator:{wakeLock:{request:()=>new Promise(resolve=>requests.push(resolve))}},
   $:id=>fields[id]??={setAttribute(){},addEventListener(){}},matchMedia:()=>({matches:true}),
   cfg:{},timer:{running:false},browserView:null,landscape(){},adjust(){},clearInterval(){},pulse(){}
 })
 if(Notification){
   context.window.Notification=context.Notification=Notification
   context.save=()=>{}
 }
 context.window.setInterval=()=>1
 vm.runInContext(fs.readFileSync('browser.js','utf8'),context)
 return {context,requests,events,fields}
}

test('a wake lock granted after pause is released, then visibility restores it only while running',async()=>{
 const {context,requests,events}=testBrowser()
 const tick=()=>context.browserView.tick('25:00','Focus',true)
 let releases=0
 const grant=async()=>{
   requests.shift()({release:async()=>{releases++},addEventListener(){}})
   await new Promise(resolve=>setImmediate(resolve))
 }
 context.timer.running=true;tick()
 context.timer.running=false;tick()
 await grant()
 assert.equal(releases,1)
 context.timer.running=true;tick();await grant()
 context.document.hidden=true;events.visibilitychange()
 assert.equal(releases,2)
 context.document.hidden=false;events.visibilitychange();await grant()
 context.timer.running=false;tick()
 assert.equal(releases,3)
 assert.equal(requests.length,0)
})

test('ask once on first start and honor a saved opt-out or dismissal',async()=>{
 for(const response of ['granted','denied','default']){
   let requests=0
   const {context}=testBrowser({
     permission:'default',
     async requestPermission(){requests++;return response}
   })
   assert.equal(requests,0)
   context.browserView.firstStart()
   await new Promise(resolve=>setImmediate(resolve))
   assert.equal(context.cfg.notify,response==='granted')
   context.browserView.firstStart()
   context.cfg.notify=false
   context.browserView.firstStart()
   assert.equal(requests,1)
 }
})

test('an update fetches fresh assets and takes over without waiting for every tab to close',async()=>{
 const events={},order=[],scope='https://example.org/stillwater/'
 const context=vm.createContext({
   URL,Request,
   self:{registration:{scope},addEventListener(name,fn){events[name]=fn},
     skipWaiting(){order.push('skip')},clients:{claim(){order.push('claim')}}},
   caches:{async open(){return {async addAll(requests){
     assert.ok(requests.every(r=>r.cache==='reload'&&r.url.startsWith(scope)))
     assert.ok(requests.some(r=>r.url===scope+'leaves.js'))
     order.push('fresh')
   }}},async keys(){return ['stillwater:'+scope+':4','other-app']},async delete(key){order.push(key)}}
 })
 vm.runInContext(fs.readFileSync('sw.js','utf8'),context)
 for(const name of ['install','activate']){
   let job
   events[name]({waitUntil(promise){job=promise}})
   await job
 }
 assert.deepEqual(order,['fresh','skip','stillwater:'+scope+':4','claim'])
})
