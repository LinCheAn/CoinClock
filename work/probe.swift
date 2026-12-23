import WebKit
let app = NSApplication.shared
let v = WKWebView()
v.evaluateJavaScript("1+1"){x,e in print(x as Any,e as Any);exit(0)}
app.run()
