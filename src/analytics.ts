// Self-hosted privacy-light analytics: anonymous random visitor id only.
// No IP, name, email or fingerprint is collected.
function visitorId(){
  let id = localStorage.getItem('webshift-visitor')
  if(!id){ id = crypto.randomUUID(); localStorage.setItem('webshift-visitor', id) }
  return id
}
function send(payload: Record<string, unknown>){
  try{
    const body = JSON.stringify({ visitor: visitorId(), ...payload })
    if(navigator.sendBeacon) navigator.sendBeacon('/api/track', new Blob([body],{type:'application/json'}))
    else fetch('/api/track',{method:'POST',headers:{'content-type':'application/json'},body,keepalive:true}).catch(()=>{})
  }catch{/* never break the site for analytics */}
}
export function trackPageview(path: string){
  if(path.startsWith('/admin')) return
  send({type:'pageview', path})
}
let installed = false
export function installClickTracking(){
  if(installed) return; installed = true
  document.addEventListener('click', (e)=>{
    const path = location.pathname
    if(path.startsWith('/admin')) return
    const el = (e.target as Element)?.closest?.('a,button,[role="button"]') as HTMLElement|null
    const a = (e.target as Element)?.closest?.('a') as HTMLAnchorElement|null
    send({type:'click', path,
      href: a?.href || '', text: (el?.innerText || (e.target as HTMLElement)?.innerText || '').trim().slice(0,120),
      x: document.documentElement.scrollWidth ? ((e.pageX)/document.documentElement.scrollWidth)*100 : 0,
      y: document.documentElement.scrollHeight ? ((e.pageY)/document.documentElement.scrollHeight)*100 : 0})
  }, {capture:true, passive:true})
}
