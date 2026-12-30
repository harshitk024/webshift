import { useEffect, useRef, useState } from 'react'
import { MessageCircle, Send, X } from 'lucide-react'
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
    <div className="fixed right-4 bottom-20 z-50 flex flex-col items-end gap-2 md:right-6 md:bottom-24">
      {open && (
        <div className="flex h-[26rem] max-h-[calc(100dvh-10rem)] w-[min(22rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0d1420]/95 shadow-[0_24px_60px_-16px_rgba(0,0,0,0.8)] backdrop-blur-xl">
          <div className="relative overflow-hidden border-b border-white/10 bg-[radial-gradient(80%_140%_at_100%_0%,rgba(124,58,237,0.35),transparent_70%),radial-gradient(60%_120%_at_0%_100%,rgba(56,189,248,0.18),transparent_70%)] px-4 py-3">
            <p className="text-sm font-semibold text-foam">Webshift Assistant</p>
            <p className="text-xs text-foam/60">Ask about services — or get in touch on WhatsApp</p>
            <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-sky-300/60 via-violet-400/60 to-fuchsia-400/40" />
          </div>
          <div className="flex-1 space-y-2 overflow-y-auto p-3 text-sm">
            {msgs.map((m, i) => (
              <div key={i} className={m.role === 'user'
                ? 'ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-brand-gradient px-3 py-2 font-medium text-graphite'
                : 'w-fit max-w-[85%] rounded-2xl rounded-bl-md border border-white/10 bg-white/5 px-3 py-2 text-foam'}>{m.content}</div>
            ))}
            {busy && <div className="w-fit rounded-2xl rounded-bl-md border border-white/10 bg-white/5 px-3 py-2 text-foam/70">Typing…</div>}
            <div ref={endRef} />
          </div>
          <div className="flex gap-2 px-3 pb-1">
            <button onClick={() => send('I would like to contact you')} className="inline-flex items-center gap-1.5 rounded-full border border-[#25D366]/40 bg-[#25D366]/10 px-3 py-1.5 text-xs font-medium text-foam transition hover:bg-[#25D366]/20">
              <span className="h-1.5 w-1.5 rounded-full bg-[#25D366]" aria-hidden /> WhatsApp
            </button>
            <button onClick={() => send('What services do you offer?')} className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-foam transition hover:border-violet-400/50 hover:bg-white/10">Services</button>
          </div>
          <form onSubmit={e => { e.preventDefault(); send() }} className="flex gap-2 border-t border-white/10 p-2.5">
            <input value={input} onChange={e => setInput(e.target.value)} placeholder="Ask anything…" className="min-w-0 flex-1 rounded-full border border-white/10 bg-white/5 px-3.5 py-2 text-sm text-foam outline-none placeholder:text-foam/40 focus:border-violet-400/60" />
            <button aria-label="Send message" className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-brand-gradient px-4 py-2 text-sm font-medium text-graphite shadow-[0_8px_30px_-8px_rgba(139,92,246,0.7)] transition hover:-translate-y-0.5">
              <Send size={15} aria-hidden="true" /> Send
            </button>
          </form>
        </div>
      )}
      <button onClick={() => setOpen(!open)} aria-label={open ? 'Close Webshift assistant chat' : 'Chat with Webshift assistant'} aria-expanded={open}
        className="inline-flex items-center gap-2 rounded-full bg-brand-gradient px-4 py-3 text-sm font-medium text-graphite shadow-[0_8px_30px_-8px_rgba(139,92,246,0.7)] transition-transform hover:-translate-y-0.5">
        {open ? <X size={18} aria-hidden="true" /> : <MessageCircle size={18} aria-hidden="true" />}
        {open ? 'Close chat' : 'Chat with us'}
      </button>
    </div>
  )
}
