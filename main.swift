import Cocoa
import WebKit
import AVFoundation

final class GlassBar: NSVisualEffectView {
    override var mouseDownCanMoveWindow: Bool { true }
    override func mouseDown(with event: NSEvent) {
        window?.performDrag(with:event)
    }

    func adapt(night: Bool) {
        appearance = NSAppearance(named:night ? .darkAqua : .aqua)
        material = night ? .hudWindow : .titlebar
        layer?.backgroundColor = (night ? NSColor.black.withAlphaComponent(0.38)
                                       : NSColor(calibratedRed:0.76,green:0.88,blue:0.86,alpha:0.28)).cgColor
    }
}

final class App: NSObject, NSApplicationDelegate, WKScriptMessageHandler, NSWindowDelegate {
    var window: NSWindow!
    var web: WKWebView!
    let bar = GlassBar()
    var timer: Timer?
    var activity: NSObjectProtocol?
    var panel: NSPanel?
    var dismiss: Timer?
    var sound: AVAudioPlayer?
    var stream: AVAudioPlayer?
    var streamStop: Timer?
    var streamVolume: Float = 0

    func setStream(_ target:Float) {
        streamStop?.invalidate()
        streamVolume=target
        if target == 0 {
            guard let player=stream,player.isPlaying else{return}
            player.setVolume(0,fadeDuration:0.25)
            streamStop=Timer.scheduledTimer(withTimeInterval:0.3,repeats:false){[weak self] _ in
                if self?.streamVolume == 0 {player.pause()}
            }
            return
        }
        if stream == nil,let url=Bundle.main.url(forResource:"brook",withExtension:"wav"){
            stream=try? AVAudioPlayer(contentsOf:url)
            stream?.numberOfLoops = -1
        }
        guard let player=stream else{return}
        let starting = !player.isPlaying
        if starting {player.volume=0;player.play()}
        player.setVolume(test ? 0 : target, fadeDuration:starting ? 0.9 : 0.09)
    }
    @objc func didWake(_ notice:Notification) {
        web.evaluateJavaScript("pulse();syncWater()")
    }
    var running = false
    var ticking = false
    let test = CommandLine.arguments.contains("--verify")
    func applicationDidFinishLaunching(_ note: Notification) {
        let menu = NSMenu()
        let appItem = menu.addItem(withTitle: "Stillwater", action: nil, keyEquivalent: "")
        let submenu = NSMenu()
        appItem.submenu = submenu
        submenu.addItem(withTitle: "Hide Stillwater", action: #selector(NSApplication.hide(_:)), keyEquivalent: "h")
        submenu.addItem(withTitle: "Quit Stillwater", action: #selector(NSApplication.terminate(_:)), keyEquivalent: "q")
        let edit = menu.addItem(withTitle: "Edit", action: nil, keyEquivalent: "")
        edit.submenu = NSMenu(title:"Edit")
        for (title, key) in [("Undo","z"),("Cut","x"),("Copy","c"),("Paste","v"),("Select All","a")] {
            edit.submenu!.addItem(withTitle:title,action:NSSelectorFromString(key=="a" ? "selectAll:" : title.lowercased()+":"),keyEquivalent:key)
        }
        NSApp.mainMenu = menu
        NSWorkspace.shared.notificationCenter.addObserver(self,selector:#selector(didWake(_:)),name:NSWorkspace.didWakeNotification,object:nil)
        let config = WKWebViewConfiguration()
        config.mediaTypesRequiringUserActionForPlayback = []
        config.userContentController.add(self,name:"stillwater")
        if !test, let saved=UserDefaults.standard.string(forKey:"settings"),
           let data=try? JSONEncoder().encode(saved),let source=String(data:data,encoding:.utf8){
            config.userContentController.addUserScript(WKUserScript(source:"window.savedSettings="+source, injectionTime:.atDocumentStart, forMainFrameOnly:true))
        }
        let size=NSScreen.main?.visibleFrame.size ?? NSSize(width:1030,height:760)
        let rect=NSRect(x:0,y:0,width:min(size.width,1060),height:min(size.height-32,770))
        web=WKWebView(frame:rect,configuration:config)
        window=NSWindow(contentRect:rect,styleMask:[.titled,.closable,.miniaturizable,.resizable,.fullSizeContentView],backing:.buffered,defer:false)
        window.title="Stillwater"
        window.titleVisibility = .hidden
        window.titlebarAppearsTransparent = true
        window.isOpaque = false
        window.backgroundColor = .clear
        // Keep a native drag target above the interactive web view.
        window.isMovable = true
        window.isReleasedWhenClosed=false
        let root = NSView(frame:rect)
        window.contentView = root
        bar.blendingMode = .behindWindow
        bar.state = .active
        bar.wantsLayer = true
        bar.adapt(night: false)
        web.translatesAutoresizingMaskIntoConstraints = false
        bar.translatesAutoresizingMaskIntoConstraints = false
        root.addSubview(web)
        root.addSubview(bar)
        // Let AppKit choose the title bar height, including in full screen.
        let guide = window.contentLayoutGuide as! NSLayoutGuide
        NSLayoutConstraint.activate([
            web.topAnchor.constraint(equalTo:guide.topAnchor),
            web.bottomAnchor.constraint(equalTo:root.bottomAnchor),
            web.leadingAnchor.constraint(equalTo:root.leadingAnchor),
            web.trailingAnchor.constraint(equalTo:root.trailingAnchor),
            bar.topAnchor.constraint(equalTo:root.topAnchor),
            bar.bottomAnchor.constraint(equalTo:web.topAnchor),
            bar.leadingAnchor.constraint(equalTo:root.leadingAnchor),
            bar.trailingAnchor.constraint(equalTo:root.trailingAnchor)
        ])
        root.layoutSubtreeIfNeeded()
        window.contentMinSize = NSSize(width:650,height:620+bar.bounds.height)
        window.delegate=self
        window.center()
        let base=Bundle.main.resourceURL!
        web.loadFileURL(base.appendingPathComponent("index.html"),allowingReadAccessTo:base)
        if !test {
            window.makeKeyAndOrderFront(nil)
            NSApp.activate(ignoringOtherApps:true)
        } else {
            DispatchQueue.main.asyncAfter(deadline:.now()+2) {
                self.web.evaluateJavaScript("""
                (()=>{ window.webkit.messageHandlers.stillwater.postMessage({night:true}); $('task').value='Test'; $('task').dispatchEvent(new Event('input'));
                $('intent').value='Breathe'; $('intent').dispatchEvent(new Event('input'));
                $('flow').click(); $('start').click(); timer.end=Date.now()+timer.next+400; })()
                """)
                DispatchQueue.main.asyncAfter(deadline:.now()+1.8) {
                    let dark = self.bar.material == .hudWindow
                    let playing = self.stream?.isPlaying == true && self.stream?.numberOfLoops == -1
                    self.web.evaluateJavaScript("""
                    (()=>{ window.webkit.messageHandlers.stillwater.postMessage({night:false}); if(timer.running)$('start').click();
                    return [cfg.task,timer.running,$('chimes').offsetWidth,$('phase').textContent].join('|') })()
                    """){ value,error in
                        let message=self.panel?.contentView?.subviews.compactMap{($0 as? NSTextField)?.stringValue}.last
                        let ok = value as? String == "Test|false|42|Focus" && self.sound != nil && message=="Breathe" && !self.running
                        DispatchQueue.main.asyncAfter(deadline:.now()+0.55) {
                            let window = self.window!
                            let barHeight = window.frame.height - self.web.bounds.height
                            let movable = window.isMovable && window.styleMask.contains(.titled) && barHeight > 0
                            let bar = self.bar
                            let controls = [NSWindow.ButtonType.closeButton,.miniaturizeButton,.zoomButton].allSatisfy {
                                window.standardWindowButton($0)?.isHidden == false
                            }
                            let glass = bar.bounds.height == barHeight && bar.mouseDownCanMoveWindow
                                && bar.bounds.width == self.web.bounds.width && window.titleVisibility == .hidden
                            let adaptive = dark && bar.material == .titlebar
                            print("Movable, controls, glass, adaptive, height:",movable,controls,glass,adaptive,barHeight)
                            let passed = ok && playing && self.stream?.isPlaying == false && movable && controls && glass && adaptive
                            print("Hidden timer, chime, intention, water loop and pause:",passed,value ?? "",error?.localizedDescription ?? "")
                            self.web.evaluateJavaScript("$('shuffle').click(); $('waterPreview').click()")
                            DispatchQueue.main.asyncAfter(deadline:.now()+1.0){
                                self.web.evaluateJavaScript("(()=>{const ok=ctx.state==='running' && shuffled?.current()!==undefined; $('waterPreview').click(); return ok && !shuffled})()"){result,_ in
                                    print("Shuffle play and stop:",result ?? "failed")
                                    print("Reminder dismissed:",self.panel == nil)
                                    let verified = passed && result as? Bool == true && self.panel == nil
                                    self.web.evaluateJavaScript("""
                                    (()=>{
                                      cfg.flow=false
                                      timer.start(Date.now())
                                      timer.end=Date.now()-7200000
                                      timer.tick(Date.now())
                                      draw()
                                      const finished=timer.done && $('time').hidden && !$('gratitude').hidden &&
                                        $('gratitude').textContent==='Your effort today matters. Take a moment to appreciate it.'
                                      $('start').click()
                                      return finished && timer.running && timer.index===0 && !$('time').hidden && $('gratitude').hidden
                                    })()
                                    """){done,_ in
                                        print("Gratitude and restart:",done ?? "failed")
                                        exit(verified && done as? Bool == true ? 0 : 1)
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }
    }
    func applicationShouldHandleReopen(_ sender:NSApplication,hasVisibleWindows flag:Bool)->Bool{
        window.makeKeyAndOrderFront(nil);return true
    }
    func windowShouldClose(_ sender:NSWindow)->Bool{
        if running {sender.miniaturize(nil);return false}
        NSApp.terminate(nil);return true
    }
    func userContentController(_ controller:WKUserContentController,didReceive msg:WKScriptMessage){
        guard msg.frameInfo.isMainFrame, msg.frameInfo.request.url?.isFileURL == true,
              let data=msg.body as? [String:Any] else{return}
        if let night=data["night"] as? Bool { bar.adapt(night:night) }
        if let value=data["save"] as? String, !test {UserDefaults.standard.set(value,forKey:"settings")}
        if let on=data["running"] as? Bool,on != running {
            running=on
            if on{
                activity=ProcessInfo.processInfo.beginActivity(options:[.userInitiatedAllowingIdleSystemSleep],reason:"Pomodoro timer")
                timer=Timer.scheduledTimer(withTimeInterval:0.25,repeats:true){[weak self] _ in
                    guard let self=self,!self.ticking else{return}
                    self.ticking=true
                    self.web.evaluateJavaScript("pulse()"){_,_ in self.ticking=false}
                }
            }else{
                timer?.invalidate();timer=nil
                if let a=activity{ProcessInfo.processInfo.endActivity(a);activity=nil}
            }
        }
        if let gain=data["stream"] as? Double {setStream(Float(min(1,max(0,gain))))}
        if let v=data["liveVolume"] as? Double {sound?.volume=Float(v)}
        if let tone=data["tone"] as? String,let vol=data["volume"] as? Double,vol>0,
           ["end","bowl","wood","drop"].contains(tone),
           let url=Bundle.main.url(forResource:tone,withExtension:"wav"){
            sound=try? AVAudioPlayer(contentsOf:url)
            sound?.volume=Float(vol)
            if !test {sound?.play()}
        }
        if let message=data["message"] as? String,!message.isEmpty {remind(message)}
    }
    func remind(_ text:String){
        panel?.orderOut(nil);dismiss?.invalidate()
        let screen=NSScreen.screens.first(where:{$0.frame.contains(NSEvent.mouseLocation)}) ?? NSScreen.main!
        let box=screen.visibleFrame
        let label=NSTextField(wrappingLabelWithString:text)
        label.font = .systemFont(ofSize:17,weight:.medium)
        label.textColor=NSColor(red:0.08,green:0.25,blue:0.23,alpha:1)
        label.preferredMaxLayoutWidth=308
        let h=max(26,label.sizeThatFits(NSSize(width:308,height:300)).height)
        let f=NSRect(x:box.maxX-370,y:box.maxY-h-96,width:350,height:h+72)
        let p=NSPanel(contentRect:f,styleMask:[.borderless,.nonactivatingPanel],backing:.buffered,defer:false)
        p.level = .floating;p.hidesOnDeactivate=false;p.ignoresMouseEvents=true
        p.collectionBehavior=[.canJoinAllSpaces,.fullScreenAuxiliary,.transient,.ignoresCycle]
        p.backgroundColor = .clear;p.isOpaque=false;p.hasShadow=true
        let v=NSView(frame:NSRect(origin:.zero,size:f.size));v.wantsLayer=true
        v.layer?.backgroundColor=NSColor(red:0.98,green:0.97,blue:0.91,alpha:0.98).cgColor
        v.layer?.cornerRadius=20
        let title=NSTextField(labelWithString:"☼   S T I L L W A T E R")
        title.textColor=label.textColor;title.font = .systemFont(ofSize:11,weight:.medium)
        title.frame=NSRect(x:21,y:h+33,width:308,height:21)
        label.frame=NSRect(x:21,y:18,width:308,height:h)
        v.addSubview(title);v.addSubview(label);p.contentView=v
        panel=p
        if !test {p.orderFrontRegardless()}
        dismiss=Timer.scheduledTimer(withTimeInterval:test ? 1.65 : 8,repeats:false){ [weak self] _ in
            NSAnimationContext.runAnimationGroup({ context in
                context.duration = self?.test == true ? 0.35 : 1.8
                context.timingFunction = CAMediaTimingFunction(name:.easeInEaseOut)
                p.animator().alphaValue = 0
            }, completionHandler: { [weak self] in
                p.orderOut(nil)
                if self?.panel === p { self?.panel = nil }
            })
        }
    }
}
let app=NSApplication.shared
let delegate=App()
app.delegate=delegate
app.setActivationPolicy(delegate.test ? .accessory : .regular)
app.run()
