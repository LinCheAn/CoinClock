const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
const code=['inspect','page'].map(x=>fs.readFileSync('Extension/'+x+'.js','utf8')).join('\n;')
async function test(mode,expected,clicks,opts={}){
 let count=0,calls=[]
 const b={dataset:{inactive:opts.done?'true':'false'},innerText:'簽到',disabled:false,checkVisibility:()=>true,click(){count++;this.dataset.inactive='true'}}
 const document={body:{innerText:opts.verify?'完成身分驗證以確保':''},querySelector:s=>s.startsWith('a')?(opts.login?b:null):b}
 const location=new URL('https://shopee.tw/shopee-coins'+(opts.normal?'':'#cc-00000000-0000-0000-0000-000000000000'))
 const chrome={runtime:{async sendMessage({action}){calls.push(action);return {ok:!opts.reject,mode}}}}
 await vm.runInNewContext(code,{location,document,chrome,window:{addEventListener(){}},setTimeout:f=>f()})
 assert.equal(count,clicks);assert.equal(calls.join(','),expected);console.log('PASS',mode,expected||'normal page',count,'clicks')
}
;(async()=>{
await test('run','claim,allow,done',1)
await test('test','claim,ready',0)
await test('run','claim,done',0,{done:true})
await test('run','claim,verify',0,{verify:true})
await test('run','claim,login',0,{login:true})
await test('run','claim',0,{reject:true})
await test('run','',0,{normal:true})
})()
