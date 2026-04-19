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

  const hrefs = [...html.matchAll(/data-cta-location="([^"]+)"[^>]*href="([^"]+)"/g)].map((m) => ({
    location: m[1],
    href: m[2],
  }));

  assert(hrefs.length >= 3, 'CTA 3개 이상이 필요합니다.');
  const uniqueHrefs = [...new Set(hrefs.map((x) => x.href))];
  assert(uniqueHrefs.length === 1, '모든 CTA는 동일 상담 링크를 사용해야 합니다.');
  assert(hrefs.some((x) => x.location === 'mid'), '중간 CTA(data-cta-location="mid")가 필요합니다.');
  assert(hrefs.some((x) => x.location === 'final'), '하단 CTA(data-cta-location="final")가 필요합니다.');

  console.log('smoke: baseline structure checks passed');
})();
