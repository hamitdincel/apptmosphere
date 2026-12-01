import { reactive } from 'vue'

// Panelin ortak durumu
export const state = reactive({
  user: null,        // { username, unread }
  content: null,     // sitenin tüm içeriği
  checked: false     // oturum kontrol edildi mi
})

export class ApiError extends Error {
  constructor(status, data) {
    super(data?.error || 'İstek başarısız.')
    this.status = status
    this.data = data || {}
  }
}

export async function api(method, url, body, { raw = false, type } = {}) {
  const opts = { method, credentials: 'same-origin', headers: {} }
  if (body !== undefined) {
    if (raw) { opts.body = body; opts.headers['Content-Type'] = type }
    else { opts.body = JSON.stringify(body); opts.headers['Content-Type'] = 'application/json' }
  }
  let res
  try {
    res = await fetch('/api/admin' + url, opts)
  } catch {
    throw new ApiError(0, { error: 'Sunucuya ulaşılamadı. İnternet bağlantınızı kontrol edin.' })
  }
  const data = await res.json().catch(() => ({}))
  if (res.status === 401 && url !== '/login') state.user = null
  if (!res.ok) throw new ApiError(res.status, data)
  return data
}

export async function refreshMe() {
  try {
    state.user = await api('GET', '/me')
  } catch {
    state.user = null
  } finally {
    state.checked = true
  }
}

export async function loadContent() {
  const data = await api('GET', '/content')
  state.content = data.content
}
