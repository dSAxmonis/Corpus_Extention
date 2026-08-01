# Corpus Chrome Extension

Save pages, selected text, and images to your Corpus dashboard — without opening the web app.

## Features

- **Sign up / log in once** — stays logged in for 30 days
- **Save current page** — click the extension icon → "Save this page"
- **Right-click saves:**
  - Page → "Save page to Corpus"
  - Selected text → "Save selection to Corpus"
  - Image → "Save image to Corpus"

## Install (development)

1. Make sure the Corpus server is running:
   ```bash
   cd corpus-server
   npm run dev
   ```

2. Open Chrome and go to `chrome://extensions`

3. Turn on **Developer mode** (top right)

4. Click **Load unpacked**

5. Select this folder: `corpus-extension/`

6. Click the Corpus icon in your toolbar → sign up or log in

## Production setup

If your API is hosted on Render (or elsewhere), set the API URL in the extension popup:

1. Click the extension icon
2. Open **Settings** at the bottom
3. Enter your API URL, e.g. `https://your-app.onrender.com/api`
4. Click **Save API URL**

Or edit `config.js` before loading the extension:
```javascript
export const DEFAULT_API_URL = 'https://your-app.onrender.com/api'
```

## How auth works

- Login/signup returns a JWT token (valid 30 days)
- Token is saved in `chrome.storage.local` (persists across browser restarts)
- Every save request sends `Authorization: Bearer <token>`

## File structure

```
corpus-extension/
  manifest.json       Chrome extension config
  background.js       Context menus + save handlers
  config.js           Default API URL
  lib/
    api.js            API calls (login, save, upload)
    storage.js        Token storage
  popup/
    popup.html        Extension popup UI
    popup.css
    popup.js
  icons/              Extension icons
```

## Troubleshooting

| Problem | Fix |
|---------|-----|
| "Please log in" | Click extension icon and sign in |
| "No credits left" | Upgrade plan or add credits in dashboard |
| "Already saved" | That URL is already in your dashboard |
| Saves fail on production | Set the correct API URL in Settings |
| CORS error | Make sure server allows `chrome-extension://` origins |
