const el=id=>document.getElementById(id)
async function update(cmd){
 const s=await window.control(cmd,el('time').value)
 if(!cmd)el('time').value=s.time
 el('status').textContent=s.busy?'簽到中…':s.login?'請關閉登入視窗':s.on?'已啟用 · '+s.time:'未啟用'
 el('run').disabled=s.busy||s.login
 el('login').disabled=s.busy
 el('logs').innerText=s.logs.map(row=>row.join('　')).join('\n')||'尚無紀錄'
}
for(const b of document.querySelectorAll('button'))b.onclick=()=>{
 if(b.id==='save'&&!el('time').reportValidity())return
 if(b.id==='run'&&!confirm('現在嘗試簽到？這會計入今天的執行次數。'))return
 update(b.id)
}
update()
setInterval(()=>update('status'),1200)
