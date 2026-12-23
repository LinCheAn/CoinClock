import JavaScriptCore
import AppKit
import ServiceManagement
import UserNotifications

struct State: Codable {
    var on = false
    var time = "00:05"
    var last: String?
    var logs = [[String]]()
    func due(_ now:String) -> Bool {
        on && String(now.suffix(5)) >= time && last != String(now.prefix(10))
    }
    static func restore() -> State {
        if let data = UserDefaults.standard.data(forKey:"schedule"),
           let s = try? JSONDecoder().decode(State.self, from:data) { return s }
        let path = FileManager.default.homeDirectoryForCurrentUser.appendingPathComponent("Library/Application Support/coinclock/prefs.json")
        var s = (try? JSONDecoder().decode(State.self, from:Data(contentsOf:path))) ?? State()
        s.on = false
        return s
    }
}
func stamp() -> String {
    let f = DateFormatter()
    f.locale = Locale(identifier:"en_US_POSIX")
    f.dateFormat = "yyyy-MM-dd HH:mm"
    return f.string(from:Date())
}
func check(_ ok:Bool,_ name:String) {
    print(ok ? "PASS" : "FAIL",name)
    if !ok {exit(1)}
}
if CommandLine.arguments.contains("--test") {
    var s = State.restore()
    print("import",s.time,s.logs.count,s.last ?? "-")
    s = State(time:"00:01")
    check(!s.due("2026-12-22 00:05"),"paused")
    s.on = true
    check(!s.due("2026-12-22 00:00"),"early")
    check(s.due("2026-12-22 00:01"),"on time")
    s.last = "2026-12-22"
    check(!s.due("2026-12-22 23:59"),"same day")
    check(s.due("2026-12-23 08:00"),"wake")
    let saved = try JSONDecoder().decode(State.self,from:JSONEncoder().encode(s))
    check(saved.last == s.last && saved.on && saved.time == s.time,"roundtrip")
    var j=Job(id:"test",mode:"test")
    check(!j.apply("claim") && j.apply("take") && !j.apply("take") && j.apply("claim") && !j.apply("allow") && j.apply("ready"),"read only")
    j=Job(id:"run",mode:"run")
    check(j.apply("take") && !j.apply("allow") && j.apply("claim") && j.apply("allow") && !j.apply("allow") && j.apply("done") && !j.apply("claim"),"one click")
    j=Job(id:"expired",mode:"run"); j.expires = .distantPast
    check(!j.apply("take"),"expired")
    exit(0)
}
@MainActor
class Controller:NSObject,NSApplicationDelegate {
    var state = State.restore()
    let menu = NSStatusBar.system.statusItem(withLength:NSStatusItem.variableLength)
    var automatic=false
    var worker:String?, started="", testing=false
    let site = URL(string:"https://shopee.tw/shopee-coins")!
    func applicationDidFinishLaunching(_ n:Notification){
        do {try installBridge()} catch {NSAlert(error:error).runModal()}
        setup()
        refresh()
        show()
        Timer.scheduledTimer(timeInterval:30,target:self,selector:#selector(tick),userInfo:nil,repeats:true)
        NSWorkspace.shared.notificationCenter.addObserver(self,selector:#selector(tick),name:NSWorkspace.didWakeNotification,object:nil)
        tick()
    }
    let panel = NSWindow(contentRect:NSMakeRect(0,0,456,380),styleMask:[.titled,.closable,.miniaturizable],backing:.buffered,defer:false)
    let headline = NSTextField(labelWithString:"")
    let historyView = NSTextView()
    let probeButton = NSButton()
    let signin = NSButton()
    let checkNow = NSButton()
    func setup(){
        panel.title = "CoinClock Native"
        panel.isReleasedWhenClosed = false
        panel.center()
        let bar = NSMenu()
        let appItem = bar.addItem(withTitle:"CoinClock",action:nil,keyEquivalent:"")
        let sub = NSMenu()
        sub.addItem(withTitle:"關閉視窗",action:#selector(NSWindow.performClose(_:)),keyEquivalent:"w")
        sub.addItem(withTitle:"結束 CoinClock",action:#selector(NSApplication.terminate(_:)),keyEquivalent:"q")
        appItem.submenu = sub
        let edit = bar.addItem(withTitle:"編輯",action:nil,keyEquivalent:"")
        let edits = NSMenu(title:"編輯")
        edits.addItem(withTitle:"複製",action:#selector(NSText.copy(_:)),keyEquivalent:"c")
        edits.addItem(withTitle:"貼上",action:#selector(NSText.paste(_:)),keyEquivalent:"v")
        edits.addItem(withTitle:"全選",action:#selector(NSText.selectAll(_:)),keyEquivalent:"a")
        edit.submenu = edits
        NSApp.mainMenu = bar
        func place(_ v:NSView,_ x:Int,_ y:Int,_ w:Int,_ h:Int){
            v.frame = NSMakeRect(CGFloat(x),CGFloat(y),CGFloat(w),CGFloat(h))
            panel.contentView?.addSubview(v)
        }
        let badge = NSImageView(image:NSApp.applicationIconImage)
        place(badge,18,302,62,62)
        headline.font = .boldSystemFont(ofSize:19)
        place(headline,90,331,350,26)
        place(NSTextField(labelWithString:"關閉視窗後繼續執行，雙擊 App 可重新開啟。"),90,306,360,21)
        func button(_ b:NSButton,_ title:String,_ sel:Selector,_ x:Int,_ y:Int){
            b.title = title;b.bezelStyle = .rounded;b.target = self;b.action = sel
            place(b,x,y,207,34)
        }
        button(signin,"開啟蝦皮登入",#selector(openLogin),20,257)
        button(checkNow,"立即簽到",#selector(manual),229,257)
        button(NSButton(),"設定每日時間並啟用…",#selector(enable),20,219)
        button(NSButton(),"停用排程",#selector(disable),229,219)
        place(NSTextField(labelWithString:"最近紀錄"),24,187,155,22)
        button(probeButton,"Chrome 唯讀測試",#selector(probe),229,184)
        let scroll = NSScrollView()
        scroll.hasVerticalScroller = true
        place(scroll,24,22,408,160)
        historyView.isEditable = false
        historyView.frame = scroll.contentView.bounds
        historyView.autoresizingMask = [.width]
        historyView.textContainerInset = NSSize(width:8,height:7)
        scroll.documentView = historyView
    }
    @objc func show(){
        if panel.isMiniaturized {panel.deminiaturize(nil)}
        panel.makeKeyAndOrderFront(nil)
        NSApp.activate(ignoringOtherApps:true)
    }
    func applicationShouldHandleReopen(_ sender:NSApplication,hasVisibleWindows flag:Bool)->Bool {
        show();return true
    }
    func refresh(){
        probeButton.isEnabled = worker == nil
        UserDefaults.standard.set(try? JSONEncoder().encode(state),forKey:"schedule")
        menu.button?.image = NSImage(systemSymbolName:"clock.badge.checkmark",accessibilityDescription:"CoinClock") ?? NSImage(systemSymbolName:"clock",accessibilityDescription:"CoinClock")
        menu.button?.toolTip = "CoinClock 蝦幣"
        headline.stringValue = worker != nil ? (testing ? "唯讀測試中…" : "簽到中…") : state.on ? "每日簽到  "+state.time : "排程已停用"
        historyView.string = state.logs.map{$0.joined(separator:"    ")}.joined(separator:"\n")
        historyView.font = .monospacedDigitSystemFont(ofSize:13,weight:.regular)
        signin.isEnabled = worker == nil
        checkNow.isEnabled = worker == nil
        signin.title = "用 Chrome 登入蝦皮"
        let m = NSMenu()
        func add(_ title:String,_ action:Selector? = nil)->NSMenuItem {
            let item = m.addItem(withTitle:title,action:action,keyEquivalent:"")
            item.target = self
            return item
        }
        _ = add("顯示主視窗",#selector(show))
        _ = add(state.on ? "每天 "+state.time+(SMAppService.mainApp.status == .enabled ? "" : " · 未自動啟動") : "CoinClock · 排程停用")
        if let row = state.logs.first {_ = add(row.joined(separator:"  "))}
        m.addItem(.separator())
        if worker == nil {
            _ = add("用 Chrome 登入蝦皮",#selector(openLogin))
            _ = add("立即簽到",#selector(manual))
        }
        _ = add("設定每日時間並啟用…",#selector(enable))
        _ = add("停用排程",#selector(disable))
        let history = NSMenu()
        for row in state.logs {history.addItem(withTitle:row.joined(separator:"  "),action:nil,keyEquivalent:"")}
        add("最近紀錄").submenu = history
        m.addItem(.separator())
        _ = add("結束 CoinClock",#selector(quit))
        menu.menu = m
    }
    @objc func quit(){NSApp.terminate(nil)}
    func confirm(_ text:String,_ picker:NSDatePicker? = nil)->Bool {
        NSApp.activate(ignoringOtherApps:true)
        let a = NSAlert()
        a.messageText = text
        a.accessoryView = picker
        a.addButton(withTitle:"繼續")
        a.addButton(withTitle:"取消")
        return a.runModal() == .alertFirstButtonReturn
    }
    @objc func enable(){
        let p = NSDatePicker(frame:NSMakeRect(0,0,180,28))
        p.datePickerElements = .hourMinute
        p.datePickerStyle = .textFieldAndStepper
        let t = state.time.split(separator:":").compactMap{Int($0)}
        if t.count == 2 {p.dateValue = Calendar.current.date(bySettingHour:t[0],minute:t[1],second:0,of:Date()) ?? Date()}
        guard confirm("每日簽到時間（本機）",p),confirm("請先停用舊版並登入新版。自動操作有停權風險。將設定登入時啟動，若已過時間可能立即執行。") else{return}
        let c = Calendar.current.dateComponents([.hour,.minute],from:p.dateValue)
        state.time = String(format:"%02d:%02d",c.hour!,c.minute!)
        state.on = true
        if SMAppService.mainApp.status != .enabled {
            do {try SMAppService.mainApp.register()} catch {NSAlert(error:error).runModal()}
        }
        UNUserNotificationCenter.current().requestAuthorization(options:[.alert,.sound]){_,_ in}
        refresh();tick()
    }
    @objc func disable(){
        state.on = false;refresh()
        if SMAppService.mainApp.status != .notRegistered {
            do {try SMAppService.mainApp.unregister()} catch {NSAlert(error:error).runModal()}
        }
    }
    @objc func manual(){
        if confirm("確定要嘗試簽到？這會計入今日次數，請至蝦皮確認入帳。"){run(true)}
    }
    @objc func tick(){run(false)}
    func installBridge() throws {
        let fm=FileManager.default
        let folder=root.appendingPathComponent("Extension")
        try fm.createDirectory(at:folder,withIntermediateDirectories:true)
        for name in ["manifest.json","inspect.js","bridge.js","page.js"] {
            let src=Bundle.main.resourceURL!.appendingPathComponent("Extension/"+name)
            let dst=folder.appendingPathComponent(name)
            if !fm.contentsEqual(atPath:src.path,andPath:dst.path){try Data(contentsOf:src).write(to:dst,options:.atomic)}
        }
        let hosts=support.appendingPathComponent("Google/Chrome/NativeMessagingHosts")
        try fm.createDirectory(at:hosts,withIntermediateDirectories:true)
        let spec:[String:Any]=["name":"local.coinclock.bridge","description":"CoinClock","path":Bundle.main.bundleURL.appendingPathComponent("Contents/MacOS/Bridge").path,"type":"stdio","allowed_origins":[origin]]
        try JSONSerialization.data(withJSONObject:spec).write(to:hosts.appendingPathComponent("local.coinclock.bridge.json"),options:.atomic)
    }
    @objc func openLogin(){launch(site)}
    func launch(_ url:URL){
        guard let chrome=NSWorkspace.shared.urlForApplication(withBundleIdentifier:"com.google.Chrome") else{failure("找不到 Google Chrome");return}
        let id=worker
        NSWorkspace.shared.open([url],withApplicationAt:chrome,configuration:NSWorkspace.OpenConfiguration()){_,err in
            if err != nil {DispatchQueue.main.async{if self.worker==id {self.failure("無法啟動 Google Chrome")}}}
        }
    }
    func failure(_ text:String){
        if worker != nil {finish(text)}
        else {let alert=NSAlert();alert.messageText=text;alert.runModal()}
    }
    @objc func probe(){run(true,test:true)}
    func run(_ manual:Bool,test:Bool=false){
        guard worker==nil,manual || state.due(stamp()) else{return}
        if NSRunningApplication.runningApplications(withBundleIdentifier:"com.google.Chrome").isEmpty {
            if manual {failure("請先開啟一般 Chrome 視窗")}
            return
        }
        automatic = !manual
        started=stamp()
        let job=Job(id:UUID().uuidString,mode:test ? "test":"run")
        do {try installBridge();try job.save()} catch {if manual {failure(error.localizedDescription)};return}
        worker=job.id
        testing=test

        refresh()

        poll(job)
    }
    func poll(_ original:Job){
        DispatchQueue.main.asyncAfter(deadline:.now()+0.5){
            guard self.worker==original.id else{return}
            guard let job=Job.load(),job.id==original.id else{self.finish("任務已中斷");return}
            if job.phase != "new" && !self.testing && self.state.last != String(self.started.prefix(10)) {
                self.state.last=String(self.started.prefix(10));self.refresh()
            }
            if job.phase=="new" && self.automatic && (!self.state.due(stamp()) || Date()>=job.expires || String(self.started.prefix(10)) != String(stamp().prefix(10))) {
                try? FileManager.default.removeItem(at:jobFile)
                self.worker=nil;self.refresh();return
            }
            if let result=messages[job.phase] {self.finish(result)}
            else if Date()>=job.expires {self.finish(job.phase=="new" ? "未連線，請檢查擴充功能或驗證":"逾時，請至 Chrome 確認")}
            else {self.poll(original)}
        }
    }
    func applicationWillTerminate(_ n:Notification){
        if let id=worker,Job.load()?.id==id {try? FileManager.default.removeItem(at:jobFile)}
    }
    func finish(_ result:String){
        if Job.load()?.id==worker {try? FileManager.default.removeItem(at:jobFile)}
        worker=nil
        let message = (testing ? "唯讀 · ":"")+result
        state.logs = Array(([[started,message]]+state.logs).prefix(30))
        refresh()
        if !testing && message != "頁面顯示已簽到" {
            let c = UNMutableNotificationContent()
            c.title = "CoinClock";c.body = message
            UNUserNotificationCenter.current().add(UNNotificationRequest(identifier:started,content:c,trigger:nil))
        }
    }
}
let app = NSApplication.shared
let controller = MainActor.assumeIsolated { Controller() }
app.delegate = controller
app.run()
