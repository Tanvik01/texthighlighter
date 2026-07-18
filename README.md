# 🖍️ Text Highlighter

*Because "I'll remember where I read that" is a lie we all tell ourselves.*

A lightweight Chrome extension that turns any webpage into your personal notebook. Select text, highlight it, and it's saved — quietly, locally, waiting for you whenever you need it again.

---

## Why this exists

Somewhere between the 40th open tab and the article you swore you'd finish later, highlighting stopped being about ink and started being about *not losing your train of thought*. This extension brings that back to the browser — no accounts, no sync servers, no cloud. Just you, the page, and the parts worth remembering.

## ✨ What it does

- **🖱️ Highlight anything, anywhere** — select text on any webpage and mark it
- **💾 Saved locally** — highlights persist via Chrome's `storage` API, no server round-trip
- **📋 One-click recall** — the extension popup shows everything you've saved, page by page
- **🤖 AI-assisted** — wired up to Google's Gemini API for smarter, AI-powered interactions with your highlights

## 🧠 How it works

```
   You select text on a page
            │
            ▼
   content/content.js catches the selection
            │
            ▼
   Highlight is styled (content/content.css)
   and written to chrome.storage
            │
            ▼
   Click the toolbar icon → popup/popup.html
   shows everything you've saved
```

## 🛠️ Tech Stack

Pure vanilla — no framework, no build step, no bundler drama:

- **Manifest V3** Chrome Extension
- **JavaScript** for content script + popup logic
- **CSS** for highlight styling
- **Chrome Storage API** for local persistence
- **Gemini API** for AI-powered features

## 📂 Project Structure

```
texthighlighter/
├── content/          # Injected into every page — detects selections, applies highlights
│   ├── content.js
│   └── content.css
├── popup/            # The toolbar popup — view your saved highlights
│   └── popup.html
└── manifest.json      # Extension config (Manifest V3)
```

## 🚀 Installation

This is an unpacked extension — no Chrome Web Store listing (yet), so you'll load it manually:

1. Clone this repo:
   ```bash
   git clone https://github.com/Tanvik01/texthighlighter.git
   ```
2. Open Chrome and go to `chrome://extensions`
3. Toggle **Developer mode** on (top right)
4. Click **Load unpacked**
5. Select the `texthighlighter` folder
6. Pin it to your toolbar and start highlighting 🎉

> **Note:** the AI features call the Gemini API directly, so you'll need your own API key wired in if you want that part working end-to-end.

## 🔐 Permissions

| Permission | Why |
|---|---|
| `storage` | Save your highlights locally on your machine |
| `generativelanguage.googleapis.com` | Talk to Gemini for AI-powered features |

## 🗺️ Ideas for later

- Highlight color picker
- Export highlights as Markdown
- Search across all saved highlights
- Sync across devices (optional, opt-in)

## 📄 License

No license specified.
