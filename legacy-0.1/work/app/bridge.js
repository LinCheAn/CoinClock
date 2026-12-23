const {contextBridge,ipcRenderer}=require('electron')
contextBridge.exposeInMainWorld('control',(cmd,time)=>ipcRenderer.invoke('control',cmd,time))
