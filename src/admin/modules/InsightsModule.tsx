import { useEffect, useRef, useState } from 'react'
import { adminPassword } from '../auth'
import { projects } from '../../data/projects'
import { services, principles } from '../../data/services'
import { site } from '../../config/site'
import { CountUp, GradientText, SpotlightCard } from '../bits'

const pages = [
  { path: '/', name: 'Home', purpose: 'Hero, services, selected work, process, FAQ, contact' },
  { path: '/work', name: 'Work', purpose: 'All projects listing' },
  ...projects.map((p) => ({ path: `/work/${p.slug}`, name: p.name, purpose: `${p.industry} — ${p.type}` })),
  { path: '/services', name: 'Services', purpose: 'All services listing' },
  { path: '/about', name: 'About', purpose: 'Studio / founder story' },
  { path: '/contact', name: 'Contact', purpose: 'Enquiry form (Web3Forms → email), WhatsApp, email' },
]

function Card({ label, value, sub }: { label: string; value: string | number; sub?: string }) {
  return (
    <SpotlightCard className="neu p-6" >
      <div data-reveal-card>
      <p className="text-xs uppercase tracking-widest neu-muted">{label}</p>
      <p className="mt-2 font-display text-4xl font-bold">{typeof value === 'number' ? <CountUp to={value} /> : value}</p>
      {sub && <p className="mt-1 text-sm neu-muted">{sub}</p>}
      </div>
    </SpotlightCard>
  )
}
function Bar({ label, value, max }: { label: string; value: number; max: number }) {
  return (
    <div>
      <div className="flex justify-between text-sm"><span>{label}</span><span className="neu-muted">{value}</span></div>
      <div className="neu-track mt-1.5 h-3.5 p-[3px]">
        <div className="h-full rounded-full bg-brand-gradient shadow" style={{ width: `${Math.max(6, (value / max) * 100)}%` }} />
      </div>
    </div>
  )
}
const byType = Object.entries(projects.reduce<Record<string, number>>((a, p) => ((a[p.type] = (a[p.type] || 0) + 1), a), {}))
const byIndustry = Object.entries(projects.reduce<Record<string, number>>((a, p) => ((a[p.industry] = (a[p.industry] || 0) + 1), a), {}))


