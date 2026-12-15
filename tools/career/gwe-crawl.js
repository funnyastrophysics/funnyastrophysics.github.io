// 강원도교육청 고교학점제 지원센터 진로학업설계 가이드(hscredit.gwe.go.kr, 화면 주소 part2.cmhcmh79.synology.me)에서 계열별 학과의 관련 세부학과·권장 도서·진로 탐색 활동을 모음. 2초 간격(교육청 서버 부담 줄이기)
//   node tools/career/gwe-crawl.js   (작업 공간 인터넷 허용 목록에 part2.cmhcmh79.synology.me 필요) → career/gwe-guide.json
//   그다음 python3 tools/career/gwe-merge.py career/gwe-guide.json → career/majors.json에 books·related 합침
const { chromium } = require('playwright'); const fs = require('fs');
const OUT = 'career/gwe-guide.json', BASE = 'https://part2.cmhcmh79.synology.me';
const HEAD = ['관련 세부학과', '학과 개요', '흥미와 적성', '관련 과목', '진로 탐색 활동', '졸업 후 진출 분야', '권장 도서'];
function parse(t) { const i = t.indexOf('학과 안내'); if (i < 0) return null; const s = t.slice(i).split('\n').map(x => x.trim()).filter(Boolean); const o = {}; let cur = null;
  for (const line of s) { if (HEAD.includes(line)) { cur = line; o[cur] = []; continue; } if (/^🖨️|^프린트$|^🧾|^다운로드$/.test(line)) { cur = null; continue; } if (cur) o[cur].push(line); } return o; }
(async () => { const out = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT)) : []; const done = new Set(out.map(x => x.url));
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1200, height: 900 } })).newPage();
  for (let d = 1; d <= 7; d++) {
    await p.goto(BASE + '/dept/' + d + '_1', { waitUntil: 'networkidle', timeout: 60000 }); await p.waitForTimeout(2000);
    const domain = (await p.evaluate(() => document.body.innerText.split('\n').map(x => x.trim()).filter(Boolean)[1] || ''));
    const names = await p.$$eval('button', e => [...new Set(e.map(x => x.textContent.trim()).filter(t => /(과|부|학|전공)$/.test(t) && t.length < 30))]);
    console.log('계열', d, domain, names.length);
    for (const name of names) {
      try { await p.click(`button:text-is("${name.replace(/"/g, '\\"')}")`, { timeout: 15000 }); await p.waitForLoadState('networkidle'); await p.waitForTimeout(2000); } catch (e) { console.log('못 누름', name); continue; }
      const url = p.url().replace(BASE, ''); if (done.has(url)) continue;
      const o = parse(await p.evaluate(() => document.body.innerText)); if (!o) { console.log('내용 없음', name); continue; }
      out.push({ domain, name, url, sub: (o['관련 세부학과'] || []).join(' ').split(/\s*,\s*/).filter(Boolean), books: o['권장 도서'] || [], acts: o['진로 탐색 활동'] || [] }); done.add(url);
      fs.writeFileSync(OUT, JSON.stringify(out, null, 1));
    }
  }
  console.log('모은 학과', out.length); await b.close(); })();
