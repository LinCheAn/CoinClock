const fs=require('fs'),vm=require('vm'),assert=require('assert/strict')
const source=fs.readFileSync('Extension/bridge.js','utf8').replace(/start\(\)\s*$/,'')
async function check(windows,allowed,n){
 const listener={addListener(){}}
 let count=0,observation,takes=0
 const chrome={runtime:{onMessage:listener,onStartup:listener,onInstalled:listener,sendNativeMessage:async(_,m)=>{
 if(m.action==='take'){takes++;return {ok:allowed,id:'ID',mode:'test'}}
 observation=m
 }},windows:{getAll:async()=>windows,onCreated:listener},alarms:{onAlarm:listener},tabs:{query:async()=>[{id:8}],create:async opts=>{assert.equal(opts.active,false);assert.equal(opts.windowId,4);count++;return {active:false}}}}
 await vm.runInNewContext(source+';dispatch()',{chrome})
 assert.equal(count,n)
 if(!windows.some(w=>!w.incognito))assert.equal(takes,0)
 if(n){assert.equal(observation.unchanged,'true');assert.equal(observation.background,'true')}
 console.log('PASS',windows,allowed,count)
}
;(async()=>{await check([],true,0);await check([{incognito:true}],true,0);await check([{id:4}],false,0);await check([{id:2},{id:4,focused:true}],true,1)})()
