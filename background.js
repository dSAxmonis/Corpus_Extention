import { getToken } from './lib/storage.js'
import { savePage, saveSelection, saveImage } from './lib/api.js'

const MENU_IDS = {
  PAGE: 'corpus-save-page',
  SELECTION: 'corpus-save-selection',
  IMAGE: 'corpus-save-image',
}

function notify(title, message) {
  chrome.notifications.create({
    type: 'basic',
    iconUrl: 'icons/icon128.png',
    title,
    message,
  })
}

function errorMessage(err) {
  if (err.status === 402) return 'No credits left. Upgrade your plan.'
  if (err.status === 409) return 'Already saved to Corpus.'
  if (err.status === 401) return 'Please log in from the extension popup.'
  return err.message || 'Save failed.'
}

async function requireAuth() {
  const token = await getToken()
  if (!token) {
    notify('Corpus', 'Log in from the extension icon first.')
    return false
  }
  return true
}

function setupMenus() {
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: MENU_IDS.PAGE,
      title: 'Save page to Corpus',
      contexts: ['page'],
    })
    chrome.contextMenus.create({
      id: MENU_IDS.SELECTION,
      title: 'Save selection to Corpus',
      contexts: ['selection'],
    })
    chrome.contextMenus.create({
      id: MENU_IDS.IMAGE,
      title: 'Save image to Corpus',
      contexts: ['image'],
    })
  })
}

chrome.runtime.onInstalled.addListener(setupMenus)
chrome.runtime.onStartup.addListener(setupMenus)

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (!(await requireAuth())) return

  try {
    if (info.menuItemId === MENU_IDS.PAGE) {
      await savePage(tab.url, tab.title)
      notify('Saved to Corpus', tab.title || 'Page saved')
      return
    }

    if (info.menuItemId === MENU_IDS.SELECTION) {
      const text = info.selectionText?.trim()
      if (!text) {
        notify('Corpus', 'No text selected.')
        return
      }
      await saveSelection(text, tab.url, tab.title)
      notify('Saved to Corpus', 'Selection saved')
      return
    }

    if (info.menuItemId === MENU_IDS.IMAGE) {
      const src = info.srcUrl
      if (!src) {
        notify('Corpus', 'Could not get image URL.')
        return
      }
      await saveImage(src, info.altText || tab.title || 'Saved image')
      notify('Saved to Corpus', 'Image saved')
    }
  } catch (err) {
    notify('Corpus', errorMessage(err))
  }
})

// Allow popup to trigger saves via messages
chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg.type !== 'SAVE_PAGE') return

  ;(async () => {
    try {
      if (!(await requireAuth())) {
        sendResponse({ ok: false, error: 'Not logged in' })
        return
      }
      await savePage(msg.url, msg.title)
      notify('Saved to Corpus', msg.title || 'Page saved')
      sendResponse({ ok: true })
    } catch (err) {
      sendResponse({ ok: false, error: errorMessage(err) })
    }
  })()

  return true
})
