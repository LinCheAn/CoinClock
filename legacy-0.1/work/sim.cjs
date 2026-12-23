const fs=require('fs'),a=require('assert/strict'),E=require('events'),powerMonitor=new E()
let data=fs.readFileSync(process.env.HOME+'/Library/Application Support/CoinClock/prefs.json','utf8'),tick,n=0,now='2026-12-18 23:59'
const electron={app:Object.assign(new E(),{dock:{hide(){}},getPath:()=>'.',whenReady:()=>Promise.resolve(),requestSingleInstanceLock:()=>true}),powerMonitor,ipcMain:{handle(){}},BrowserWindow:class{
 constructor(o){a.equal(o.show,false);n++;this.webContents={setWindowOpenHandler(){},on(){},session:{setPermissionRequestHandler(){}},executeJavaScript:()=> '頁面顯示已簽到'}}
 loadURL(){} destroy(){} isDestroyed(){return false}
}}
const vm=require('vm'),mod={}
vm.runInNewContext(fs.readFileSync('core.js','utf8'),{module:mod,Date:class extends Date{constructor(){super(now.replace(' ','T'))}}})
vm.runInNewContext(fs.readFileSync('index.js','utf8'),{require:id=>({electron,fs:{existsSync:()=>true,readFileSync:()=>data,writeFileSync:(_,v)=>data=v,renameSync(){}},'./core':mod.exports}[id]||require(id)),process:{platform:'darwin',argv:['--quiet']},setInterval:(fn,t)=>{a.equal(t,30000);tick=fn},setTimeout,clearTimeout,URL})
setImmediate(async()=>{
a.equal(n,0)
now='2026-12-19 00:00';await tick();a.equal(n,0)
now='2026-12-19 00:01';await Promise.all([tick(),tick()]);a.equal(n,1)
now='2026-12-19 23:59';await tick();a.equal(n,1)
now='2026-12-20 08:30';await powerMonitor.listeners('resume')[0]();await tick();a.equal(n,2)
console.log('PASS',JSON.parse(data).logs.slice(0,2))
})
