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

  console.log('smoke: baseline structure checks passed');
})();
