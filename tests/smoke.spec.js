const fs = require('fs');
const path = require('path');
const assert = require('assert');

function load(file) {
  return fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
}

function countMatches(text, pattern) {
  return (text.match(pattern) || []).length;
}

(function run() {
  const html = load('index.html');

  assert(html.includes('id="hero"'), 'hero 섹션이 필요합니다.');
  assert(html.includes('id="problem-solution"'), 'problem-solution 섹션이 필요합니다.');
  assert(html.includes('id="curriculum"'), 'curriculum 섹션이 필요합니다.');
  assert(html.includes('id="results"'), 'results 섹션이 필요합니다.');
  assert(html.includes('id="faq"'), 'faq 섹션이 필요합니다.');
  assert(html.includes('id="final-cta"'), 'final-cta 섹션이 필요합니다.');

  const ctaCount = countMatches(html, /data-cta-location=/g);
  assert(ctaCount >= 3, 'CTA는 최소 3개(상단/중간/하단) 필요합니다.');

  const hrefs = [...html.matchAll(/<a\b[^>]*>/g)]
    .map((m) => m[0])
    .map((tag) => {
      const location = tag.match(/\bdata-cta-location="([^"]+)"/)?.[1];
      const href = tag.match(/\bhref="([^"]+)"/)?.[1];
      return location && href ? { location, href } : null;
    })
    .filter(Boolean);

  assert(hrefs.length >= 3, 'CTA 3개 이상이 필요합니다.');
  const uniqueHrefs = [...new Set(hrefs.map((x) => x.href))];
  assert(uniqueHrefs.length === 1, '모든 CTA는 동일 상담 링크를 사용해야 합니다.');

  const locations = new Set(hrefs.map((x) => x.location));
  ['top', 'mid', 'final'].forEach((location) => {
    assert(locations.has(location), `CTA 위치 ${location}이(가) 필요합니다.`);
  });

  assert(html.includes('data-faq-question'), 'FAQ 질문 토글 버튼이 필요합니다.');
  assert(html.includes('data-event="faq_expand"'), 'FAQ 이벤트 식별자가 필요합니다.');

  const js = load('main.js');
  assert(js.includes('trackEvent('), '이벤트 추적 함수가 필요합니다.');
  assert(js.includes('top_cta_click'), 'CTA 이벤트명(top_cta_click)이 필요합니다.');
  assert(js.includes('hero_cta_click'), 'CTA 이벤트명(hero_cta_click)이 필요합니다.');
  assert(js.includes('mid_cta_click'), 'CTA 이벤트명(mid_cta_click)이 필요합니다.');
  assert(js.includes('final_cta_click'), 'CTA 이벤트명(final_cta_click)이 필요합니다.');
  assert(js.includes('button.dataset.event'), 'FAQ 이벤트명은 버튼 dataset.event를 우선 사용해야 합니다.');
  assert(js.includes('faq_expand'), 'FAQ 이벤트명(faq_expand) 기본값이 필요합니다.');

  const css = load('styles.css');
  assert(css.includes('@media (max-width: 768px)'), '모바일 미디어 쿼리가 필요합니다.');
  assert(css.includes(':focus-visible'), '키보드 포커스 스타일이 필요합니다.');
  assert(html.includes('backup-contact'), '백업 연락 수단 노출이 필요합니다.');

  console.log('smoke: baseline structure checks passed');
})();
