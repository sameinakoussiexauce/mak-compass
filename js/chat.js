/**
 * Mak Compass — Ask Gemini Orientation Chat
 * Calls /.netlify/functions/gemini with a 12s timeout and falls back
 * to offline demo answers from data/data.json when available.
 */

(function initChat() {
  const REQUEST_TIMEOUT_MS = 12000;
  const MAX_LENGTH = 3000;

  let fallbackAnswers = null;
  let isBusy = false;

  const prefersReducedMotion = () =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function getRefs() {
    return {
      form: document.getElementById('chat-form'),
      input: document.getElementById('chat-input'),
      submitBtn: document.getElementById('chat-submit'),
      feedback: document.getElementById('chat-form-feedback'),
      history: document.getElementById('chat-history'),
      chips: Array.from(document.querySelectorAll('.chat-chip'))
    };
  }

  async function loadFallbackAnswers() {
    if (fallbackAnswers) return fallbackAnswers;
    try {
      const response = await fetch('data/data.json');
      if (!response.ok) return null;
      const data = await response.json();
      if (data && data.fallbackAnswers && typeof data.fallbackAnswers === 'object') {
        fallbackAnswers = data.fallbackAnswers;
      }
    } catch (error) {
      console.warn('Could not preload offline fallback answers:', error);
    }
    return fallbackAnswers;
  }

  function findFallbackAnswer(message) {
    if (!fallbackAnswers) return null;
    const trimmed = message.trim();
    if (Object.prototype.hasOwnProperty.call(fallbackAnswers, trimmed)) {
      return fallbackAnswers[trimmed];
    }

    const lower = trimmed.toLowerCase();
    const matchedKey = Object.keys(fallbackAnswers).find(
      (key) => key.trim().toLowerCase() === lower
    );
    return matchedKey ? fallbackAnswers[matchedKey] : null;
  }

  function setLoadingState(refs, loading) {
    isBusy = loading;
    if (refs.submitBtn) refs.submitBtn.disabled = loading;
    refs.chips.forEach((chip) => {
      chip.disabled = loading;
    });
  }

  function clearFeedback(refs) {
    if (refs.input) refs.input.removeAttribute('aria-invalid');
    if (refs.feedback) {
      refs.feedback.textContent = '';
      refs.feedback.hidden = true;
    }
  }

  function showFeedback(refs, text) {
    if (refs.input) {
      refs.input.setAttribute('aria-invalid', 'true');
      refs.input.focus();
    }
    if (refs.feedback) {
      refs.feedback.textContent = text;
      refs.feedback.hidden = false;
    }
  }

  function animateBubbleIn(el) {
    if (!el || prefersReducedMotion() || typeof window.gsap === 'undefined') {
      return;
    }
    window.gsap.fromTo(
      el,
      { y: 12, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.35, ease: 'power2.out', clearProps: 'transform' }
    );
  }

  function appendUserBubble(refs, message) {
    const bubble = document.createElement('div');
    bubble.className = 'chat-bubble chat-bubble--user';

    const textEl = document.createElement('p');
    textEl.className = 'chat-bubble__text';
    textEl.textContent = message;

    bubble.appendChild(textEl);
    refs.history.appendChild(bubble);
    animateBubbleIn(bubble);
    return bubble;
  }

  function createLoadingDots() {
    const wrapper = document.createElement('div');
    wrapper.className = 'chat-dots';
    wrapper.setAttribute('role', 'status');
    wrapper.setAttribute('aria-label', 'Mak Compass is thinking');

    for (let i = 0; i < 3; i += 1) {
      const dot = document.createElement('span');
      dot.className = 'chat-dots__dot';
      wrapper.appendChild(dot);
    }

    return wrapper;
  }

  function appendAssistantLoadingBubble(refs) {
    const bubble = document.createElement('div');
    bubble.className = 'chat-bubble chat-bubble--assistant';
    bubble.appendChild(createLoadingDots());
    refs.history.appendChild(bubble);
    animateBubbleIn(bubble);
    return bubble;
  }

  function typeRevealText(textEl, fullText, onDone) {
    if (prefersReducedMotion()) {
      textEl.textContent = fullText;
      if (onDone) onDone();
      return;
    }

    let index = 0;
    const stepSize = Math.max(2, Math.ceil(fullText.length / 75));

    function tick() {
      index = Math.min(fullText.length, index + stepSize);
      textEl.textContent = fullText.slice(0, index);

      if (index < fullText.length) {
        window.setTimeout(tick, 18);
      } else if (onDone) {
        onDone();
      }
    }

    tick();
  }

  function renderAnswerInBubble(bubble, replyText, isOfflineDemo) {
    bubble.className = 'chat-bubble chat-bubble--assistant';
    bubble.innerHTML = '';

    const textEl = document.createElement('p');
    textEl.className = 'chat-bubble__text';
    bubble.appendChild(textEl);

    typeRevealText(textEl, replyText, () => {
      if (isOfflineDemo) {
        const tag = document.createElement('span');
        tag.className = 'chat-bubble__tag';
        tag.textContent = 'Offline demo answer';
        bubble.appendChild(tag);
      }
    });
  }

  function renderErrorInBubble(refs, bubble, originalMessage) {
    bubble.className = 'chat-bubble chat-bubble--error';
    bubble.innerHTML = '';

    const textEl = document.createElement('p');
    textEl.className = 'chat-bubble__text';
    textEl.textContent =
      'Sorry, I could not reach the assistant right now. Please check your connection and try again.';

    const retryBtn = document.createElement('button');
    retryBtn.type = 'button';
    retryBtn.className = 'btn btn--secondary chat-retry-btn';
    retryBtn.textContent = 'Try again';

    retryBtn.addEventListener('click', () => {
      if (isBusy) return;
      bubble.className = 'chat-bubble chat-bubble--assistant';
      bubble.innerHTML = '';
      bubble.appendChild(createLoadingDots());
      requestExplanation(refs, originalMessage, bubble);
    });

    bubble.appendChild(textEl);
    bubble.appendChild(retryBtn);
  }

  async function requestExplanation(refs, message, targetBubble) {
    setLoadingState(refs, true);

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const response = await fetch('/.netlify/functions/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message }),
        signal: controller.signal
      });

      window.clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`Request failed (${response.status})`);
      }

      const data = await response.json();
      if (!data || typeof data.reply !== 'string' || !data.reply.trim()) {
        throw new Error('Empty reply from assistant');
      }

      renderAnswerInBubble(targetBubble, data.reply.trim(), false);
    } catch (error) {
      window.clearTimeout(timeoutId);
      await loadFallbackAnswers();

      const offlineReply = findFallbackAnswer(message);
      if (offlineReply) {
        renderAnswerInBubble(targetBubble, offlineReply, true);
      } else {
        renderErrorInBubble(refs, targetBubble, message);
      }
    } finally {
      setLoadingState(refs, false);
    }
  }

  function setupChat() {
    const refs = getRefs();
    if (!refs.form || !refs.input || !refs.history) return;

    loadFallbackAnswers();

    refs.chips.forEach((chip) => {
      chip.addEventListener('click', () => {
        if (isBusy) return;
        const question = chip.getAttribute('data-question') || chip.textContent.trim();
        clearFeedback(refs);
        refs.input.value = question;
        refs.input.focus();
      });
    });

    refs.input.addEventListener('input', () => {
      clearFeedback(refs);
    });

    refs.form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (isBusy) return;

      clearFeedback(refs);
      const message = refs.input.value.trim();

      if (!message) {
        showFeedback(refs, 'Please type or paste a question from orientation first.');
        return;
      }

      if (message.length > MAX_LENGTH) {
        showFeedback(refs, `Please keep your question under ${MAX_LENGTH} characters.`);
        return;
      }

      refs.input.value = '';
      appendUserBubble(refs, message);
      const loadingBubble = appendAssistantLoadingBubble(refs);
      requestExplanation(refs, message, loadingBubble);
    });
  }

  document.addEventListener('DOMContentLoaded', setupChat);
})();
