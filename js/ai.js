/**
 * ANTIPHASE TECHNOLOGIES — AI Chat Client
 *
 * Premium AI Chat Interface functionality.
 */

(function () {
  'use strict';

  // ─── DOM References ───────────────────────────────────
  const chatBody = document.getElementById('ai-chat-body');
  const chatScroll = document.getElementById('ai-chat-scroll');
  const emptyState = document.getElementById('ai-empty-state');
  const inputEl = document.getElementById('ai-input');
  const sendBtn = document.getElementById('ai-send-btn');
  const suggestionBtns = document.querySelectorAll('.ai-suggestion-btn');

  if (!chatBody || !inputEl || !sendBtn) return;

  // ─── State ────────────────────────────────────────────
  const MAX_LENGTH = 2000;
  let isLoading = false;
  let isFirstMessage = true;

  // ─── Initialization ───────────────────────────────────
  // Setup auto-resize for textarea
  inputEl.addEventListener('input', function() {
    this.style.height = 'auto';
    this.style.height = (this.scrollHeight) + 'px';
    
    // Enable/disable send button
    if (this.value.trim().length > 0 && !isLoading) {
      sendBtn.removeAttribute('disabled');
    } else {
      sendBtn.setAttribute('disabled', 'true');
    }
  });

  // ─── Event Listeners ─────────────────────────────────
  sendBtn.addEventListener('click', handleSubmit);

  inputEl.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  });

  suggestionBtns.forEach(btn => {
    btn.addEventListener('click', function() {
      const prompt = this.getAttribute('data-prompt');
      if (prompt && !isLoading) {
        inputEl.value = prompt;
        handleSubmit();
      }
    });
  });

  // ─── Submit Handler ───────────────────────────────────
  function handleSubmit() {
    if (isLoading) return;

    const message = inputEl.value.trim();

    if (message.length === 0) return;

    if (message.length > MAX_LENGTH) {
      addErrorMessage('Your message is too long. Please keep it under ' + MAX_LENGTH + ' characters.');
      return;
    }

    if (isFirstMessage) {
      emptyState.style.display = 'none';
      isFirstMessage = false;
    }

    // Show user message
    addUserMessage(message);

    // Reset input
    inputEl.value = '';
    inputEl.style.height = 'auto';
    sendBtn.setAttribute('disabled', 'true');

    // Send to API
    sendMessage(message);
  }

  // ─── API Call ─────────────────────────────────────────
  async function sendMessage(message) {
    setLoading(true);

    const loadingBubble = addLoadingBubble();

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: message }),
      });

      removeElement(loadingBubble);

      if (!response.ok) {
        let data;
        try {
          data = await response.json();
        } catch (_e) {
          data = null;
        }
        const errorMsg = (data && data.error) ? data.error : 'Something went wrong. Please try again.';
        addErrorMessage(errorMsg);
        return;
      }

      const result = await response.json();

      if (result.success && result.answer) {
        addAssistantMessage(result.answer, result.sources || []);
      } else {
        addErrorMessage(result.error || 'The assistant could not generate a response. Please try again.');
      }

    } catch (_err) {
      removeElement(loadingBubble);
      addErrorMessage('Unable to reach the AI assistant. Please check your connection and try again.');
    } finally {
      setLoading(false);
    }
  }

  // ─── Message Rendering ────────────────────────────────

  function addUserMessage(text) {
    const el = document.createElement('div');
    el.className = 'ai-message-group';
    
    const bubble = document.createElement('div');
    bubble.className = 'ai-bubble ai-bubble--user';
    bubble.textContent = text;
    
    el.appendChild(bubble);
    chatBody.appendChild(el);
    scrollToBottom();
  }

  function addAssistantMessage(text, sources) {
    const wrapper = document.createElement('div');
    wrapper.className = 'ai-message-group';

    const bubble = document.createElement('div');
    bubble.className = 'ai-bubble ai-bubble--ai';
    
    const content = document.createElement('div');
    content.className = 'ai-bubble-content';
    content.innerHTML = parseMarkdown(text);
    
    bubble.appendChild(content);
    wrapper.appendChild(bubble);

    if (sources && sources.length > 0) {
      const sourcesEl = document.createElement('div');
      sourcesEl.className = 'ai-sources';

      const label = document.createElement('span');
      label.className = 'ai-sources__label';
      label.textContent = 'Sources: ';
      sourcesEl.appendChild(label);

      sources.forEach(function (source) {
        const tag = document.createElement('span');
        tag.className = 'ai-sources__tag';
        tag.textContent = source;
        sourcesEl.appendChild(tag);
      });

      wrapper.appendChild(sourcesEl);
    }

    chatBody.appendChild(wrapper);
    scrollToBottom();
  }

  function addErrorMessage(text) {
    const wrapper = document.createElement('div');
    wrapper.className = 'ai-message-group';
    
    const bubble = document.createElement('div');
    bubble.className = 'ai-bubble ai-bubble--ai ai-bubble--error';
    
    const content = document.createElement('div');
    content.className = 'ai-bubble-content';
    content.textContent = text;

    bubble.appendChild(content);
    wrapper.appendChild(bubble);
    
    chatBody.appendChild(wrapper);
    scrollToBottom();
  }

  function addLoadingBubble() {
    const wrapper = document.createElement('div');
    wrapper.className = 'ai-message-group';

    const bubble = document.createElement('div');
    bubble.className = 'ai-bubble ai-bubble--ai ai-bubble--loading';
    
    const content = document.createElement('div');
    content.className = 'ai-bubble-content';
    
    const pulse = document.createElement('div');
    pulse.className = 'ai-loading-pulse';
    
    content.appendChild(pulse);
    bubble.appendChild(content);
    wrapper.appendChild(bubble);
    
    chatBody.appendChild(wrapper);
    scrollToBottom();
    return wrapper;
  }

  // ─── Markdown Parser (Vanilla JS) ─────────────────────
  
  function escapeHTML(str) {
    return str.replace(/[&<>"']/g, function(match) {
      const escape = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      };
      return escape[match];
    });
  }

  function parseMarkdown(text) {
    // 1. Escape HTML first to prevent XSS
    let html = escapeHTML(text);

    // 2. Code blocks (```code```)
    html = html.replace(/```([\s\S]*?)```/g, function(match, code) {
      return '<pre><code>' + code.trim() + '</code></pre>';
    });

    // 3. Inline code (`code`)
    html = html.replace(/`([^`]+)`/g, '<code>$1</code>');

    // 4. Bold (**text**)
    html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');

    // 5. Italic (*text* or _text_)
    html = html.replace(/\*([^*]+)\*/g, '<em>$1</em>');
    html = html.replace(/_([^_]+)_/g, '<em>$1</em>');

    // 6. Lists
    // Unordered lists (- item)
    html = html.replace(/(?:^|\n)- (.+)/g, '<ul><li>$1</li></ul>');
    // Combine adjacent ul lists
    html = html.replace(/<\/ul>\n*<ul>/g, '');

    // Ordered lists (1. item)
    html = html.replace(/(?:^|\n)\d+\. (.+)/g, '<ol><li>$1</li></ol>');
    html = html.replace(/<\/ol>\n*<ol>/g, '');

    // 7. Paragraphs
    // Split by double newline, wrap in <p>
    html = html.split(/\n\n+/).map(p => {
      if (p.startsWith('<pre') || p.startsWith('<ul') || p.startsWith('<ol')) {
        return p;
      }
      return '<p>' + p.replace(/\n/g, '<br>') + '</p>';
    }).join('');

    return html;
  }

  // ─── Helpers ──────────────────────────────────────────

  function scrollToBottom() {
    // Smooth scroll for modern feel
    chatScroll.scrollTo({
      top: chatScroll.scrollHeight,
      behavior: 'smooth'
    });
  }

  function setLoading(loading) {
    isLoading = loading;
    inputEl.disabled = loading;
    
    if (loading) {
      sendBtn.setAttribute('disabled', 'true');
    } else {
      if (inputEl.value.trim().length > 0) {
        sendBtn.removeAttribute('disabled');
      }
      inputEl.focus();
    }
  }

  function removeElement(el) {
    if (el && el.parentNode) {
      el.parentNode.removeChild(el);
    }
  }

})();
