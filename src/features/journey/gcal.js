// Read-only Google Calendar. Events are cached on this device, outside backups.
const CACHE = 'life-os-gcal'
let token = '', expires = 0

const loadScript = () => new Promise((resolve, reject) => {
  if (window.google?.accounts) return resolve()
  const s = document.createElement('script')
  s.src = 'https://accounts.google.com/gsi/client'
  s.onload = resolve
  s.onerror = () => { s.remove(); reject(new Error('Couldn’t reach Google. Are you online?')) }
  document.head.append(s)
})

async function getToken(clientId) {
  if (token && Date.now() < expires) return token
  await loadScript()
  return new Promise((resolve, reject) => {
    window.google.accounts.oauth2.initTokenClient({
      client_id: clientId,
      scope: 'https://www.googleapis.com/auth/calendar.readonly',
      callback: (r) => {
        if (r.error) return reject(new Error('Google didn’t grant access.'))
        token = r.access_token
        expires = Date.now() + (r.expires_in - 60) * 1000
        resolve(token)
      },
      error_callback: () => reject(new Error('The Google window was closed or blocked.')),
    }).requestAccessToken()
  })
}

export const cached = () => {
  try { return JSON.parse(localStorage.getItem(CACHE)) ?? {} } catch { return {} }
}
export const forget = () => { token = ''; localStorage.removeItem(CACHE) }
export const preload = () => loadScript().catch(() => {})

// from and to are Date objects. Returns { '2027-01-05': ['10:00 Dentist'] }
export async function fetchEvents(clientId, from, to) {
  const query = new URLSearchParams({ timeMin: from.toISOString(), timeMax: to.toISOString(), singleEvents: true, orderBy: 'startTime', maxResults: 250 })
  const res = await fetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events?${query}`, { headers: { Authorization: `Bearer ${await getToken(clientId)}` } })
  if (!res.ok) { token = ''; throw new Error(`Google Calendar refused the request (${res.status}).`) }
  const days = {}
  for (const e of (await res.json()).items ?? []) {
    const timed = e.start.dateTime
    const key = timed ? new Date(timed).toLocaleDateString('en-CA') : e.start.date
    const time = timed ? new Date(timed).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' ' : ''
    ;(days[key] ??= []).push(time + (e.summary ?? 'Busy'))
  }
  const all = { ...cached(), ...days }
  for (let d = new Date(from); d < to; d.setDate(d.getDate() + 1)) {
    const key = d.toLocaleDateString('en-CA')
    if (!days[key]) delete all[key]
  }
  try { localStorage.setItem(CACHE, JSON.stringify(all)) } catch { /* storage full */ }
  return all
}
