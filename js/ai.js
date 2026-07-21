/**
 * ANTIPHASE TECHNOLOGIES — AI Preview Simulator
 * Simulates a real-time console boot sequence and typing effect
 * for the mock chat assistant container.
 */

(function () {
  'use strict';

  const chatBody = document.getElementById('ai-chat-body');
  if (!chatBody) return;

  // Clear initial fallback SEO HTML
  chatBody.innerHTML = '';

  // ─── Helpers ────────────────────────────────────
  function createSystemLine(text) {
    const el = document.createElement('div');
    el.style.fontFamily = 'var(--font-mono)';
    el.style.fontSize = 'var(--text-xs)';
    el.style.color = 'var(--color-text-muted)';
    el.style.marginBottom = 'var(--space-2)';
    el.style.opacity = '0';
    el.style.transition = 'opacity 300ms var(--ease-in-out)';
    el.textContent = text;
    chatBody.appendChild(el);
    // Trigger paint + animate
    setTimeout(() => el.style.opacity = '1', 50);
    scrollToBottom();
  }

  function createUserBubble(text) {
    const el = document.createElement('div');
    el.className = 'ai-bubble ai-bubble--user';
    el.style.marginBottom = 'var(--space-2)';
    el.textContent = text;
    chatBody.appendChild(el);
    scrollToBottom();
  }

  function createAIBubble() {
    const el = document.createElement('div');
    el.className = 'ai-bubble ai-bubble--ai';
    el.style.marginBottom = 'var(--space-2)';
    chatBody.appendChild(el);
    return el;
  }

  function scrollToBottom() {
    chatBody.scrollTop = chatBody.scrollHeight;
  }

  // Typist utility
  function typeMessage(element, text, speed = 15, callback) {
    let index = 0;
    const interval = setInterval(function () {
      if (index < text.length) {
        element.textContent += text.charAt(index);
        index++;
        scrollToBottom();
      } else {
        clearInterval(interval);
        if (callback) callback();
      }
    }, speed);
  }

  // ─── Animation Timeline ──────────────────────────
  setTimeout(() => {
    createSystemLine('> INITIALIZING SECURE HANDSHAKE PROTOCOL...');
  }, 500);

  setTimeout(() => {
    createSystemLine('> NODE CONNECTED. CREDENTIALS ENCRYPTED.');
  }, 1300);

  setTimeout(() => {
    createUserBubble('What services does Antiphase offer?');
  }, 2200);

  setTimeout(() => {
    // Create AI bubble and display typing dots
    const aiBubble = createAIBubble();
    aiBubble.textContent = '...';

    // Wait a brief simulated latency, then type full answer
    setTimeout(() => {
      aiBubble.textContent = '';
      const fullAnswer = 'Antiphase Technologies offers custom AI software, web and mobile applications, business automation systems, and digital infrastructure — as well as brand and creative services through Antiphase Studios.';
      typeMessage(aiBubble, fullAnswer, 15);
    }, 1000);

  }, 3200);

})();

