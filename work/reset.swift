import WebKit
class Reset: NSObject,NSApplicationDelegate {
 let store = WKWebsiteDataStore.default()
 let types = WKWebsiteDataStore.allWebsiteDataTypes()
 var log = ""
 func matches(_ value:String)->Bool {
    let d = value.lowercased()
    return d == "facebook.com" || d.hasSuffix(".facebook.com")
 }
 func report(_ text:String){
    log += text + "\n"
    try? log.write(to:Bundle.main.bundleURL.deletingLastPathComponent().appendingPathComponent("reset-result.txt"),atomically:true,encoding:.utf8)
 }
 func applicationDidFinishLaunching(_ n:Notification){
    report("started")
    inspect(true)
 }
 func inspect(_ clear:Bool){
    store.fetchDataRecords(ofTypes:types){records in
        let fb = records.filter{self.matches($0.displayName)}
        self.store.httpCookieStore.getAllCookies{cookies in
            let target = cookies.filter{self.matches($0.domain)}
            self.report("clear=\(clear) facebook records=\(fb.count) cookies=\(target.count) other records=\(records.count-fb.count)")
            if !clear {NSApp.terminate(nil);return}
            let g = DispatchGroup()
            for c in target {g.enter();self.store.httpCookieStore.delete(c){g.leave()}}
            g.notify(queue:.main){
                self.store.removeData(ofTypes:self.types,for:fb){self.inspect(false)}
            }
        }
    }
 }
}
let app = NSApplication.shared
let delegate = Reset()
app.delegate = delegate
app.run()
