const CONTACT_RE = /\b(contact|call|phone|whatsapp|talk to|reach|enquire|enquiry|inquiry|book|hire|get in touch|message you|connect with)\b/i
const SYSTEM = `You are the Webshift assistant on webshift.co.in. Webshift designs and develops modern websites for local businesses. Services: Website Development, Landing Page Design, Video Editing & Reels, SEO Optimization, Google Business Profile, Website Testing & QA, Website Maintenance. Contact: WhatsApp +91 70177 65457, email hello@webshift.co.in. Answer briefly and helpfully about Webshift services. Never invent prices; for pricing or starting a project, invite them to WhatsApp. If they want to contact/talk/hire, say you are taking them to WhatsApp.`
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' })
  const messages = Array.isArray(req.body?.messages) ? req.body.messages.slice(-10) : []
  const last = messages.filter(m => m.role === 'user').pop()?.content || ''
  if (CONTACT_RE.test(last)) return res.json({ reply: 'Sure! Taking you to WhatsApp so you can talk to Webshift directly. 💬', action: 'whatsapp' })
  const key = process.env.GEMINI_API_KEY
  if (!key) return res.json({ reply: 'I can help with Webshift services — website development, landing pages, SEO, reels and more. For anything else, tap WhatsApp below.', action: null })
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${key}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ systemInstruction: { parts: [{ text: SYSTEM }] }, contents: messages.map(m => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: String(m.content).slice(0, 2000) }] })) })
    })
    const data = await r.json()
    const reply = data?.candidates?.[0]?.content?.parts?.map(p => p.text).join('') || 'Sorry, I could not answer that. Try WhatsApp below.'
    return res.json({ reply, action: CONTACT_RE.test(reply) && /whatsapp/i.test(last) ? 'whatsapp' : null })
  } catch { return res.json({ reply: 'Something went wrong. Please use WhatsApp below to reach Webshift.', action: null }) }
}
