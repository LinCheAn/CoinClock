chrome.runtime.onMessage.addListener((m,s,send)=>{
 if(s.frameId!==0 || !s.url?.startsWith('https://shopee.tw/shopee-coins') || !s.tab)return false
 chrome.runtime.sendNativeMessage('local.coinclock.bridge',m).then(r=>{
   send(r)
   if(r.ok && m.action==='done' && r.mode==='run')chrome.tabs.remove(s.tab.id).catch(()=>{})
 }).catch(()=>send({ok:false}))
 return true
})

const native = message => chrome.runtime.sendNativeMessage('local.coinclock.bridge',message)
async function dispatch() {
 const windows=await chrome.windows.getAll({windowTypes:['normal']})
 const usable=windows.filter(w=>!w.incognito)
 const w=usable.find(w=>w.focused) || usable[0]
 if(!w)return
 const job=await native({action:'take'})
 if(!job.ok)return
 const current=async()=> (await chrome.tabs.query({windowId:w.id,active:true}))[0]?.id
 const before=await current()
 if(before==null)return
 const tab=await chrome.tabs.create({windowId:w.id,active:false,url:'https://shopee.tw/shopee-coins#cc-'+job.id})
 const after=await current()
 if(job.mode==='test')await native({action:'observe',id:job.id,background:String(!tab.active),unchanged:String(before===after)})
}
const wake=()=>dispatch().catch(()=>{})
chrome.alarms.onAlarm.addListener(a=>{if(a.name==='coinclock')wake()})
async function start(){
 if(!await chrome.alarms.get('coinclock'))await chrome.alarms.create('coinclock',{periodInMinutes:0.5})
 wake()
}
chrome.runtime.onStartup.addListener(start)
chrome.runtime.onInstalled.addListener(start)
chrome.windows.onCreated.addListener(wake)
start()
