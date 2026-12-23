const vm=require('node:vm'),fs=require('fs'),assert=require('assert/strict')
const event={addListener(){}},alarms={},tabs=[]
const chrome={runtime:{onStartup:event,onInstalled:event,onMessage:event},storage:{local:{set:async()=>{}}},alarms:{onAlarm:event,clear:async k=>delete alarms[k],create:async(k,v)=>alarms[k]=v},windows:{onCreated:event,getAll:async()=>[]},tabs:{onRemoved:event,create:async o=>{tabs.push(o);return {id:1}},get:async()=>({active:false})}}
const ctx={chrome,crypto:require('crypto'),console}
vm.runInNewContext(fs.readFileSync('Extension/bridge.js','utf8'),ctx)
;(async()=>{
const s={on:true,time:'00:01',logs:[]}
assert(!ctx.due(s,'2026-12-22 00:00'))
assert(ctx.due(s,'2026-12-22 00:01'))
s.last='2026-12-22'
assert(!ctx.due(s,'2026-12-22 23:59'))
assert(ctx.due(s,'2026-12-23 08:00'))
assert.equal(ctx.next(s.time,new Date(2026,11,31,23)),+new Date(2027,0,1,0,1))
s.last=null;s.time='00:00'
await ctx.schedule(s);assert(!s.job && !s.last && alarms.daily)
chrome.windows.getAll=async()=>[{id:2,incognito:true}]
await ctx.schedule(s);assert(!s.job)
chrome.windows.getAll=async()=>[{id:2,focused:true}]
await ctx.schedule(s);await ctx.schedule(s)
assert.equal(tabs.length,1);assert.equal(tabs[0].active,false)
s.on=false;await ctx.schedule(s);assert(!alarms.daily)
console.log('PASS schedule, rollover, missed alarm, window availability, duplicate prevention, background tab and disable')
})()
