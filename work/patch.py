s=open('v11.txt').read().replace('import WebKit','import AppKit')
def swap(a,b,t):
 global s
 s=s[:s.index(a)]+t+s[s.index(b,s.index(a)):]
swap('let inspect =','func check','')
swap('    let js =','    exit(0)','''    var j=Job(id:"test",mode:"test")
    check(j.apply("claim") && !j.apply("allow") && j.apply("ready"),"read only")
    j=Job(id:"run",mode:"run")
    check(!j.apply("allow") && j.apply("claim") && j.apply("allow") && !j.apply("allow") && j.apply("done") && !j.apply("claim"),"one click")
    j.expires = .distantPast
    check(!j.apply("claim"),"expired")
''')
s=s.replace(',WKNavigationDelegate,WKUIDelegate,NSWindowDelegate','')
swap('    var login:', '    let site','    var worker:String?, started="", testing=false\n')
swap('    let fixture','    func applicationDid','')
s=s.replace('        if fixture || live {run(true);return}','        do {try installBridge()} catch {NSAlert(error:error).runModal()}').replace('        if fixture || live {return}','        probeButton.isEnabled = worker == nil')
s=s.replace('    let signin','    let probeButton = NSButton()\n    let signin').replace('place(NSTextField(labelWithString:"最近紀錄"),24,187,190,22)','place(NSTextField(labelWithString:"最近紀錄"),24,187,155,22)\n        button(probeButton,"Chrome 唯讀測試",#selector(probe),229,184)')
s=s.replace(' && login == nil','').replace('login == nil ? "開啟蝦皮登入" : "返回蝦皮登入視窗"','"用 Chrome 登入蝦皮"').replace('login == nil ? "開啟蝦皮登入" : "登入後請關閉蝦皮視窗"','"用 Chrome 登入蝦皮"').replace('if login == nil {_ = add("立即簽到",#selector(manual))}','_ = add("立即簽到",#selector(manual))').replace('worker != nil ? "簽到中…"','worker != nil ? (testing ? "唯讀測試中…" : "簽到中…")')
swap('    func window(_ web','        state.logs = Array',open('runner.txt').read())
s=s.replace('if message != "頁面顯示已簽到"','if !testing && message != "頁面顯示已簽到"')
open('main.swift','w').write(s)
