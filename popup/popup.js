import { DEFAULT_API_URL } from '../config.js'
import { getToken, getUser, getApiUrl, setApiUrl } from '../lib/storage.js'
import { login, signup, logout, getMe } from '../lib/api.js'

const authView = document.getElementById('auth-view')
const mainView = document.getElementById('main-view')
const loadingView = document.getElementById('loading-view')
const authError = document.getElementById('auth-error')
const statusEl = document.getElementById('status')
const userGreeting = document.getElementById('user-greeting')
const creditsEl = document.getElementById('credits')
const apiUrlInput = document.getElementById('api-url')

function show(view) {
  authView.classList.add('hidden')
  mainView.classList.add('hidden')
  loadingView.classList.add('hidden')
  view.classList.remove('hidden')
}

function showAuthError(msg) {
  authError.textContent = msg
  authError.classList.remove('hidden')
}

function clearAuthError() {
  authError.classList.add('hidden')
}

function showStatus(msg, ok = true) {
  statusEl.textContent = msg
  statusEl.className = `status ${ok ? 'ok' : 'err'}`
  statusEl.classList.remove('hidden')
}

function setupTabs() {
  const tabs = document.querySelectorAll('.tab')
  const loginForm = document.getElementById('login-form')
  const signupForm = document.getElementById('signup-form')

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      tabs.forEach((t) => t.classList.remove('active'))
      tab.classList.add('active')
      const isLogin = tab.dataset.tab === 'login'
      loginForm.classList.toggle('hidden', !isLogin)
      signupForm.classList.toggle('hidden', isLogin)
      clearAuthError()
    })
  })
}

async function showLoggedIn(user) {
  userGreeting.textContent = `Hello, ${user.name || user.email}`
  creditsEl.textContent = user.credits ?? '—'
  apiUrlInput.value = (await getApiUrl()) || DEFAULT_API_URL
  show(mainView)
}

async function init() {
  setupTabs()
  show(loadingView)

  const token = await getToken()
  const cachedUser = await getUser()

  if (token && cachedUser) {
    await showLoggedIn(cachedUser)
    try {
      const { user } = await getMe()
      await showLoggedIn(user)
    } catch {
      show(authView)
    }
    return
  }

  show(authView)
}

document.getElementById('login-form').addEventListener('submit', async (e) => {
  e.preventDefault()
  clearAuthError()
  const btn = e.target.querySelector('button')
  btn.disabled = true
  try {
    const email = document.getElementById('login-email').value.trim()
    const password = document.getElementById('login-password').value
    const { user } = await login(email, password)
    await showLoggedIn(user)
  } catch (err) {
    showAuthError(err.message || 'Login failed')
  } finally {
    btn.disabled = false
  }
})

document.getElementById('signup-form').addEventListener('submit', async (e) => {
  e.preventDefault()
  clearAuthError()
  const btn = e.target.querySelector('button')
  btn.disabled = true
  try {
    const name = document.getElementById('signup-name').value.trim()
    const email = document.getElementById('signup-email').value.trim()
    const password = document.getElementById('signup-password').value
    const { user } = await signup(name, email, password)
    await showLoggedIn(user)
  } catch (err) {
    showAuthError(err.message || 'Signup failed')
  } finally {
    btn.disabled = false
  }
})

document.getElementById('save-page-btn').addEventListener('click', async () => {
  const btn = document.getElementById('save-page-btn')
  btn.disabled = true
  statusEl.classList.add('hidden')

  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
    const res = await chrome.runtime.sendMessage({
      type: 'SAVE_PAGE',
      url: tab.url,
      title: tab.title,
    })

    if (res.ok) {
      showStatus('Page saved to your dashboard!')
      const { user } = await getMe()
      creditsEl.textContent = user.credits ?? '—'
    } else {
      showStatus(res.error || 'Save failed', false)
    }
  } catch (err) {
    showStatus(err.message || 'Save failed', false)
  } finally {
    btn.disabled = false
  }
})

document.getElementById('logout-btn').addEventListener('click', async () => {
  await logout()
  show(authView)
})

document.getElementById('save-api-btn').addEventListener('click', async () => {
  const url = apiUrlInput.value.trim().replace(/\/$/, '')
  if (!url) return
  await setApiUrl(url)
  showStatus('API URL saved')
})

init()
