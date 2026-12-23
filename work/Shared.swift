import Foundation
let origin = "chrome-extension://ahkkklgmjnlndpaibohcjcapanmehknb/"
let support = FileManager.default.homeDirectoryForCurrentUser.appendingPathComponent("Library/Application Support")
let root = support.appendingPathComponent("CoinClockChrome")
let jobFile = root.appendingPathComponent("job.json")
let messages = ["done":"頁面顯示已簽到","ready":"已找到可簽到按鈕","verify":"請至 Chrome 完成安全性驗證","login":"請在 Chrome 登入蝦皮","redirect":"頁面跳轉，請確認登入或驗證","error":"蝦皮頁面無法顯示","unknown":"已點擊，請確認入帳","timeout":"找不到簽到按鈕","origin":"非蝦皮頁面"]
struct Job:Codable {
    let id:String
    let mode:String
    var phase = "new"
    var expires = Date().addingTimeInterval(105)
    func save() throws {try JSONEncoder().encode(self).write(to:jobFile,options:.atomic)}
    static func load()->Job? {try? JSONDecoder().decode(Job.self,from:Data(contentsOf:jobFile))}
    mutating func apply(_ action:String)->Bool {
        guard expires>Date() else{return false}
        if action=="take" && phase=="new" {phase="taken";expires=Date().addingTimeInterval(60);return true}
        if action=="claim" && phase=="taken" {phase="claim";return true}
        if action=="allow" && phase=="claim" && mode=="run" {phase="allow";return true}
        if messages[action] != nil && ["claim","allow"].contains(phase) && (action != "ready" || mode=="test") {phase=action;return true}
        return false
    }
}
