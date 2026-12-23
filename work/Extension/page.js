(async()=>{
 const id=location.hash.match(/^#cc-([A-F0-9-]{36})$/)?.[1]
 if(!id || location.pathname!=='/shopee-coins')return
 const send=action=>chrome.runtime.sendMessage({id,action})
 const job=await send('claim')
 if(!job?.ok)return
 let clicked=false, finished=false
 function finish(code){
   if(finished)return
   finished=true
   return send(code)
 }
 window.addEventListener('pagehide',()=>finish('redirect'),{once:true})
 const until=Date.now()+40000
 while(!finished && Date.now()<until){
   await new Promise(r=>setTimeout(r,700))
   if(finished || Date.now()>=until)break
   const result=inspect(false)
   if(result==='ready' && job.mode==='run'){
     if(!clicked && (await send('allow'))?.ok && !finished) {
       clicked=true
       inspect(true)
     }
   }else if(result){await finish(result);return}
 }
 await finish(clicked?'unknown':'timeout')
})().catch(()=>{})
