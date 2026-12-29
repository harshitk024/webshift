import { load, authed } from './_analytics.js'
export default async function handler(req,res){
  if(!authed(req)) return res.status(401).json({ok:false,error:'unauthorized'})
  const d = await load()
  const daily = Object.entries(d.daily).sort().map(([date,v])=>({date,visitors:Object.keys(v.visitors||{}).length,pageviews:v.pageviews||0,clicks:v.clicks||0,linkClicks:v.linkClicks||0}))
  res.setHeader('Cache-Control','no-store')
  return res.json({ok:true,totalVisitors:Object.keys(d.visitors).length,pageviews:d.pageviews,clicks:d.clicks,linkClicks:d.linkClicks,
    pages:Object.entries(d.pages).map(([path,count])=>({path,count})).sort((a,b)=>b.count-a.count),
    clicksByPage:Object.entries(d.clicksByPage).map(([path,count])=>({path,count})).sort((a,b)=>b.count-a.count),
    links:Object.entries(d.links).map(([k,count])=>{const [href,text]=k.split('||');return{href,text,count}}).sort((a,b)=>b.count-a.count).slice(0,20),
    daily, heat:d.heat, recent:d.recent, updatedAt:d.updatedAt})
}
