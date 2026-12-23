import Foundation
@main struct Host {
 static func transact() throws -> [String:Any] {
    let input = FileHandle.standardInput
    guard CommandLine.arguments.dropFirst().first==origin,let header=try input.read(upToCount:4),header.count==4 else{return ["ok":false]}
    let length=Int(header.withUnsafeBytes{$0.loadUnaligned(as:UInt32.self)})
    guard length>0,length<512,let data=try input.read(upToCount:length),data.count==length else{return ["ok":false]}
    let m=try JSONDecoder().decode([String:String].self,from:data)
    let fd=open(root.appendingPathComponent("lock").path,O_CREAT|O_RDWR,0o600)
    guard fd>=0,flock(fd,LOCK_EX)==0 else{return ["ok":false]}
    defer{close(fd)}
    guard var job=Job.load(),let action=m["action"] else{return ["ok":false]}
    if action=="take" {
        guard job.apply(action) else{return ["ok":false]}
        try job.save()
        return ["ok":true,"id":job.id,"mode":job.mode]
    }
    guard job.id==m["id"] else{return ["ok":false]}
    if action=="observe",job.mode=="test" {
        let record=["background":m["background"]=="true","unchanged":m["unchanged"]=="true"]
        try JSONEncoder().encode(record).write(to:root.appendingPathComponent("background-test.json"),options:.atomic)
        return ["ok":true]
    }
    guard job.apply(action) else{return ["ok":false]}
    try job.save()
    return ["ok":true,"mode":job.mode]
 }
 static func main()throws{
    let data=try JSONSerialization.data(withJSONObject:(try? transact()) ?? ["ok":false])
    var count=UInt32(data.count)
    FileHandle.standardOutput.write(Data(bytes:&count,count:4)+data)
 }
}
