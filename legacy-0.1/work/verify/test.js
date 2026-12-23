const {due,inspect}=require('./core'),assert=require('node:assert/strict')
let s={time:'00:05',on:true}
assert(!due(s,'2026-01-01 00:04'))
assert(due(s,'2026-01-01 00:05'))
s.last='2026-01-01'
assert(!due(s,'2026-01-01 23:59'))
assert(due(s,'2026-01-02 08:30'))
global.location=new URL('https://shopee.tw/shopee-coins')
let n=0,b={dataset:{},innerText:'完成簽到',checkVisibility:()=>true,click:()=>n++}
global.document={querySelector:q=>q.startsWith('a')?null:b}
assert.equal(inspect(true),'clicked')
assert.equal(inspect(false),'')
b.dataset.inactive='true'
assert.equal(inspect(true),'頁面顯示已簽到')
assert.equal(n,1)
location.pathname='/buyer/login'
assert.equal(inspect(true),'請重新登入')