type Stats={totalVisitors:number,pageviews:number,clicks:number,linkClicks:number,pages:{path:string,count:number}[],links:{href:string,text:string,count:number}[],daily:{date:string,visitors:number,pageviews:number,clicks:number,linkClicks:number}[],heat:Record<string,{x:number,y:number}[]>,recent:{at:string,type:string,path:string,href?:string,text?:string}[],updatedAt:string|null}
function TimeChart({daily}:{daily:Stats['daily']}){
  const data=daily.slice(-14); if(!data.length) return <p className="neu-muted text-sm">No visits recorded yet — open the website and refresh.</p>
  const max=Math.max(1,...data.map(d=>Math.max(d.visitors,d.clicks,d.pageviews)))
  const W=640,H=220,P=28
  const pts=(k:'visitors'|'clicks'|'pageviews')=>data.map((d,i)=>`${P+i*(W-2*P)/Math.max(1,data.length-1)},${H-P-(d[k]/max)*(H-2*P)}`).join(' ')
  return <div>
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full">
      {[0,.5,1].map(f=><line key={f} x1={P} x2={W-P} y1={H-P-f*(H-2*P)} y2={H-P-f*(H-2*P)} stroke="#cbd5e1" strokeDasharray="4 4"/>)}
      <polyline points={pts('pageviews')} fill="none" stroke="#38bdf8" strokeWidth="3" strokeLinejoin="round"/>
      <polyline points={pts('visitors')} fill="none" stroke="#9171f8" strokeWidth="3" strokeLinejoin="round"/>
      <polyline points={pts('clicks')} fill="none" stroke="#f59e0b" strokeWidth="3" strokeLinejoin="round"/>
      {data.map((d,i)=><text key={d.date} x={P+i*(W-2*P)/Math.max(1,data.length-1)} y={H-6} fontSize="10" textAnchor="middle" fill="#5f6b76">{d.date.slice(5)}</text>)}
    </svg>
    <div className="flex gap-4 text-xs neu-muted"><span>● <span style={{color:'#9171f8'}}>Visitors</span></span><span style={{color:'#0284c7'}}>● Page views</span><span style={{color:'#d97706'}}>● Clicks</span><span className="ml-auto">Last {data.length} day(s)</span></div>
  </div>
}
function Heatmap({heat}:{heat:Stats['heat']}){
  const paths=Object.keys(heat).filter(p=>heat[p]?.length)
  const [path,setPath]=useState(paths[0]||'/')
  const wrapRef=useRef<HTMLDivElement>(null), canvasRef=useRef<HTMLCanvasElement>(null), frameRef=useRef<HTMLIFrameElement>(null)
  const [size,setSize]=useState({w:900,h:1400,scale:.7})
  useEffect(()=>{ if(paths.length && !paths.includes(path)) setPath(paths[0]) },[paths.join(',')])
  const draw=()=>{
    const c=canvasRef.current; if(!c) return; const ctx=c.getContext('2d'); if(!ctx) return
    ctx.clearRect(0,0,c.width,c.height)
    for(const pt of heat[path]||[]){
      const x=pt.x/100*c.width, y=pt.y/100*c.height, r=Math.max(28,c.width*.045)
      const g=ctx.createRadialGradient(x,y,0,x,y,r)
      g.addColorStop(0,'rgba(239,68,68,.75)'); g.addColorStop(.45,'rgba(245,158,11,.5)'); g.addColorStop(1,'rgba(56,189,248,0)')
      ctx.fillStyle=g; ctx.beginPath(); ctx.arc(x,y,r,0,Math.PI*2); ctx.fill()
    }
  }
  const measure=()=>{
    const wrap=wrapRef.current, frame=frameRef.current; if(!wrap||!frame) return
    let pageH=1600; try{ pageH=frame.contentDocument?.documentElement.scrollHeight||1600 }catch{}
    const scale=wrap.clientWidth/1280
    setSize({w:wrap.clientWidth,h:Math.min(pageH*scale,2600),scale})
    setTimeout(draw,60)
  }
  useEffect(()=>{ measure(); window.addEventListener('resize',measure); return ()=>window.removeEventListener('resize',measure) },[path,heat])
  useEffect(draw,[size,path,heat])
  if(!paths.length) return <p className="neu-muted text-sm">No clicks recorded yet. Click anywhere on the website, then refresh — hot spots will appear here.</p>
  return <div>
    <div className="mb-4 flex flex-wrap gap-2">{paths.map(p=><button key={p} onClick={()=>setPath(p)} className={`px-3 py-2 text-sm ${p===path?'neu-btn neu-btn-active font-semibold':'neu-btn'}`}>{p} · {heat[p].length}</button>)}</div>
    <div ref={wrapRef} className="neu-inset relative overflow-hidden" style={{height:size.h}}>
      <iframe ref={frameRef} title="heatmap page" src={path} onLoad={measure} scrolling="no"
        style={{width:1280,height:size.h/Math.max(size.scale,.01),border:0,transform:`scale(${size.scale})`,transformOrigin:'top left',pointerEvents:'none'}} />
      <canvas ref={canvasRef} width={size.w} height={size.h} className="absolute inset-0" style={{mixBlendMode:'multiply'}} />
    </div>
    <p className="mt-2 text-xs neu-muted">Red = most clicked areas on {path}. Based on {(heat[path]||[]).length} recorded click(s), positions as % of full page.</p>
  </div>
}
function Analytics(){
  const [stats,setStats]=useState<Stats|null>(null), [err,setErr]=useState('')
  const load=()=>{ setErr(''); fetch('/api/stats',{headers:{'x-admin-password':adminPassword()}}).then(async r=>{ if(!r.ok) throw new Error(r.status===401?'Session expired — sign out and sign in again.':'Stats API error '+r.status); setStats(await r.json()) }).catch(e=>setErr(String(e.message||e))) }
  useEffect(load,[])
  if(err) return <section className="neu p-6"><h2 className="font-display text-lg font-semibold">Live traffic</h2><p className="mt-2 text-sm text-red-600">{err}</p><button className="neu-btn mt-4 px-4 py-2 text-sm" onClick={load}>Retry</button></section>
  if(!stats) return <section className="neu p-6 neu-muted">Loading live traffic…</section>
  const maxPage=Math.max(1,...stats.pages.map(p=>p.count)), maxLink=Math.max(1,...stats.links.map(l=>l.count))
  return <>
    <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Card label="Total visitors" value={stats.totalVisitors} sub="Unique anonymous visitors" />
      <Card label="Page views" value={stats.pageviews} sub="All pages, all time" />
      <Card label="Total site clicks" value={stats.clicks} sub="Every click on the website" />
      <Card label="Link clicks" value={stats.linkClicks} sub="Clicks on links only" />
    </section>
    <section data-reveal className="neu p-6">
      <div className="flex items-center justify-between"><h2 className="font-display text-lg font-semibold">Visitors & clicks over time</h2><button className="neu-btn px-3 py-1.5 text-sm" onClick={load}>Refresh</button></div>
      <div className="mt-4"><TimeChart daily={stats.daily}/></div>
    </section>
    <section data-reveal className="grid gap-4 lg:grid-cols-2">
      <div className="neu p-6"><h2 className="font-display text-lg font-semibold">Top pages</h2><div className="mt-4 space-y-4">
        {stats.pages.length?stats.pages.slice(0,8).map(p=><Bar key={p.path} label={p.path} value={p.count} max={maxPage}/>):<p className="neu-muted text-sm">No page views yet.</p>}</div></div>
      <div className="neu p-6"><h2 className="font-display text-lg font-semibold">Top clicked links</h2><div className="mt-4 space-y-4">
        {stats.links.length?stats.links.slice(0,8).map((l,i)=><Bar key={i} label={(l.text||l.href).slice(0,42)} value={l.count} max={maxLink}/>):<p className="neu-muted text-sm">No link clicks yet.</p>}</div></div>
    </section>
    <section data-reveal className="neu p-6"><h2 className="font-display text-lg font-semibold">Click heatmap</h2><div className="mt-4"><Heatmap heat={stats.heat}/></div></section>
    <section data-reveal className="neu p-6"><h2 className="font-display text-lg font-semibold">Recent activity</h2>
      <ul className="mt-3 space-y-1.5 text-sm neu-muted">{stats.recent.slice(0,10).map((r,i)=><li key={i}>{new Date(r.at).toLocaleString()} — {r.type} on {r.path}{r.text?` · “${r.text.slice(0,50)}”`:''}</li>)}</ul>
      <p className="mt-3 text-xs neu-muted">Privacy: anonymous random visitor ID only — no IP, name, email or fingerprint stored. Admin pages are never tracked.{stats.updatedAt?` Last event ${new Date(stats.updatedAt).toLocaleString()}.`:''}</p>
    </section>
  </>
}

