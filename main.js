window.dataLayer = window.dataLayer || [];

function gtag() {
  window.dataLayer.push(arguments);
}

function trackEvent(eventName, params = {}) {
  gtag('event', eventName, params);
}

function eventNameByCtaLocation(location) {
  const eventMap = {
    top: 'top_cta_click',
    hero: 'hero_cta_click',
    mid: 'mid_cta_click',
    final: 'final_cta_click',
  };

  return eventMap[location] || 'cta_click';
}

document.querySelectorAll('[data-cta-location]').forEach((link) => {
  link.addEventListener('click', () => {
    const location = link.dataset.ctaLocation;

    trackEvent(eventNameByCtaLocation(location), {
      cta_location: location,
      channel: 'kakao_or_chat',
    });
  });
});

document.querySelectorAll('[data-faq-question]').forEach((button) => {
  button.addEventListener('click', () => {
    const expanded = button.getAttribute('aria-expanded') === 'true';
    const faqItem = button.closest('.faq-item');
    const answer = faqItem?.querySelector('.faq-answer');
    const nextExpanded = !expanded;
    const eventName = button.dataset.event || 'faq_expand';

    button.setAttribute('aria-expanded', String(nextExpanded));

    if (answer) {
      answer.hidden = !nextExpanded;
    }

    trackEvent(eventName, {
      question: button.textContent.trim(),
      expanded: nextExpanded,
    });
  });
});
