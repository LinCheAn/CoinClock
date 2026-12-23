const {app,BrowserWindow,ipcMain,Notification,powerMonitor,Menu,Tray,nativeImage}=require('electron')
const fs=require('fs'),path=require('path'),{stamp,due,inspect}=require('./core')
const mac=process.platform==='darwin',url='https://shopee.tw/shopee-coins'
const file=path.join(app.getPath('userData'),'prefs.json')
let s={on:false,time:'00:05',logs:[]},ui,login,busy=false,tray
if(fs.existsSync(file))s=JSON.parse(fs.readFileSync(file,'utf8'))
function save(){
 fs.writeFileSync(file+'.tmp',JSON.stringify(s))
 fs.renameSync(file+'.tmp',file)
}
function show(){
 if(mac)app.dock.show()
 if(ui)return ui.show()
 ui=new BrowserWindow({width:480,height:604,resizable:false,autoHideMenuBar:true,webPreferences:{preload:path.join(__dirname,'bridge.js')}})
 ui.on('closed',()=>{ui=null})
 ui.loadFile('index.html')
}
function site(visible){
 const w=new BrowserWindow({show:visible,width:1100,height:800,autoHideMenuBar:true,webPreferences:{partition:'persist:shop',backgroundThrottling:false,sandbox:true}})
 const allowed=u=>{
  try{return ['https://shopee.tw',...(visible?['https://www.facebook.com','https://facebook.com','https://m.facebook.com','https://staticxx.facebook.com']:[])].includes(new URL(u).origin)}catch{return false}
 }
 function guard(win,main){
  const wc=win.webContents
  for(const event of ['will-navigate','will-redirect'])wc.on(event,(e,u)=>{if(!allowed(u))e.preventDefault()})
  wc.setWindowOpenHandler(({url})=>visible&&main&&allowed(url)?{action:'allow',overrideBrowserWindowOptions:{webPreferences:{partition:'persist:shop',sandbox:true,contextIsolation:true,nodeIntegration:false}}}:{action:'deny'})
  wc.on('did-create-window',child=>{guard(child,false);win.once('closed',()=>{if(!child.isDestroyed())child.destroy()})})
 }
 guard(w,true)
 w.webContents.session.setPermissionRequestHandler((_,__,cb)=>cb(false))

 return w
}
async function check(w){
 await w.loadURL(url)
 let clicked=false
 for(let i=0;i<40;i++){
  await new Promise(r=>setTimeout(r,750))
  if(w.isDestroyed())break
  const result=await w.webContents.executeJavaScript('('+inspect.toString()+')('+!clicked+')')
  if(result==='clicked')clicked=true
  else if(result)return result
 }
 return '未確認成功，請手動查看蝦幣頁'
}
async function run(manual=false){
 if(login||busy||(!manual&&!due(s)))return
 busy=true
 const now=stamp()
 s.last=now.slice(0,10)
 save()
 let w,t,result
 try{
  w=site(false)
  result=await Promise.race([check(w),new Promise(r=>{t=setTimeout(()=>r('逾時，請手動確認'),60000)})])
 }catch{result='連線或頁面異常，請手動確認'}
 finally{clearTimeout(t);w?.destroy();busy=false}
 s.logs=[[now,result],...s.logs].slice(0,30)
 save()
 if(result!=='頁面顯示已簽到')new Notification({title:'CoinClock',body:result}).show()
}
if(!app.requestSingleInstanceLock())app.quit()
else{
 app.on('second-instance',show)
 app.on('activate',show)
 app.on('window-all-closed',()=>{if(mac)app.dock.hide()})
 app.whenReady().then(async()=>{
  if(!mac){
   app.setAppUserModelId('local.coinclock.desktop')
   tray=new Tray(await app.getFileIcon(process.execPath))
   tray.setToolTip('CoinClock')
   tray.setContextMenu(Menu.buildFromTemplate([{label:'設定',click:show},{label:'結束',click:()=>app.quit()}]))
   tray.on('click',show)
  }
  ipcMain.handle('control',async(e,cmd,time)=>{
   if(e.sender!==ui?.webContents)return
   if(cmd==='login'&&!busy){
    if(!login){login=site(true);login.on('closed',()=>{login=null});login.loadURL(url).catch(()=>{})}
    login.show()
   }
   if(cmd==='save'&&/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time)){
    s.time=time;s.on=true;save()
   }
   if(cmd==='off'){s.on=false;save()}
   if(cmd==='save'||cmd==='off')app.setLoginItemSettings({openAtLogin:s.on,...mac?{}:{args:['--quiet']}})
   if(cmd==='run')await run(true)
   if(cmd==='quit')app.quit()
   return {...s,busy,login:!!login}
  })
  if(process.argv.includes('--quiet')||mac&&app.getLoginItemSettings().wasOpenedAtLogin){if(mac)app.dock.hide()}
  else show()
  setInterval(()=>run(),30000)
  powerMonitor.on('resume',()=>run())
  run()
 })
}
