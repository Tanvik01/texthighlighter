let popupBtn = null;
let currentSelectionText = '';

function createPopupButton() {
  const btn = document.createElement('button');
  btn.id = 'highlight-extension-save-btn';
  
  const highlighterSvg = `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path d="M15.24 3.59c-.39-.39-1.02-.39-1.41 0L3.39 14.03c-.19.19-.29.44-.29.71v3.54c0 .55.45 1 1 1h3.54c.27 0 .52-.11.71-.29L18.8 8.54c.39-.39.39-1.02 0-1.41l-3.56-3.54zM6.67 17.28H5v-1.67l7.88-7.88 1.67 1.67-7.88 7.88zm12.38-9.74l-.88.88-1.67-1.67.88-.88c.1-.1.25-.1.35 0l.44.44c.1.1.1.26 0 .36l-.1.1zM3 21h18v2H3v-2z"/></svg>`;
  btn.innerHTML = `${highlighterSvg}<span>Save Highlight</span>`;
  
  btn.addEventListener('mousedown', (e) => {
    e.preventDefault();
  });

  btn.addEventListener('click', () => {
    console.log('Text Highlighter: Save button clicked.');
    
    let textToSave = currentSelectionText;
    if (!textToSave) {
      const selection = window.getSelection();
      textToSave = selection.toString().trim();
    }
    
    if (textToSave) {
      saveHighlight(textToSave);
    } else {
      console.warn('Text Highlighter: No text found to save.');
    }
    
    hidePopupButton();
    window.getSelection().removeAllRanges();
  });

  document.body.appendChild(btn);
  return btn;
}

function showPopupButton(rect) {
  if (!popupBtn) {
    popupBtn = createPopupButton();
  }
  
  const btnHeight = 38; 
  const btnWidth = 142; 
  
  let top = rect.top + window.scrollY - btnHeight - 8;
  let left = rect.left + window.scrollX + (rect.width / 2) - (btnWidth / 2);
  
  if (top < window.scrollY) {
    top = rect.bottom + window.scrollY + 8;
  }
  
  popupBtn.style.top = `${top}px`;
  popupBtn.style.left = `${left}px`;
  
  void popupBtn.offsetWidth;
  popupBtn.classList.add('show');
}

function hidePopupButton() {
  if (popupBtn) {
    popupBtn.classList.remove('show');
  }
}

function showToast(message) {
  let toast = document.getElementById('highlight-extension-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'highlight-extension-toast';
    document.body.appendChild(toast);
  }
  
  const checkSvg = `<svg viewBox="0 0 20 20" fill="currentColor" xmlns="http://www.w3.org/2000/svg"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/></svg>`;
  toast.innerHTML = `${checkSvg}<span>${message}</span>`;
  toast.classList.remove('show');
  
  void toast.offsetWidth;
  
  toast.classList.add('show');
  
  setTimeout(() => {
    toast.classList.remove('show');
  }, 2000);
}

function saveHighlight(text) {
  const newHighlight = {
    id: Date.now().toString(),
    text: text,
    url: window.location.href,
    title: document.title,
    timestamp: Date.now()
  };

  try {
    if (!chrome.storage || !chrome.storage.local) {
      throw new Error('Extension storage context is not available.');
    }
    
    chrome.storage.local.get(['highlights'], (result) => {
      if (chrome.runtime.lastError) {
        console.error('Text Highlighter storage get error:', chrome.runtime.lastError);
        return;
      }
      
      const data = result || {};
      const highlights = data.highlights || [];
      highlights.push(newHighlight);
      
      chrome.storage.local.set({ highlights: highlights }, () => {
        if (chrome.runtime.lastError) {
          console.error('Text Highlighter storage set error:', chrome.runtime.lastError);
          return;
        }
        console.log('Text Highlighter: Highlight saved to local storage.');
        showToast('Highlight Saved!');
      });
    });
  } catch (err) {
    console.error('Text Highlighter context error:', err);
  }
}

document.addEventListener('mouseup', (e) => {
  if (e.target.closest('#highlight-extension-save-btn')) return;

  setTimeout(() => {
    const selection = window.getSelection();
    const text = selection.toString().trim();
    
    if (text.length > 0 && !selection.isCollapsed && selection.rangeCount > 0) {
      currentSelectionText = text;
      const range = selection.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      showPopupButton(rect);
    } else {
      hidePopupButton();
    }
  }, 10);
});
