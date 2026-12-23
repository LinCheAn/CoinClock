const api=chrome, local=api.storage.local, site='https://shopee.tw/shopee-coins'
const pad=n=>String(n).padStart(2,'0')
function stamp(d=new Date()){
 return [d.getFullYear(),pad(d.getMonth()+1),pad(d.getDate())].join('-')+' '+pad(d.getHours())+':'+pad(d.getMinutes())
}
function due(s,t=stamp()){return s.on && t.slice(11)>=s.time && s.last!==t.slice(0,10)}
function next(time,d=new Date()){
 const [h,m]=time.split(':').map(Number),a=new Date(d)
 a.setHours(h,m,0,0)
 if(a<=d)a.setDate(a.getDate()+1)
 return +a
}
const labels={done:'頁面顯示已簽到',ready:'已找到簽到按鈕',verify:'請完成蝦皮安全性驗證',login:'請重新登入蝦皮',redirect:'頁面跳轉，請檢查登入或驗證',error:'網頁無法顯示',unknown:'已點擊，請確認入帳',timeout:'未確認簽到狀態',origin:'網站不符',closed:'分頁已關閉'}
let queue=Promise.resolve()
function serial(fn){const r=queue.then(fn);queue=r.catch(console.error);return r}
async function state(){
 let {settings:s}=await local.get('settings')
 if(!s){
  s=await (await fetch(api.runtime.getURL('initial.json'))).json()
  await local.set({settings:s})
 }
 return s
}
async function finish(s,code){
 const j=s.job
 if(!j)return
 const text=(j.mode==='test'?'唯讀 · ':'')+labels[code]
 s.logs=[[stamp(),text],...s.logs].slice(0,30)
 delete s.job
 await local.set({settings:s})
 await api.alarms.clear('deadline')
 if(code==='done'||code==='ready'){
  await api.action.setBadgeText({text:''})
  const tab=await api.tabs.get(j.tab).catch(()=>null)
  if(tab && !tab.active)await api.tabs.remove(j.tab).catch(()=>{})
 }else if(j.mode==='run'){
  await api.action.setBadgeText({text:'!'})
  await api.notifications.create({type:'basic',iconUrl:'icon.png',title:'CoinClock',message:text})
 }
}
async function start(s,mode){
 if(s.job)return '任務進行中'
 const windows=(await api.windows.getAll({windowTypes:['normal']})).filter(w=>!w.incognito)
 const w=windows.find(w=>w.focused)||windows[0]
 if(!w)return '等待一般 Chrome 視窗'
 const id=crypto.randomUUID().toUpperCase()
 const tab=await api.tabs.create({windowId:w.id,active:false,url:site+'#cc-'+id})
 s.job={id,mode,tab:tab.id,phase:'new',expires:Date.now()+75000}
 if(mode==='run')s.last=stamp().slice(0,10)
 await local.set({settings:s})
 await api.alarms.create('deadline',{when:s.job.expires})
 return ''
}
async function schedule(s){
 await api.alarms.clear('coinclock')
 if(s.on)await api.alarms.create('daily',{when:next(s.time)})
 else await api.alarms.clear('daily')
 if(s.job){
  if(s.job.expires<=Date.now() || !await api.tabs.get(s.job.tab).catch(()=>null))await finish(s,'timeout')
  else await api.alarms.create('deadline',{when:s.job.expires})
 }
 if(due(s))await start(s,'run')
}
const boot=()=>serial(async()=>schedule(await state()))
api.runtime.onInstalled.addListener(boot)
api.runtime.onStartup.addListener(boot)
api.windows.onCreated.addListener(w=>{if(w.type==='normal'&&!w.incognito)boot()})
api.alarms.onAlarm.addListener(boot)
api.tabs.onRemoved.addListener(tab=>serial(async()=>{
 const s=await state()
 if(s.job?.tab===tab)await finish(s,'closed')
}))
api.runtime.onMessage.addListener((m,sender,reply)=>{
 serial(async()=>{
  const s=await state()
  if(sender.url===api.runtime.getURL('panel.html')){
   if(m.action==='save' && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(m.time)){
    s.time=m.time;s.on=m.on===true;await local.set({settings:s});await schedule(s)
   }else if(['test','run'].includes(m.action))return {error:await start(s,m.action)}
   return {settings:s,next:(await api.alarms.get('daily'))?.scheduledTime}
  }
  const j=s.job
  if(!j || j.id!==m.id || j.tab!==sender.tab?.id || sender.frameId!==0 || !sender.url?.startsWith(site) || j.expires<=Date.now())return {ok:false}
  if(m.action==='claim' && j.phase==='new')j.phase='claimed'
  else if(m.action==='allow' && j.phase==='claimed' && j.mode==='run')j.phase='allowed'
  else if(Object.hasOwn(labels,m.action) && j.phase!=='new'){await finish(s,m.action);return {ok:true}}
  else return {ok:false}
  await local.set({settings:s})
  return {ok:true,mode:j.mode}
 }).then(reply,()=>reply({error:'操作失敗，請確認擴充功能狀態'}))
 return true
})
