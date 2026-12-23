function stamp(d=new Date()){
 const p=n=>String(n).padStart(2,'0')
 return [d.getFullYear(),p(d.getMonth()+1),p(d.getDate())].join('-')+' '+p(d.getHours())+':'+p(d.getMinutes())
}
function due(s,t=stamp()){
 return s.on && t.slice(11)>=s.time && s.last!==t.slice(0,10)
}
function inspect(click){
 if(location.origin!=='https://shopee.tw')return '請檢查登入或驗證狀態'
 if(location.pathname.startsWith('/buyer/login')||document.querySelector('a[href^="/buyer/signup"]')?.checkVisibility())return '請重新登入'
 if(location.pathname!=='/shopee-coins')return '請手動確認頁面'
 const b=document.querySelector("[href='/coins']:has(svg) + * button")
 if(!b)return ''
 if(b.dataset.inactive==='true')return '頁面顯示已簽到'
 if(click&&!b.disabled&&b.checkVisibility()&&/簽到/.test(b.innerText)){b.click();return 'clicked'}
 return ''
}
module.exports={stamp,due,inspect}
