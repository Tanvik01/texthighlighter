document.addEventListener('DOMContentLoaded', () => {
  const listElement = document.getElementById('highlights-list');
  const emptyStateElement = document.getElementById('empty-state');
  const countBadge = document.getElementById('highlights-count');

  const apiKeyInput = document.getElementById('api-key-input');
  const saveKeyBtn = document.getElementById('save-key-btn');
  const toggleVisibilityBtn = document.getElementById('toggle-key-visibility');
  const eyeIconSvg = document.getElementById('eye-icon-svg');

  // Load API Key
  chrome.storage.local.get(['gemini_api_key'], (result) => {
    const data = result || {};
    if (data.gemini_api_key) {
      apiKeyInput.value = data.gemini_api_key;
    }
  });

  // Toggle API Key Visibility
  toggleVisibilityBtn.addEventListener('click', () => {
    if (apiKeyInput.type === 'password') {
      apiKeyInput.type = 'text';
      // Set to eye-off/slash icon
      eyeIconSvg.innerHTML = `<path fill-rule="evenodd" d="M3.707 2.293a1 1 0 00-1.414 1.414l14 14a1 1 0 001.414-1.414l-1.47-1.47a9.985 9.985 0 001.763-4.303 9.99 9.99 0 00-1.748-4.28 9.957 9.957 0 00-4.257-3.707 9.96 9.96 0 00-4.257-.01 9.962 9.962 0 00-2.835 1.077L3.707 2.293zM10 5a5 5 0 014.916 4.084l-1.47-1.47a3 3 0 00-3.445-3.445L8.535 2.697A5 5 0 0110 5zm-4 5a3 3 0 003 3l-3-3zm-.3 1.13L4.234 9.664a8.006 8.006 0 00-.734.336 8.03 8.03 0 003.8 3.8 8.026 8.026 0 002.4.37c.394 0 .783-.028 1.168-.083l-1.47-1.47A3.003 3.003 0 016 11.13z" clip-rule="evenodd"/>`;
    } else {
      apiKeyInput.type = 'password';
      // Set back to eye icon
      eyeIconSvg.innerHTML = `<path d="M10 12a2 2 0 100-4 2 2 0 000 4z"/><path fill-rule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clip-rule="evenodd"/>`;
    }
  });

  // Save API Key
  saveKeyBtn.addEventListener('click', () => {
    const key = apiKeyInput.value.trim();
    chrome.storage.local.set({ gemini_api_key: key }, () => {
      saveKeyBtn.textContent = 'Saved!';
      saveKeyBtn.style.background = 'linear-gradient(135deg, #10b981 0%, #059669 100%)';
      saveKeyBtn.style.boxShadow = '0 4px 12px rgba(16, 185, 129, 0.2)';
      setTimeout(() => {
        saveKeyBtn.textContent = 'Save Key';
        saveKeyBtn.style.background = '';
        saveKeyBtn.style.boxShadow = '';
      }, 2000);
    });
  });

  // Highlight action SVGs
  const summarizeIcon = `<svg viewBox="0 0 20 20" fill="currentColor" style="width:13px;height:13px;margin-right:4px;"><path fill-rule="evenodd" d="M5 2a1 1 0 011 1v1h1a1 1 0 010 2H6v1a1 1 0 01-2 0V6H3a1 1 0 010-2h1V3a1 1 0 011-1zm0 10a1 1 0 011 1v1h1a1 1 0 110 2H6v1a1 1 0 11-2 0v-1H3a1 1 0 110-2h1v-1a1 1 0 011-1zM12 2a1 1 0 01.967.744L14.146 7.2 18.6 8.379a1 1 0 01.03 1.917l-4.482 1.182-1.18 4.455a1 1 0 01-1.917-.03l-1.182-4.482-4.455-1.18a1 1 0 01.03-1.917l4.482-1.182 1.18-4.455A1 1 0 0112 2z" clip-rule="evenodd" /></svg>`;
  const deleteIcon = `<svg viewBox="0 0 20 20" fill="currentColor" style="width:13px;height:13px;margin-right:4px;"><path fill-rule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clip-rule="evenodd" /></svg>`;
  const linkIcon = `<svg viewBox="0 0 20 20" fill="currentColor" style="width:11px;height:11px;flex-shrink:0;margin-right:3px;"><path d="M11 3a1 1 0 100 2h2.586l-6.293 6.293a1 1 0 101.414 1.414L15 6.414V9a1 1 0 102 0V4a1 1 0 00-1-1h-5z" /><path d="M5 5a2 2 0 00-2 2v8a2 2 0 002 2h8a2 2 0 002-2v-3a1 1 0 10-2 0v3H5V7h3a1 1 0 000-2H5z" /></svg>`;

  async function summarizeHighlight(text, btnElement, summaryElement) {
    btnElement.disabled = true;
    btnElement.classList.add('loading');
    btnElement.innerHTML = `${summarizeIcon}<span>Summarizing...</span>`;

    chrome.storage.local.get(['gemini_api_key'], async (result) => {
      const data = result || {};
      const apiKey = data.gemini_api_key;
      if (!apiKey) {
        alert('Please enter your Gemini API Key and click Save Key!');
        btnElement.disabled = false;
        btnElement.classList.remove('loading');
        btnElement.innerHTML = `${summarizeIcon}<span>Summarize</span>`;
        return;
      }

      try {
        const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;
        const response = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            contents: [{
              parts: [{
                text: "Provide a very concise summary of the following text:\n\n" + text
              }]
            }]
          })
        });

        let responseData;
        try {
          responseData = await response.json();
        } catch (e) {
          throw new Error('Failed to parse API response');
        }

        if (!response.ok) {
          throw new Error(responseData?.error?.message || `API Error: ${response.status}`);
        }

        const summary = responseData.candidates[0].content.parts[0].text.trim();

        const chevronUpSvg = `<svg viewBox="0 0 20 20" fill="currentColor" class="chevron-icon"><path fill-rule="evenodd" d="M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z" clip-rule="evenodd" /></svg>`;

        summaryElement.innerHTML = `
          <div class="summary-inner">
            <span class="summary-content">${summary}</span>
            <button class="summary-toggle-btn" title="Toggle summary height">
              ${chevronUpSvg}
            </button>
          </div>
        `;

        const toggleBtn = summaryElement.querySelector('.summary-toggle-btn');
        const contentSpan = summaryElement.querySelector('.summary-content');

        if (toggleBtn && contentSpan) {
          toggleBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            contentSpan.classList.toggle('truncated');
            toggleBtn.classList.toggle('rotated');
          });
        }

        void summaryElement.offsetHeight; // Force reflow
        summaryElement.classList.add('show');
        btnElement.style.display = 'none';
      } catch (err) {
        console.error(err);
        alert(`Error: ${err.message || 'Check your API Key or network.'}`);
        btnElement.disabled = false;
        btnElement.classList.remove('loading');
        btnElement.innerHTML = `${summarizeIcon}<span>Summarize</span>`;
      }
    });
  }

  function renderHighlights(highlights) {
    listElement.innerHTML = '';

    if (countBadge) {
      countBadge.textContent = highlights.length;
    }

    if (highlights.length === 0) {
      emptyStateElement.style.display = 'flex';
      return;
    }

    emptyStateElement.style.display = 'none';

    highlights.sort((a, b) => b.timestamp - a.timestamp);

    highlights.forEach((item) => {
      const li = document.createElement('li');
      li.className = 'highlight-item';

      const textDiv = document.createElement('div');
      textDiv.className = 'highlight-text';
      textDiv.textContent = item.text;
      textDiv.title = 'Click to expand/collapse';
      textDiv.addEventListener('click', () => {
        textDiv.classList.toggle('expanded');
      });

      const metaDiv = document.createElement('div');
      metaDiv.className = 'highlight-meta';

      const urlA = document.createElement('a');
      urlA.className = 'highlight-url';
      urlA.href = item.url;
      urlA.target = '_blank';
      urlA.innerHTML = `${linkIcon}<span>${item.title || item.url}</span>`;
      urlA.title = item.url;

      const dateSpan = document.createElement('span');
      dateSpan.className = 'highlight-date';
      dateSpan.textContent = new Date(item.timestamp).toLocaleDateString();

      metaDiv.appendChild(urlA);
      metaDiv.appendChild(dateSpan);

      const actionsDiv = document.createElement('div');
      actionsDiv.className = 'action-buttons';

      const summarizeBtn = document.createElement('button');
      summarizeBtn.className = 'summarize-btn';
      summarizeBtn.innerHTML = `${summarizeIcon}<span>Summarize</span>`;

      const summaryDiv = document.createElement('div');
      summaryDiv.className = 'summary-text';

      summarizeBtn.addEventListener('click', () => {
        summarizeHighlight(item.text, summarizeBtn, summaryDiv);
      });

      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'delete-btn';
      deleteBtn.innerHTML = `${deleteIcon}<span>Delete</span>`;

      deleteBtn.addEventListener('click', () => {
        // Trigger deletion animation before removing
        li.classList.add('deleting');

        const transitionEndHandler = (e) => {
          if (e.propertyName === 'max-height' || e.propertyName === 'opacity') {
            li.removeEventListener('transitionend', transitionEndHandler);
            deleteHighlight(item.id);
          }
        };

        li.addEventListener('transitionend', transitionEndHandler);

        // Safety timeout fallback
        setTimeout(() => {
          deleteHighlight(item.id);
        }, 320);
      });

      actionsDiv.appendChild(summarizeBtn);
      actionsDiv.appendChild(deleteBtn);

      li.appendChild(textDiv);
      li.appendChild(metaDiv);
      li.appendChild(actionsDiv);
      li.appendChild(summaryDiv);

      listElement.appendChild(li);
    });
  }

  function loadHighlights() {
    chrome.storage.local.get(['highlights'], (result) => {
      const data = result || {};
      renderHighlights(data.highlights || []);
    });
  }

  function deleteHighlight(id) {
    chrome.storage.local.get(['highlights'], (result) => {
      const data = result || {};
      let highlights = data.highlights || [];
      highlights = highlights.filter(h => h.id !== id);
      chrome.storage.local.set({ highlights: highlights }, () => {
        renderHighlights(highlights);
      });
    });
  }

  loadHighlights();
});
