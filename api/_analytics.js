import { put, get } from '@vercel/blob'
import { createHash, timingSafeEqual } from 'node:crypto'

const PATH = 'analytics/aggregate.json'
const FALLBACK_HASH = 'c57283493c2da20d426c8ce3dbb0a390b56922b9a4f51ebed81cdc173f53cf03'
export const empty = () => ({ visitors:{}, pageviews:0, clicks:0, linkClicks:0, pages:{}, links:{}, clicksByPage:{}, daily:{}, heat:{}, recent:[], updatedAt:null })
export async function load(){
  try{
    const r = await get(PATH,{access:'private',useCache:false})
    if(!r || r.statusCode!==200 || !r.stream) return empty()
    const text = await new Response(r.stream).text()
    return {...empty(), ...JSON.parse(text)}
  }catch{ return empty() }
}
export async function save(data){
  data.updatedAt = new Date().toISOString()
  await put(PATH, JSON.stringify(data), {access:'private', addRandomSuffix:false, allowOverwrite:true, contentType:'application/json', cacheControlMaxAge:60})
}
export function authed(req){
  const pw = req.headers['x-admin-password'] || ''
  const hash = createHash('sha256').update(String(pw)).digest('hex')
  const expected = (process.env.ADMIN_PASSWORD_HASH || FALLBACK_HASH).toLowerCase()
  try{ return timingSafeEqual(Buffer.from(hash), Buffer.from(expected)) }catch{ return false }
}
export const clean = (v,n=200)=>String(v||'').replace(/[\u0000-\u001f]/g,' ').slice(0,n)
