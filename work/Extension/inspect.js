function inspect(click) {
 if(location.origin!=='https://shopee.tw')return 'origin'
 if(location.pathname.startsWith('/verify/') || document.body?.innerText?.includes('完成身分驗證以確保'))return 'verify'
 if(location.pathname.startsWith('/buyer/login')||document.querySelector('a[href^="/buyer/signup"]')?.checkVisibility())return 'login'
 if(location.pathname!=='/shopee-coins')return 'redirect'
 if(document.body?.innerText?.includes('頁面無法顯示'))return 'error'
 const b=document.querySelector("[href='/coins']:has(svg) + * button")
 if(!b)return ''
 if(b.dataset.inactive==='true' || /今日已簽到|今天已簽到/.test(b.innerText))return 'done'
 if(!b.disabled && b.checkVisibility() && /簽到/.test(b.innerText) && !/已簽到|明天|明日/.test(b.innerText)){
   if(!click)return 'ready'
   b.click()
   return 'clicked'
 }
 return ''
}
