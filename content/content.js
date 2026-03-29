let popupBtn = null;
let currentSelectionText = '';

function createPopupButton() {
  const btn = document.createElement('button');
  btn.id = 'highlight-extension-save-btn';
  btn.textContent = 'Save Highlight?';
  btn.style.display = 'none';
  
  btn.addEventListener('mousedown', (e) => {
    e.preventDefault();
  });

  btn.addEventListener('click', () => {
    saveHighlight(currentSelectionText);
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
  
  const btnHeight = 32; 
  const btnWidth = 125; 
  
  let top = rect.top + window.scrollY - btnHeight - 8;
  let left = rect.left + window.scrollX + (rect.width / 2) - (btnWidth / 2);
  
  if (top < window.scrollY) {
    top = rect.bottom + window.scrollY + 8;
  }
  
  popupBtn.style.top = `${top}px`;
  popupBtn.style.left = `${left}px`;
  popupBtn.style.display = 'block';
}

function hidePopupButton() {
  if (popupBtn) {
    popupBtn.style.display = 'none';
  }
}

function showToast(message) {
  let toast = document.getElementById('highlight-extension-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'highlight-extension-toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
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

  chrome.storage.local.get(['highlights'], (result) => {
    const highlights = result.highlights || [];
    highlights.push(newHighlight);
    chrome.storage.local.set({ highlights: highlights }, () => {
      console.log('Highlight extension: text saved properly!');
      showToast('Highlight Saved!');
    });
  });
}

document.addEventListener('mouseup', (e) => {
  if (e.target.id === 'highlight-extension-save-btn') return;

  setTimeout(() => {
    const selection = window.getSelection();
    const text = selection.toString().trim();
    
    if (text.length > 0 && !selection.isCollapsed) {
      currentSelectionText = text;
      const range = selection.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      showPopupButton(rect);
    } else {
      hidePopupButton();
    }
  }, 10);
});
