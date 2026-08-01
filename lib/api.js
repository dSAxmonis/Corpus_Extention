import { DEFAULT_API_URL } from '../config.js'
import { getToken, getApiUrl, saveSession, clearSession } from './storage.js'

async function baseUrl() {
  return (await getApiUrl()) || DEFAULT_API_URL
}

async function request(path, options = {}) {
  const token = await getToken()
  const headers = { 'Content-Type': 'application/json', ...options.headers }
  if (token) headers.Authorization = `Bearer ${token}`

  const res = await fetch(`${await baseUrl()}${path}`, { ...options, headers })
  const data = await res.json().catch(() => ({}))

  if (!res.ok) {
    let message = 'Request failed'
    if (typeof data.error === 'string') message = data.error
    else if (data.message) message = data.message
    else if (typeof data.error === 'object') {
      const first = Object.values(data.error)[0]
      message = Array.isArray(first) ? first[0] : String(first)
    }
    const err = new Error(message)
    err.status = res.status
    err.data = data
    throw err
  }
  return data
}

export async function login(email, password) {
  const data = await request('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  })
  await saveSession(data.token, data.user)
  return data
}

export async function signup(name, email, password) {
  const data = await request('/auth/signup', {
    method: 'POST',
    body: JSON.stringify({ name, email, password }),
  })
  await saveSession(data.token, data.user)
  return data
}

export async function logout() {
  try {
    await request('/auth/logout', { method: 'POST' })
  } catch {}
  await clearSession()
}

export async function getMe() {
  return request('/auth/me')
}

export async function createItem(payload) {
  return request('/items', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export async function uploadImageBlob(blob, filename = 'image.jpg') {
  const token = await getToken()
  const form = new FormData()
  form.append('file', blob, filename)

  const res = await fetch(`${await baseUrl()}/upload`, {
    method: 'POST',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    body: form,
  })

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err = new Error(data.error || 'Upload failed')
    err.status = res.status
    throw err
  }
  return data.url
}

export async function savePage(url, title) {
  return createItem({ type: 'link', url, title: title || undefined })
}

export async function saveSelection(text, pageUrl, pageTitle) {
  const content = pageUrl ? `${text}\n\n— ${pageUrl}` : text
  return createItem({
    type: 'quote',
    content,
    title: text.slice(0, 60) + (text.length > 60 ? '…' : ''),
  })
}

export async function saveImage(srcUrl, pageTitle) {
  let thumbnailUrl = srcUrl

  if (srcUrl.startsWith('data:') || srcUrl.startsWith('blob:')) {
    const blob = await fetch(srcUrl).then((r) => r.blob())
    thumbnailUrl = await uploadImageBlob(blob)
  }

  return createItem({
    type: 'image',
    thumbnailUrl,
    title: pageTitle || 'Saved image',
  })
}
