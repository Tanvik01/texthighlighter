document.addEventListener('DOMContentLoaded', () => {
  const listElement = document.getElementById('highlights-list');
  const emptyStateElement = document.getElementById('empty-state');

  const apiKeyInput = document.getElementById('api-key-input');
  const saveKeyBtn = document.getElementById('save-key-btn');

  chrome.storage.local.get(['gemini_api_key'], (result) => {
    if (result.gemini_api_key) {
      apiKeyInput.value = result.gemini_api_key;
    }
  });

  saveKeyBtn.addEventListener('click', () => {
    const key = apiKeyInput.value.trim();
    chrome.storage.local.set({ gemini_api_key: key }, () => {
      saveKeyBtn.textContent = 'Saved!';
      setTimeout(() => saveKeyBtn.textContent = 'Save Key', 2000);
    });
  });

  async function summarizeHighlight(text, btnElement, summaryElement) {
    btnElement.disabled = true;
    btnElement.textContent = 'Summarizing...';

    chrome.storage.local.get(['gemini_api_key'], async (result) => {
      const apiKey = result.gemini_api_key;
      if (!apiKey) {
        alert('Please enter your Gemini API Key and click Save Key!');
        btnElement.disabled = false;
        btnElement.textContent = 'Summarize';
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

        summaryElement.textContent = summary;
        summaryElement.classList.add('show');
        btnElement.style.display = 'none';
      } catch (err) {
        console.error(err);
        alert(`Error: ${err.message || 'Check your API Key or network.'}`);
        btnElement.disabled = false;
        btnElement.textContent = 'Summarize';
      }
    });
  }

  function renderHighlights(highlights) {
    listElement.innerHTML = '';

    if (highlights.length === 0) {
      emptyStateElement.style.display = 'block';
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

      const metaDiv = document.createElement('div');
      metaDiv.className = 'highlight-meta';

      const urlA = document.createElement('a');
      urlA.className = 'highlight-url';
      urlA.href = item.url;
      urlA.target = '_blank';
      urlA.textContent = item.title || item.url;
      urlA.title = item.url;

      const dateSpan = document.createElement('span');
      dateSpan.textContent = new Date(item.timestamp).toLocaleDateString();

      metaDiv.appendChild(urlA);
      metaDiv.appendChild(dateSpan);

      const actionsDiv = document.createElement('div');
      actionsDiv.className = 'action-buttons';

      const summarizeBtn = document.createElement('button');
      summarizeBtn.className = 'summarize-btn';
      summarizeBtn.textContent = 'Summarize';

      const summaryDiv = document.createElement('div');
      summaryDiv.className = 'summary-text';

      summarizeBtn.addEventListener('click', () => {
        summarizeHighlight(item.text, summarizeBtn, summaryDiv);
      });

      const deleteBtn = document.createElement('button');
      deleteBtn.className = 'delete-btn';
      deleteBtn.textContent = 'Delete';
      deleteBtn.addEventListener('click', () => {
        deleteHighlight(item.id);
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
      renderHighlights(result.highlights || []);
    });
  }

  function deleteHighlight(id) {
    chrome.storage.local.get(['highlights'], (result) => {
      let highlights = result.highlights || [];
      highlights = highlights.filter(h => h.id !== id);
      chrome.storage.local.set({ highlights: highlights }, () => {
        renderHighlights(highlights);
      });
    });
  }

  loadHighlights();
});