export default function InsightsModule() {
  return (
    <div className="w-full min-w-0 max-w-full space-y-8 overflow-x-hidden [&_*]:min-w-0">
      <div>
        <h1 className="font-display text-3xl font-bold"><GradientText>Insights</GradientText></h1>
        <p className="mt-1 neu-muted">Live visitors, clicks, link clicks and heatmap — plus complete website overview.</p>
      </div>

      <Analytics />
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card label="Pages" value={pages.length} sub="6 core routes + project pages" />
        <Card label="Projects" value={projects.length} sub={projects.map((p) => p.name).join(', ')} />
        <Card label="Services" value={services.length} sub={`${principles.length} working principles listed`} />
        <Card label="Enquiry channels" value={3} sub="Contact form, WhatsApp, email" />
      </section>

      <section data-reveal className="grid gap-4 lg:grid-cols-2">
        <div className="neu p-6">
          <h2 className="font-display text-lg font-semibold">Projects by type</h2>
          <div className="mt-4 space-y-4">{byType.map(([k, v]) => <Bar key={k} label={k} value={v} max={projects.length} />)}</div>
          <h2 className="mt-6 font-display text-lg font-semibold">Projects by industry</h2>
          <div className="mt-4 space-y-4">{byIndustry.map(([k, v]) => <Bar key={k} label={k} value={v} max={projects.length} />)}</div>
        </div>
        <div className="neu p-6">
          <h2 className="font-display text-lg font-semibold">Services offered</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {services.map((s) => <li key={s.index} className="flex gap-3"><span className="text-brand-violet">{s.index}</span><span>{s.name}</span></li>)}
          </ul>
        </div>
      </section>

      <section data-reveal className="neu max-w-full overflow-x-auto p-2">
        <h2 className="p-4 pb-0 font-display text-lg font-semibold">All pages</h2>
        <table className="w-full text-left text-sm">
          <thead><tr className="neu-muted"><th className="p-4">Page</th><th className="p-4">URL</th><th className="p-4">Purpose</th></tr></thead>
          <tbody>{pages.map((p) => (
            <tr key={p.path} className="">
              <td className="p-4 font-medium">{p.name}</td>
              <td className="p-4"><a className="neu-link font-medium underline" href={p.path} target="_blank" rel="noreferrer">{p.path}</a></td>
              <td className="p-4 neu-muted">{p.purpose}</td>
            </tr>))}
          </tbody>
        </table>
      </section>

      <section data-reveal className="grid gap-4 lg:grid-cols-2">
        <div className="neu p-6">
          <h2 className="font-display text-lg font-semibold">Enquiries</h2>
          <ul className="mt-3 space-y-2 text-sm neu-muted">
            <li>Contact form → Web3Forms → email inbox (no enquiry database yet — an Enquiries module can be added next)</li>
            <li>Email: <span className="text-graphite">{site.contact.email}</span></li>
            <li>WhatsApp / phone: <span className="text-graphite">{site.contact.whatsappDisplay}</span></li>
            <li>Socials: {site.socials.map((s) => `${s.label} ${s.href ? 'linked' : '(not linked yet)'}`).join(' · ')}</li>
          </ul>
        </div>
        <div className="neu p-6 ring-2 ring-brand-sky/60">
          <h2 className="font-display text-lg font-semibold">Traffic analytics — live ✅</h2>
          <p className="mt-2 text-sm neu-muted">Self-hosted tracking is active on this site: total visitors, page views, total clicks, link clicks, top pages/links, time charts and click heatmap are shown above. Data is stored privately in Vercel Blob; only this admin (password-checked on the server) can read it.</p>
        </div>
      </section>

      <section data-reveal className="neu neu-muted p-6 text-sm">
        <h2 className="font-display text-lg font-semibold text-graphite">Tech & performance notes</h2>
        <ul className="mt-3 list-disc space-y-1.5 pl-5">
          <li>Stack: React 19 + Vite + TypeScript + Tailwind CSS, static hosting on Vercel.</li>
          <li>JS bundle is large (~2.75 MB, gzip ~814 kB) because of three.js / interactive globe — code-splitting the globe is the biggest speed win available.</li>
          <li>Content lives in code (<code>src/data/projects.ts</code>, <code>src/data/services.ts</code>, <code>src/config/site.ts</code>) — a Content module can make this editable from here later.</li>
          <li>Site: {site.url} · {site.tagline}</li>
        </ul>
      </section>
    </div>
  )
}
