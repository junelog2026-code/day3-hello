const fs = require('fs');
const path = require('path');
const assert = require('assert');

function load(file) {
  return fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
}

function countMatches(text, pattern) {
  return (text.match(pattern) || []).length;
}

function normalizeConsultationHref(value) {
  const trimmed = value.trim();
  return /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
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
  const normalizedHrefs = hrefs.map((x) => normalizeConsultationHref(x.href));
  const uniqueHrefs = [...new Set(normalizedHrefs)];
  assert(uniqueHrefs.length === 1, '모든 CTA는 동일 상담 링크를 사용해야 합니다.');
  assert(uniqueHrefs[0] === 'https://test.co.kr', '모든 CTA href는 https://test.co.kr 이어야 합니다.');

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

  assert(html.includes('class="hero-eyebrow"'), 'hero-eyebrow 클래스 기반 셀렉터가 필요합니다.');
  assert(html.includes('class="section-description hero-description"'), 'hero 설명은 클래스 기반으로 지정되어야 합니다.');

  const panelSurfaceCount = countMatches(html, /class="[^"]*\bpanel-surface\b[^"]*"/g);
  assert(panelSurfaceCount >= 6, '각 주요 섹션은 panel-surface 클래스를 사용해야 합니다.');
  assert(html.includes('panel-surface-muted'), '강조 패널은 panel-surface-muted 클래스를 사용해야 합니다.');

  const css = load('styles.css');
  assert(css.includes('.hero-eyebrow'), 'hero eyebrow 클래스 스타일이 필요합니다.');
  assert(css.includes('.section-description'), 'section-description 공통 스타일이 필요합니다.');
  assert(!css.includes('#hero p:first-child'), 'hero nth 기반 셀렉터를 제거해야 합니다.');
  assert(!css.includes('#hero p:nth-of-type(2)'), 'hero paragraph nth 셀렉터를 제거해야 합니다.');
  assert(css.includes('.panel-surface'), 'panel-surface 클래스 스타일이 필요합니다.');
  assert(!css.includes('#problem-solution .container'), 'ID 기반 패널 체인을 제거해야 합니다.');
  assert(css.includes('@media (max-width: 768px)'), '모바일 미디어 쿼리가 필요합니다.');
  assert(css.includes('a:focus-visible'), '링크 focus-visible 스타일이 필요합니다.');
  assert(css.includes('button:focus-visible'), '버튼 focus-visible 스타일이 필요합니다.');
  assert(css.includes('[tabindex]:not([tabindex="-1"]):focus-visible'), '일반 인터랙티브 요소 focus-visible 스타일이 필요합니다.');
  assert(html.includes('backup-contact'), '백업 연락 수단 노출이 필요합니다.');
  const backupContactText = html.match(/<p class="backup-contact">([\s\S]*?)<\/p>/)?.[1] || '';
  const backupEmail = backupContactText.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0];
  assert(backupEmail === 'backup@example.com', '백업 이메일은 backup@example.com 이어야 합니다.');
  assert(!html.includes('your-email@example.com'), '백업 이메일 placeholder를 실제 값으로 교체해야 합니다.');
  assert(!html.includes('https://pf.kakao.com/'), '상담 링크 placeholder를 실제 채널 링크로 교체해야 합니다.');

  console.log('smoke: baseline structure checks passed');
})();
