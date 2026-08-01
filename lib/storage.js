const TOKEN_KEY = 'corpus_token'
const USER_KEY = 'corpus_user'
const API_URL_KEY = 'corpus_api_url'

export async function getToken() {
  const data = await chrome.storage.local.get(TOKEN_KEY)
  return data[TOKEN_KEY] || null
}

export async function getUser() {
  const data = await chrome.storage.local.get(USER_KEY)
  return data[USER_KEY] || null
}

export async function saveSession(token, user) {
  await chrome.storage.local.set({ [TOKEN_KEY]: token, [USER_KEY]: user })
}

export async function clearSession() {
  await chrome.storage.local.remove([TOKEN_KEY, USER_KEY])
}

export async function getApiUrl() {
  const data = await chrome.storage.local.get(API_URL_KEY)
  return data[API_URL_KEY] || null
}

export async function setApiUrl(url) {
  await chrome.storage.local.set({ [API_URL_KEY]: url })
}
