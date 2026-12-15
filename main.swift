import Cocoa
import WebKit
import AVFoundation

final class App: NSObject, NSApplicationDelegate, WKScriptMessageHandler, NSWindowDelegate {
    var window: NSWindow!
    var web: WKWebView!
    var timer: Timer?
    var activity: NSObjectProtocol?
    var panel: NSPanel?
    var dismiss: Timer?
    var sound: AVAudioPlayer?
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
        let config = WKWebViewConfiguration()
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
        window.titlebarAppearsTransparent=true
        window.isReleasedWhenClosed=false
        window.contentMinSize=NSSize(width:650,height:620)
        window.contentView=web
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
                (()=>{ $('task').value='Test'; $('task').dispatchEvent(new Event('input'));
                $('intent').value='Breathe'; $('intent').dispatchEvent(new Event('input'));
                $('start').click(); timer.end=Date.now()+timer.next+400; })()
                """)
                DispatchQueue.main.asyncAfter(deadline:.now()+1.8) {
                    self.web.evaluateJavaScript("""
                    (()=>{ if(timer.running)$('start').click();
                    return [cfg.task,timer.running,$('chimes').offsetWidth,$('phase').textContent].join('|') })()
                    """){ value,error in
                        let message=self.panel?.contentView?.subviews.compactMap{($0 as? NSTextField)?.stringValue}.last
                        let ok = value as? String == "Test|false|42|Focus" && self.sound != nil && message=="Breathe" && !self.running
                        print("Hidden timer, native cue, intention, pause:",ok,value ?? "",error?.localizedDescription ?? "")
                        exit(ok ? 0 : 1)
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
        dismiss=Timer.scheduledTimer(withTimeInterval:8,repeats:false){_ in p.orderOut(nil)}
    }
}
let app=NSApplication.shared
let delegate=App()
app.delegate=delegate
app.setActivationPolicy(delegate.test ? .accessory : .regular)
app.run()
