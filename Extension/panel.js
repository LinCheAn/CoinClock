const el=id=>document.getElementById(id)
async function refresh(first=false){
 const {settings:s,next}=await chrome.runtime.sendMessage({action:'status'})
 if(first){el('time').value=s.time;el('on').checked=s.on}
 el('status').textContent=s.job?'檢查中…':s.on?'已啟用':'已停用'
 el('next').textContent=next?'下次排程 '+new Date(next).toLocaleString('zh-TW',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false}):'尚未安排自動簽到'
 for(const k of ['run','test'])el(k).disabled=!!s.job
 el('logs').replaceChildren(...s.logs.map(([d,m])=>{
 const row=document.createElement('p'),t=document.createElement('time')
 t.textContent=d.slice(5);row.append(t,m);return row}))
}
for(const action of ['run','test','save'])el(action).onclick=async()=>{
 if(action==='run'&&!confirm('立即嘗試簽到並計入今日次數？'))return
 if(action==='save'&&!el('time').reportValidity())return
 const r=await chrome.runtime.sendMessage({action,on:el('on').checked,time:el('time').value})
 el('result').textContent=r.error||(action==='save'?'已儲存':'')
 await refresh()
}
chrome.storage.onChanged.addListener(()=>refresh())
refresh(true)
