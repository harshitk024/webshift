// Client-side admin gate for the static Vite site.
// NOTE: This is a soft gate, not server security. The password itself is never
// stored in code — only its SHA-256 hash (override via VITE_ADMIN_PASSWORD_HASH
// in Vercel env). Real protection for future data modules needs a backend/auth.
const FALLBACK_HASH =
  'c57283493c2da20d426c8ce3dbb0a390b56922b9a4f51ebed81cdc173f53cf03'
const KEY = 'webshift-admin-session'

async function sha256(text: string) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

export async function tryLogin(password: string) {
  const expected = (import.meta.env.VITE_ADMIN_PASSWORD_HASH as string | undefined) || FALLBACK_HASH
  const ok = (await sha256(password)) === expected.toLowerCase()
  if (ok) { sessionStorage.setItem(KEY, '1'); sessionStorage.setItem('webshift-admin-password', password) }
  return ok
}
export const isLoggedIn = () => sessionStorage.getItem(KEY) === '1'
export const logout = () => { sessionStorage.removeItem(KEY); sessionStorage.removeItem('webshift-admin-password') }
export const adminPassword = () => sessionStorage.getItem('webshift-admin-password') || ''
