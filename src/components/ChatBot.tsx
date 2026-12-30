import { useEffect, useRef, useState } from 'react'
import { whatsappHref } from '../config/site'

type Msg = { role: 'user' | 'assistant'; content: string }
const CONTACT_RE = /\b(contact|call|phone|whatsapp|talk to|reach|enquire|enquiry|inquiry|book|hire|get in touch|message you|connect with)\b/i

export function ChatBot() {
  const [open, setOpen] = useState(false)
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [msgs, setMsgs] = useState<Msg[]>([{ role: 'assistant', content: 'Hi! I am the Webshift assistant. Ask me about our services, or say "I would like to contact" and I will take you to WhatsApp.' }])
  const endRef = useRef<HTMLDivElement>(null)
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [msgs, open])

  async function send(text = input) {
    const content = text.trim(); if (!content || busy) return
    setInput(''); const next = [...msgs, { role: 'user' as const, content }]; setMsgs(next); setBusy(true)
    try {
      const r = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: next }) })
      const data = await r.json()
      setMsgs([...next, { role: 'assistant', content: data.reply || 'Please use WhatsApp below.' }])
      if (data.action === 'whatsapp' || CONTACT_RE.test(content)) setTimeout(() => window.open(whatsappHref('Hello Webshift, I would like to contact you about a project.'), '_blank'), 900)
    } catch { setMsgs([...next, { role: 'assistant', content: 'Network issue — please tap WhatsApp below.' }]) }
    setBusy(false)
  }

  return (
    <div className="fixed left-4 top-20 z-50 flex flex-col items-start gap-2">
      <button onClick={() => setOpen(!open)} aria-label="Chat with Webshift assistant"
        className="flex items-center gap-2 rounded-full bg-lime px-4 py-2.5 font-semibold text-graphite shadow-lg transition hover:scale-105">
        <span aria-hidden>💬</span> {open ? 'Close chat' : 'Chat with us'}
      </button>
      {open && (
        <div className="flex h-[26rem] w-[min(22rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#14181d] shadow-2xl">
          <div className="bg-lime px-4 py-3 font-semibold text-graphite">Webshift Assistant</div>
          <div className="flex-1 space-y-2 overflow-y-auto p-3 text-sm">
            {msgs.map((m, i) => (
              <div key={i} className={m.role === 'user' ? 'ml-auto w-fit max-w-[85%] rounded-2xl bg-lime px-3 py-2 text-graphite' : 'w-fit max-w-[85%] rounded-2xl bg-white/10 px-3 py-2 text-foam'}>{m.content}</div>
            ))}
            {busy && <div className="w-fit rounded-2xl bg-white/10 px-3 py-2 text-foam">Typing…</div>}
            <div ref={endRef} />
          </div>
          <div className="flex gap-2 p-2">
            <button onClick={() => send('I would like to contact you')} className="rounded-full bg-[#25D366] px-3 py-1.5 text-xs font-semibold text-black">WhatsApp</button>
            <button onClick={() => send('What services do you offer?')} className="rounded-full bg-white/10 px-3 py-1.5 text-xs text-foam">Services</button>
          </div>
          <form onSubmit={e => { e.preventDefault(); send() }} className="flex gap-2 border-t border-white/10 p-2">
            <input value={input} onChange={e => setInput(e.target.value)} placeholder="Ask anything…" className="flex-1 rounded-full bg-white/10 px-3 py-2 text-sm text-foam outline-none" />
            <button className="rounded-full bg-lime px-4 py-2 text-sm font-semibold text-graphite">Send</button>
          </form>
        </div>
      )}
    </div>
  )
}
