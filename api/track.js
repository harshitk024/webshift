import { load, save, clean } from './_analytics.js'

export default async function handler(req,res){
  if(req.method!=='POST') return res.status(405).json({ok:false})
  try{
    let body = req.body
    if(typeof body==='string'){ try{body=JSON.parse(body)}catch{body={}} }
    body = body||{}
    const type = ['pageview','click'].includes(body.type)?body.type:null
    const visitor = clean(body.visitor,64)
    const path = clean(body.path||'/',200)
    if(!type || !visitor || path.startsWith('/admin')) return res.status(400).json({ok:false})
    // basic bot filter
    if(/bot|crawl|spider|headless/i.test(req.headers['user-agent']||'')) return res.status(202).json({ok:true,ignored:true})
    const data = await load()
    const today = new Date().toISOString().slice(0,10)
    data.daily[today] ||= {visitors:{},pageviews:0,clicks:0,linkClicks:0}
    const day = data.daily[today]
    if(!data.visitors[visitor]) data.visitors[visitor]=new Date().toISOString()
    day.visitors[visitor]=1
    if(type==='pageview'){
      data.pageviews++; day.pageviews++
      data.pages[path]=(data.pages[path]||0)+1
    }else{
      data.clicks++; day.clicks++
      data.clicksByPage[path]=(data.clicksByPage[path]||0)+1
      const href=clean(body.href,300), text=clean(body.text,120)
      if(href){ data.linkClicks++; day.linkClicks++; const k=`${href}||${text}`; data.links[k]=(data.links[k]||0)+1 }
      const x=Number(body.x), y=Number(body.y)
      if(Number.isFinite(x)&&Number.isFinite(y)){
        data.heat[path] ||= []
        data.heat[path].push({x:Math.min(100,Math.max(0,x)),y:Math.min(100,Math.max(0,y))})
        if(data.heat[path].length>2000) data.heat[path]=data.heat[path].slice(-2000)
      }
      data.recent.unshift({at:new Date().toISOString(),type:'click',path,href,text})
    }
    if(type==='pageview') data.recent.unshift({at:new Date().toISOString(),type,path})
    data.recent=data.recent.slice(0,100)
    // prune daily older than 90 days
    const cutoff=new Date(Date.now()-90*864e5).toISOString().slice(0,10)
    for(const d of Object.keys(data.daily)) if(d<cutoff) delete data.daily[d]
    await save(data)
    return res.status(202).json({ok:true})
  }catch(e){ console.error(e); return res.status(500).json({ok:false}) }
}
