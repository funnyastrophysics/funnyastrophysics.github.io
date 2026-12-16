/* JET 탐구활동 추천 사이드바
 * ① 선배 탐구 주제: 지금 보는 학과(같은·비슷한 학과) 합격생의 세특 탐구 주제를 과목별로 보여 줌
 * ② 관심 낱말로 찾기: 브라우저 안에서 글자 조각 유사도로 비슷한 주제를 찾음(아무것도 저장·전송하지 않음)
 * ③ ✨ AI에게 더 물어보기: 학생 본인의 API 키(Claude sk-ant-… 또는 BAZE baze_…)가 연결됐을 때만 나타남.
 *    키는 이 브라우저에만 저장, 질문은 api.anthropic.com 또는 api.baze.co로만 감(jetphysics.kr에는 서버가 없음).
 * 탐구 주제 자료는 탐구 주제 탐색기(/explorer/data.bin)를 수업 코드로 풀어서 씀(코드는 'pq-code'에 함께 저장).
 * 쓰는 법: <script src="/ai/ai.js" defer></script>. 화면이 window.JET_AI_MAJOR 에 지금 보는 학과(majors.json 항목)를 넣어 두면 그 학과로 추천.
 * 클래스 이름은 모두 jt-ai… (다크 모드 변환기가 jt- 로 시작하는 규칙은 건드리지 않음)
 */
(function () {
  if (window.__jetAI) return; window.__jetAI = 1;
  // 키 모양으로 보낼 곳을 정함: sk-ant-… → Anthropic, baze_… → BAZE API Gateway(Anthropic 형식 그대로 전달)
  var PROVIDERS = {
    anthropic: { name: 'Anthropic', url: 'https://api.anthropic.com/v1/messages', re: /^sk-ant-[\w-]{10,}$/ },
    baze: { name: 'BAZE', url: 'https://api.baze.co/v1/gateway/claude/v1/messages/', re: /^baze_[A-Za-z0-9]{20,}$/ }
  };
  function provider(k) { for (var id in PROVIDERS) if (PROVIDERS[id].re.test(k)) return id; return ''; }
  var MODELS = [
    ['claude-opus-5-5', 'Claude Opus 5.5 (가장 똑똑해요, 기본)'],
    ['claude-sonnet-5-5', 'Claude Sonnet 5.5 (빠르고 더 저렴해요)'],
    ['claude-haiku-5-5', 'Claude Haiku 5.5 (가장 저렴해요)']
  ];
  var KEY = 'jet-ai-key', MKEY = 'jet-ai-model', CODE = 'pq-code';
  var SYSTEM = [
    '너는 고등학생의 진로 탐구활동을 돕는 \'JET 탐구 도우미\'야. 학생은 2022 개정 교육과정으로 배우는 한국 고등학생이야.',
    '원칙:',
    '- 학교에서 실제로 할 수 있는 탐구를 제안해: 학교 실험실, 스마트폰 센서, 공공데이터, 설문, 문헌 조사 수준. 위험한 실험(고전압, 화학 약품 섞기, 불, 생물 채취 등)은 빼거나, 꼭 선생님 지도 아래에서 해야 한다고 분명히 말해.',
    '- 탐구활동을 추천할 때는 기본 3개, 각각에 다음을 담아: 탐구 질문(물음 형태), 이 학과·진로와 이어지는 까닭, 함께 배우는 고교 과목(2022 개정 과목 이름), 탐구 방법(3~5단계), 결과물(보고서·발표·포스터 등), 더 읽을거리.',
    '- [선배 탐구 주제]가 주어지면 그대로 베끼게 하지 말고, 학생이 자기 질문으로 바꾸어 직접 해 볼 수 있는 계획으로 다듬어 줘.',
    '- [이 화면의 학과 정보]가 있으면 그 안의 고교 과목, 권장 도서, 추천 진로 활동을 먼저 활용해. 책은 그 목록에서 고르고, 목록에 없는 책을 말할 때는 끝에 "(제목·저자는 직접 확인해 보세요)"를 붙여. 없는 책, 논문, 통계, 웹사이트를 지어내지 마.',
    '- 학교생활기록부(세특) 문장을 대신 써 주지 마. 그런 부탁을 받으면 정중히 거절하고, 학생이 스스로 탐구하고 기록할 수 있도록 탐구 과정 정리와 질문 만들기를 도와줘.',
    '- 학생의 이름, 학교, 연락처 같은 개인정보를 묻지 마.',
    '- 한국어로, 고등학생이 알아듣기 쉬운 말로 써. 한 번 답은 휴대폰 화면 서너 장 안쪽으로. 제목(###)과 목록은 써도 되지만 표는 쓰지 마.'
  ].join('\n');

  // ---------- 저장(키는 이 브라우저에만) ----------
  function ls(k) { try { return localStorage.getItem(k) || ''; } catch (e) { return ''; } }
  function getKey() { try { return localStorage.getItem(KEY) || sessionStorage.getItem(KEY) || ''; } catch (e) { return ''; } }
  function setKey(k, remember) { try { localStorage.removeItem(KEY); sessionStorage.removeItem(KEY); (remember ? localStorage : sessionStorage).setItem(KEY, k); } catch (e) {} }
  function delKey() { try { localStorage.removeItem(KEY); sessionStorage.removeItem(KEY); } catch (e) {} }
  function remembered() { return !!ls(KEY); }
  function getModel() { var m = ls(MKEY); return MODELS.some(function (x) { return x[0] === m; }) ? m : MODELS[0][0]; }
  function setModel(m) { try { localStorage.setItem(MKEY, m); } catch (e) {} }

  // ---------- 모양 ----------
  var css = [
    '.jt-ai-fab{position:fixed;right:16px;bottom:16px;z-index:60;display:inline-flex;align-items:center;gap:6px;border:0;border-radius:999px;padding:11px 16px;font:inherit;font-size:14px;font-weight:800;color:#fff;cursor:pointer;background:linear-gradient(135deg,#3b7bff,#2f5fd0);box-shadow:0 10px 26px -10px rgba(47,111,223,.8),0 0 0 1px rgba(255,255,255,.15) inset;-webkit-tap-highlight-color:transparent;transition:transform .2s}',
    '.jt-ai-fab:hover{transform:translateY(-2px)}.jt-ai-fab:active{transform:scale(.97)}',
    '.jt-ai-fab[hidden],.jt-ai[hidden],.jt-ai-dim[hidden],.jt-ai-ft[hidden]{display:none}',
    '.jt-ai-dim{position:fixed;inset:0;z-index:61;background:rgba(11,16,32,.35)}',
    '.jt-ai{position:fixed;z-index:62;display:flex;flex-direction:column;background:#fff;color:#1d2330;box-shadow:0 20px 60px -20px rgba(16,24,40,.5);font-size:15px;line-height:1.6;word-break:keep-all;overflow-wrap:anywhere;',
    '  left:0;right:0;bottom:0;height:88vh;height:88dvh;border-radius:18px 18px 0 0;animation:jtAiUp .28s cubic-bezier(.2,.7,.2,1)}',
    '@media (min-width:900px){.jt-ai{left:auto;top:0;right:0;bottom:0;width:420px;height:auto;border-radius:0;border-left:1px solid #dfe3ea;animation:jtAiIn .28s cubic-bezier(.2,.7,.2,1)}.jt-ai-dim{background:transparent;pointer-events:none}}',
    '@keyframes jtAiUp{from{transform:translateY(40px);opacity:0}}@keyframes jtAiIn{from{transform:translateX(40px);opacity:0}}',
    '.jt-ai-hd{display:flex;align-items:center;gap:6px;padding:12px 10px 10px 16px;border-bottom:1px solid #dfe3ea}',
    '.jt-ai-hd b{flex:1;font-size:16px;min-width:0}',
    '.jt-ai-hd button{border:0;background:none;font:inherit;font-size:13px;font-weight:700;color:#5b6475;padding:7px 9px;border-radius:9px;cursor:pointer;white-space:nowrap}',
    '.jt-ai-hd button:hover{background:rgba(127,140,160,.14)}',
    '.jt-ai-hd .key{border:1px solid #dfe3ea;border-radius:999px;padding:5px 10px}.jt-ai-hd .key.on{border-color:#2e9e6a;color:#2e9e6a}',
    '.jt-ai-body{flex:1;overflow:auto;padding:14px 16px 20px;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}',
    '.jt-ai-body h3{font-size:15.5px;margin:18px 0 8px}.jt-ai-body h3:first-child{margin-top:2px}.jt-ai-body h3 small{font-size:12px;font-weight:600;color:#5b6475;margin-left:4px}',
    '.jt-ai-note{font-size:12.5px;color:#5b6475;margin:4px 0 0}',
    '.jt-ai-grp{margin:0 0 10px}.jt-ai-grp > .gl{font-size:12.5px;font-weight:800;color:#2f6fdf;margin:0 0 4px}',
    '.jt-ai-t{border:1px solid #e3e7ee;border-radius:12px;padding:9px 11px;margin:0 0 6px;background:#fbfcfe}',
    '.jt-ai-t .tx{font-size:14px;font-weight:600}',
    '.jt-ai-t .mt{font-size:11.5px;color:#5b6475;margin-top:2px}.jt-ai-t .mt .phy{color:#2f6fdf;font-weight:800}',
    '.jt-ai-t .ac{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}',
    '.jt-ai-t .ac button{border:1px solid #d5dce8;background:#fff;color:#33405a;font:inherit;font-size:12.5px;font-weight:700;border-radius:999px;padding:4px 10px;cursor:pointer}',
    '.jt-ai-t .ac button.ai{border-color:rgba(47,111,223,.45);color:#2f6fdf;background:rgba(47,111,223,.06)}',
    '.jt-ai-sim{margin:8px 0 2px;padding-left:10px;border-left:3px solid #cddcfb}.jt-ai-sim .jt-ai-t{background:#fff}',
    '.jt-ai-more{border:0;background:none;color:#2f6fdf;font:inherit;font-size:13px;font-weight:700;padding:4px 0;cursor:pointer}',
    '.jt-ai-q{display:flex;gap:6px}.jt-ai-q input{flex:1;min-width:0;font:inherit;font-size:16px;padding:10px 12px;border:1px solid #dfe3ea;border-radius:12px;background:#f4f6f9;color:inherit;outline:none}',
    '.jt-ai-q input:focus{border-color:#2f6fdf}',
    '.jt-ai-q button,.jt-ai-go{border:0;border-radius:12px;padding:10px 14px;font:inherit;font-size:14px;font-weight:800;color:#fff;background:#2f6fdf;cursor:pointer;white-space:nowrap}',
    '.jt-ai-chips{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 6px}',
    '.jt-ai-chips button{border:1px solid rgba(47,111,223,.35);background:rgba(47,111,223,.06);color:#2f6fdf;font:inherit;font-size:13px;font-weight:700;border-radius:999px;padding:6px 11px;cursor:pointer;text-align:left}',
    '.jt-ai-cta{margin:18px 0 0;padding:11px 12px;border:1px dashed #b9c9ec;border-radius:12px;font-size:13px;color:#5b6475;background:#f6f9ff}',
    '.jt-ai-cta button{border:0;background:none;color:#2f6fdf;font:inherit;font-weight:800;padding:0;cursor:pointer}',
    '.jt-ai-cta.on{border-style:solid;border-color:rgba(47,111,223,.35)}',
    '.jt-ai-msg{margin:0 0 14px}.jt-ai-msg.u{display:flex;justify-content:flex-end}',
    '.jt-ai-msg.u div{max-width:85%;background:#2f6fdf;color:#fff;border-radius:16px 16px 4px 16px;padding:9px 13px;white-space:pre-wrap}',
    '.jt-ai-msg.a{font-size:14.5px}.jt-ai-msg.a h4{font-size:15.5px;margin:14px 0 4px}.jt-ai-msg.a p{margin:0 0 8px}.jt-ai-msg.a ul,.jt-ai-msg.a ol{margin:0 0 8px;padding-left:20px}.jt-ai-msg.a li{margin:2px 0}',
    '.jt-ai-msg.a .wait{color:#5b6475;font-size:13.5px}.jt-ai-msg.a .wait i{display:inline-block;width:6px;height:6px;margin-left:3px;border-radius:50%;background:currentColor;animation:jtAiDot 1s infinite alternate}',
    '.jt-ai-msg.a .wait i:nth-child(2){animation-delay:.2s}.jt-ai-msg.a .wait i:nth-child(3){animation-delay:.4s}@keyframes jtAiDot{to{opacity:.2}}',
    '.jt-ai-msg.err{font-size:13.5px;color:#c0392b;background:rgba(214,69,65,.08);border-radius:10px;padding:9px 12px}',
    '.jt-ai-back{border:0;background:none;color:#2f6fdf;font:inherit;font-size:13.5px;font-weight:700;padding:0 0 10px;cursor:pointer}',
    '.jt-ai-ft{border-top:1px solid #dfe3ea;padding:10px 12px calc(10px + env(safe-area-inset-bottom))}',
    '.jt-ai-ft form{display:flex;gap:8px;align-items:flex-end}',
    '.jt-ai-ft textarea{flex:1;resize:none;font:inherit;font-size:16px;line-height:1.45;max-height:140px;padding:10px 12px;border:1px solid #dfe3ea;border-radius:14px;background:#f4f6f9;color:inherit;outline:none}',
    '.jt-ai-ft textarea:focus{border-color:#2f6fdf}',
    '.jt-ai-ft button{border:0;border-radius:12px;padding:10px 14px;font:inherit;font-size:14px;font-weight:800;color:#fff;background:#2f6fdf;cursor:pointer;white-space:nowrap}',
    '.jt-ai-ft button.stop{background:#5b6475}',
    '.jt-ai-ft small{display:block;margin-top:6px;font-size:11.5px;color:#5b6475}',
    '.jt-ai-set ul{margin:0 0 14px;padding-left:18px;font-size:13.5px;color:#5b6475}.jt-ai-set li{margin:3px 0}',
    '.jt-ai-set label{display:block;font-size:13px;font-weight:700;margin:12px 0 5px}',
    '.jt-ai-set input[type=password],.jt-ai-set select{width:100%;font:inherit;font-size:16px;padding:10px 12px;border:1px solid #dfe3ea;border-radius:12px;background:#f4f6f9;color:inherit;box-sizing:border-box}',
    '.jt-ai-set .chk{display:flex;align-items:center;gap:8px;font-weight:600}',
    '.jt-ai-set .row{display:flex;gap:8px;flex-wrap:wrap;margin-top:16px}.jt-ai-set .row button.sub{border:1px solid #dfe3ea;background:none;border-radius:12px;padding:10px 14px;font:inherit;font-size:14px;font-weight:700;color:#5b6475;cursor:pointer}',
    '.jt-ai-set .msg{font-size:13px;color:#c0392b;margin-top:8px;min-height:1em}.jt-ai-set .help{font-size:12.5px;color:#5b6475;margin-top:14px;line-height:1.6}',
    // 어두운 화면
    'html[data-theme=dark] .jt-ai{background:#171c25;color:#e6e9ef;border-color:#2a3140}',
    'html[data-theme=dark] .jt-ai-hd,html[data-theme=dark] .jt-ai-ft,html[data-theme=dark] .jt-ai-hd .key{border-color:#2a3140}',
    'html[data-theme=dark] .jt-ai-hd .key.on{border-color:#3fb37f;color:#5fd09a}',
    'html[data-theme=dark] .jt-ai-hd button,html[data-theme=dark] .jt-ai-note,html[data-theme=dark] .jt-ai-t .mt,html[data-theme=dark] .jt-ai-body h3 small,html[data-theme=dark] .jt-ai-set ul,html[data-theme=dark] .jt-ai-set .help,html[data-theme=dark] .jt-ai-ft small,html[data-theme=dark] .jt-ai-cta{color:#9ba5b6}',
    'html[data-theme=dark] .jt-ai-t{background:#1d2330;border-color:#2a3140}html[data-theme=dark] .jt-ai-sim .jt-ai-t{background:#171c25}html[data-theme=dark] .jt-ai-sim{border-color:#2c3e66}',
    'html[data-theme=dark] .jt-ai-t .ac button{background:#171c25;border-color:#33405a;color:#c9d2e3}',
    'html[data-theme=dark] .jt-ai-q input,html[data-theme=dark] .jt-ai-ft textarea,html[data-theme=dark] .jt-ai-set input[type=password],html[data-theme=dark] .jt-ai-set select{background:#0e1218;border-color:#2a3140}',
    'html[data-theme=dark] .jt-ai-cta{background:#141a26;border-color:#2c3e66}',
    'html[data-theme=dark] .jt-ai-grp > .gl,html[data-theme=dark] .jt-ai-chips button,html[data-theme=dark] .jt-ai-t .ac button.ai,html[data-theme=dark] .jt-ai-more,html[data-theme=dark] .jt-ai-back,html[data-theme=dark] .jt-ai-cta button,html[data-theme=dark] .jt-ai-t .mt .phy{color:#8fb2ff}',
    'html[data-theme=dark] .jt-ai-msg.err{color:#ff8a80}',
    '@media (prefers-reduced-motion:reduce){.jt-ai{animation:none}}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

  // 간단한 마크다운(제목, 목록, 굵게)만 그림. 글자는 모두 먼저 이스케이프.
  function md(src) {
    var out = [], list = null;
    function close() { if (list) { out.push('</' + list + '>'); list = null; } }
    String(src).split('\n').forEach(function (raw) {
      var line = esc(raw).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'), m;
      if (/^\s*$/.test(raw)) { close(); return; }
      if ((m = /^\s{0,3}#{1,6}\s+(.*)$/.exec(line))) { close(); out.push('<h4>' + m[1] + '</h4>'); return; }
      if ((m = /^\s*[-*•]\s+(.*)$/.exec(line))) { if (list !== 'ul') { close(); out.push('<ul>'); list = 'ul'; } out.push('<li>' + m[1] + '</li>'); return; }
      if ((m = /^\s*\d+[.)]\s+(.*)$/.exec(line))) { if (list !== 'ol') { close(); out.push('<ol>'); list = 'ol'; } out.push('<li>' + m[1] + '</li>'); return; }
      close(); out.push('<p>' + line + '</p>');
    });
    close(); return out.join('');
  }

  // ---------- 지금 보는 학과 ----------
  function major() { var m = window.JET_AI_MAJOR; return m && m.name ? m : null; }
  function stem(n) { var t = String(n).replace(/(학부|과)$/, ''); return t.length >= 2 ? t : n; }
  function majorText(m) {
    var L = ['[이 화면의 학과 정보]', '학과: ' + m.name + ' (' + (m.type || '') + ', ' + (m.field || '') + ')'];
    if (m.summary) L.push('개요: ' + m.summary);
    (m.subjects2022 || []).forEach(function (g) { L.push('고교 과목(' + (g.group || '') + '): ' + g.subjects.join(', ')); });
    if (m.jobs && m.jobs.length) L.push('관련 직업: ' + m.jobs.slice(0, 15).join(', '));
    if (m.books && m.books.length) L.push('권장 도서: ' + m.books.map(function (b) { return '「' + b.title + '」' + (b.author ? ' ' + b.author : ''); }).join(' / '));
    if (m.activities && m.activities.length) L.push('추천 진로 활동: ' + m.activities.map(function (a) { return a.name + (a.desc ? '(' + a.desc + ')' : ''); }).join(' / '));
    return L.join('\n');
  }

  // ---------- 탐구 주제 자료(수업 코드로 풂) ----------
  var T = null, loading = null;   // T: [{text, subj, group, lv, major, field, sim:[번호…]}]
  function b64(s) { return Uint8Array.from(atob(s), function (c) { return c.charCodeAt(0); }); }
  function loadTopics(code) {
    if (T) return Promise.resolve(T);
    if (loading) return loading;
    loading = fetch('/explorer/', { cache: 'no-cache' }).then(function (r) { return r.text(); }).then(function (h) {
      var salt = /salt:'([^']+)'/.exec(h), iter = /iter:(\d+)/.exec(h);
      if (!salt || !iter) throw new Error('meta');
      return crypto.subtle.importKey('raw', new TextEncoder().encode(code), 'PBKDF2', false, ['deriveKey']).then(function (k0) {
        return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: b64(salt[1]), iterations: +iter[1], hash: 'SHA-256' }, k0, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
      });
    }).then(function (k) {
      return fetch('/explorer/data.bin', { cache: 'no-cache' }).then(function (r) { return r.arrayBuffer(); }).then(function (buf) {
        return crypto.subtle.decrypt({ name: 'AES-GCM', iv: new Uint8Array(buf, 0, 12) }, k, new Uint8Array(buf, 12));
      });
    }).then(function (plain) {
      return new Response(new Blob([plain]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
    }).then(function (txt) {
      var D = JSON.parse(txt), out = [];
      D.forEach(function (c) { c.seteuk.forEach(function (s) { s.topics.forEach(function (t, j) {
        out.push({ text: t, subj: s.subj, group: s.group, lv: (s.lv || [])[j] || 0, major: c.major, field: c.field, sim: (s.sim || [])[j] || [] });
      }); }); });
      T = out; loading = null; return T;
    }).catch(function (e) { loading = null; throw e; });
    return loading;
  }

  // 글자 두 개씩 묶은 조각(바이그램)으로 비교하는 유사도. 자주 나오는 조각은 가볍게(IDF).
  var IDX = null;
  function grams(s) { s = String(s).toLowerCase().replace(/[^0-9a-z가-힣]+/g, ' '); var g = {}; s.split(' ').forEach(function (w) { if (!w) return; if (w.length === 1) { g[w] = (g[w] || 0) + 1; return; } for (var i = 0; i < w.length - 1; i++) { var k = w.substr(i, 2); g[k] = (g[k] || 0) + 1; } }); return g; }
  function buildIdx() {
    if (IDX) return IDX;
    var df = {}, docs = T.map(function (t) { var g = grams(t.text + ' ' + t.subj); for (var k in g) df[k] = (df[k] || 0) + 1; return g; });
    var N = T.length, idf = {}; for (var k in df) idf[k] = Math.log(1 + N / df[k]);
    var norms = docs.map(function (g) { var s = 0; for (var k in g) { var w = g[k] * idf[k]; s += w * w; } return Math.sqrt(s) || 1; });
    IDX = { docs: docs, idf: idf, norms: norms }; return IDX;
  }
  function search(q, n) {
    var I = buildIdx(), qg = grams(q), qn = 0, qk = [];
    for (var k in qg) { if (!I.idf[k]) continue; var w = qg[k] * I.idf[k]; qn += w * w; qk.push([k, w]); }
    if (!qk.length) return [];
    qn = Math.sqrt(qn);
    var words = String(q).toLowerCase().split(/\s+/).filter(function (w) { return w.length >= 2; });
    var sc = [];
    for (var i = 0; i < T.length; i++) {
      var d = I.docs[i], dot = 0;
      for (var j = 0; j < qk.length; j++) { var x = d[qk[j][0]]; if (x) dot += qk[j][1] * x * I.idf[qk[j][0]]; }
      if (!dot) continue;
      var s = dot / (qn * I.norms[i]), low = T[i].text.toLowerCase();
      words.forEach(function (w) { if (low.indexOf(w) >= 0) s += .25; });   // 낱말이 통째로 들어 있으면 더 위로
      sc.push([s, i]);
    }
    sc.sort(function (a, b) { return b[0] - a[0]; });
    var seen = {}, out = [];
    for (var z = 0; z < sc.length && out.length < n; z++) { var t = T[sc[z][1]]; if (seen[t.text]) continue; seen[t.text] = 1; out.push(sc[z][1]); }
    return out;
  }
  function byMajor(m) {
    var s = stem(m.name), out = [];
    T.forEach(function (t, i) { if (t.major && t.major.indexOf(s) >= 0) out.push(i); });
    return out;
  }

  // ---------- 화면 틀 ----------
  var fab = el('button', 'jt-ai-fab', '💡 탐구활동 추천'); fab.type = 'button';
  var dim = el('div', 'jt-ai-dim'); dim.hidden = true;
  var box = el('aside', 'jt-ai'); box.hidden = true; box.setAttribute('aria-label', '탐구활동 추천');
  box.innerHTML = '<div class="jt-ai-hd"><b>💡 탐구활동 추천</b><button type="button" class="key" data-a="set"></button><button type="button" data-a="x" aria-label="닫기">✕</button></div>'
    + '<div class="jt-ai-body"></div><div class="jt-ai-ft" hidden></div>';
  var body = box.querySelector('.jt-ai-body'), foot = box.querySelector('.jt-ai-ft'), keyBtn = box.querySelector('.key');
  document.body.appendChild(fab); document.body.appendChild(dim); document.body.appendChild(box);
  function keyBadge() { var on = !!getKey(); keyBtn.classList.toggle('on', on); keyBtn.textContent = on ? '✨ AI 연결됨' + (provider(getKey()) === 'baze' ? '(BAZE)' : '') : '✨ AI 키'; }

  var view = 'home', lastQ = '', busy = null, history = [], sentMajor = '';
  function open() { box.hidden = false; dim.hidden = false; fab.hidden = true; keyBadge(); home(); }
  function close() { if (busy) busy.abort(); box.hidden = true; dim.hidden = true; fab.hidden = false; }
  fab.onclick = open; dim.onclick = close;
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && !box.hidden) close(); });
  addEventListener('hashchange', function () { if (!box.hidden && view === 'home') home(); });   // 다른 학과로 넘어가면 다시 추천
  box.querySelector('.jt-ai-hd').onclick = function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.dataset.a === 'x') close(); else if (b.dataset.a === 'set') settings();
  };

  // ---------- ①② 추천 화면 ----------
  function topicCard(i, simOk) {
    var t = T[i], d = el('div', 'jt-ai-t');
    d.innerHTML = '<div class="tx">' + esc(t.text) + '</div><div class="mt"><span' + (t.group === '물리' ? ' class="phy"' : '') + '>' + esc(t.subj) + '</span> · ' + esc(t.major) + ' 선배' + (t.lv ? ' · 난이도 ' + (Math.round(t.lv * 10) / 10).toFixed(1) : '') + '</div>';
    var ac = el('div', 'ac');
    if (simOk && t.sim.length) { var sb = el('button', '', '비슷한 주제 ▾'); sb.type = 'button'; sb.onclick = function () { var x = d.querySelector('.jt-ai-sim'); if (x) { x.remove(); sb.textContent = '비슷한 주제 ▾'; return; } var w = el('div', 'jt-ai-sim'); t.sim.slice(0, 5).forEach(function (j) { if (T[j]) w.appendChild(topicCard(j, false)); }); d.appendChild(w); sb.textContent = '비슷한 주제 ▴'; }; ac.appendChild(sb); }
    if (getKey()) { var ab = el('button', 'ai', '✨ AI로 계획 세우기'); ab.type = 'button'; ab.onclick = function () { planFor(t); }; ac.appendChild(ab); }   // 키가 연결됐을 때만
    if (ac.children.length) d.appendChild(ac);
    return d;
  }
  function list(ids, max) {
    var w = el('div'), shown = 0;
    function more() { ids.slice(shown, shown + max).forEach(function (i) { w.insertBefore(topicCard(i, true), mb); }); shown += max; if (shown >= ids.length) mb.remove(); }
    var mb = el('button', 'jt-ai-more', '더 보기'); mb.type = 'button'; mb.onclick = more; w.appendChild(mb); more();
    return w;
  }

  function home() {
    view = 'home'; foot.hidden = true; foot.innerHTML = '';
    var code = ls(CODE);
    body.innerHTML = '';
    if (!T && !code) { lockView(); return; }
    if (!T) { body.innerHTML = '<p class="jt-ai-note">선배들의 탐구 주제를 불러오고 있어요…</p>'; loadTopics(code).then(home, function () { try { localStorage.removeItem(CODE); } catch (e) {} lockView('수업 코드가 바뀌었어요. 다시 넣어 주세요.'); }); return; }
    var m = major();
    if (m) {
      var ids = byMajor(m), g = {};
      body.appendChild(el('h3', '', '「' + esc(m.name) + '」 선배들의 탐구 주제' + '<small>' + ids.length + '개</small>'));
      if (ids.length) {
        ids.forEach(function (i) { var k = T[i].group || '기타'; (g[k] = g[k] || []).push(i); });
        var keys = Object.keys(g).sort(function (a, b) { return (b === '물리') - (a === '물리') || g[b].length - g[a].length; });
        keys.forEach(function (k) {
          var seen = {}, u = g[k].filter(function (i) { if (seen[T[i].text]) return false; seen[T[i].text] = 1; return true; });
          var gr = el('div', 'jt-ai-grp'); gr.appendChild(el('div', 'gl', esc(k) + ' (' + u.length + ')')); gr.appendChild(list(u, 3)); body.appendChild(gr);
        });
      } else {
        body.appendChild(el('p', 'jt-ai-note', '이 학과 이름으로 들어간 선배 자료가 없어요. 비슷한 주제를 찾아봤어요.'));
        body.appendChild(list(search(stem(m.name) + ' ' + (m.field || ''), 30), 5));
      }
    }
    body.appendChild(el('h3', '', '관심 낱말로 찾기<small>비슷한 주제를 찾아요</small>'));
    var f = el('form', 'jt-ai-q', '<input type="search" placeholder="예: 배터리, 소음, 로봇, 심리" aria-label="관심 낱말"><button type="submit">찾기</button>');
    var inp = f.querySelector('input'), res = el('div'); inp.value = lastQ;
    function run(q) { lastQ = q; res.innerHTML = ''; if (!q) return; var r = search(q, 40); if (!r.length) { res.appendChild(el('p', 'jt-ai-note', '비슷한 주제를 못 찾았어요. 다른 낱말로 해 보세요.')); return; } res.appendChild(list(r, 6)); }
    f.onsubmit = function (e) { e.preventDefault(); run(inp.value.trim()); };
    body.appendChild(f);
    if (!lastQ) { var ch = el('div', 'jt-ai-chips'); ['반도체', '로봇', '우주', '의료 기기', '환경', '심리', '데이터'].forEach(function (w) { var b = el('button', '', esc(w)); b.type = 'button'; b.onclick = function () { inp.value = w; run(w); }; ch.appendChild(b); }); body.appendChild(ch); }
    body.appendChild(res); if (lastQ) run(lastQ);
    body.appendChild(el('p', 'jt-ai-note', '찾은 낱말과 결과는 이 기기 안에서만 계산하고, 어디에도 저장하거나 보내지 않아요.'));
    var cta = el('div', 'jt-ai-cta' + (getKey() ? ' on' : ''));
    if (getKey()) { cta.innerHTML = '✨ AI가 연결돼 있어요. 주제의 <b>\'AI로 계획 세우기\'</b>를 누르거나 <button type="button">AI에게 직접 물어보기</button>'; cta.querySelector('button').onclick = function () { chat(true); }; }
    else { cta.innerHTML = '✨ 내 API 키를 연결하면 AI에게 더 물어볼 수 있어요. <button type="button">키 연결하기</button>'; cta.querySelector('button').onclick = function () { settings(); }; }
    body.appendChild(cta);
  }

  function lockView(msg) {
    view = 'lock'; foot.hidden = true;
    body.innerHTML = '<h3>수업 코드를 넣어 주세요</h3><p class="jt-ai-note">선배들의 탐구 주제는 수업 코드로 잠겨 있어요. 이 기기에서 한 번 넣으면 다음부터는 바로 열려요.</p>';
    var f = el('form', 'jt-ai-q', '<input type="password" autocomplete="off" placeholder="수업 코드" aria-label="수업 코드"><button type="submit">열기</button>');
    var m = el('p', 'jt-ai-note', esc(msg || '')); m.style.color = '#c0392b';
    f.onsubmit = function (e) {
      e.preventDefault(); var c = f.querySelector('input').value.trim(); if (!c) return;
      m.style.color = ''; m.textContent = '여는 중…';
      loadTopics(c).then(function () { try { localStorage.setItem(CODE, c); } catch (er) {} home(); }, function () { m.style.color = '#c0392b'; m.textContent = '수업 코드가 맞지 않아요.'; });
    };
    body.appendChild(f); body.appendChild(m);
  }

  // ---------- 키 설정 ----------
  function settings(msg) {
    view = 'set'; foot.hidden = true; foot.innerHTML = '';
    var has = !!getKey();
    body.innerHTML = '<div class="jt-ai-set"><button type="button" class="jt-ai-back">← 추천으로</button><h3>✨ 내 API 키 연결하기</h3><ul>'
      + '<li>AI 기능은 <b>내 API 키</b>(BAZE 키 <b>baze_…</b> 또는 Claude 키 <b>sk-ant-…</b>)로 움직여요. 사용 요금은 키 주인에게 나가요. 키가 없어도 위의 탐구 주제 추천은 그대로 쓸 수 있어요.</li>'
      + '<li>키는 <b>이 브라우저에만</b> 저장돼요. jetphysics.kr이나 선생님에게는 가지 않아요.</li>'
      + '<li>AI에게 물어볼 때만 질문과 고른 주제, 지금 보는 학과 정보가 키를 만든 곳(BAZE 또는 Anthropic)으로 보내져요. <b>이름·학번·연락처는 적지 마세요.</b></li>'
      + '<li>학교 컴퓨터처럼 여럿이 쓰는 기기에서는 \'이 기기에 기억하기\'를 끄세요. 창을 닫으면 키가 지워져요.</li></ul>'
      + '<label for="jtAiKey">API 키</label><input id="jtAiKey" type="password" autocomplete="off" spellcheck="false" placeholder="' + (has ? '연결된 ' + PROVIDERS[provider(getKey())||'anthropic'].name + ' 키가 있어요 (바꾸려면 새로 입력)' : 'baze_ 또는 sk-ant-로 시작하는 키') + '">'
      + '<label class="chk"><input type="checkbox" id="jtAiRem"' + (has && remembered() ? ' checked' : '') + '> 이 기기에 기억하기</label>'
      + '<label for="jtAiModel">AI 모델</label><select id="jtAiModel">' + MODELS.map(function (x) { return '<option value="' + x[0] + '"' + (x[0] === getModel() ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join('') + '</select>'
      + '<div class="msg">' + esc(msg || '') + '</div>'
      + '<div class="row"><button class="jt-ai-go" type="button" data-s="save">' + (has ? '저장' : '연결하기') + '</button>' + (has ? '<button class="sub" type="button" data-s="del">연결 끊기(키 지우기)</button>' : '') + '</div>'
      + '<div class="help">BAZE 키는 BAZE의 API Gateway 화면에서, Claude 키는 Claude Console(console.anthropic.com)에서 만들어요. 사용한 만큼 키를 만든 계정의 크레딧이 빠져요.</div></div>';
    body.querySelector('.jt-ai-back').onclick = home;
    var k = body.querySelector('#jtAiKey');
    body.querySelector('.row').onclick = function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.dataset.s === 'del') { delKey(); history = []; keyBadge(); settings('키를 지웠어요. AI 버튼이 사라져요.'); return; }
      var v = k.value.trim(), rem = body.querySelector('#jtAiRem').checked;
      setModel(body.querySelector('#jtAiModel').value);
      if (!v && has) { setKey(getKey(), rem); keyBadge(); home(); return; }
      if (!provider(v)) { settings('키 모양이 달라요. baze_ 또는 sk-ant-로 시작하는 키를 붙여 넣어 주세요.'); return; }
      setKey(v, rem); keyBadge(); home();
    };
  }

  // ---------- ③ AI 대화 (키가 있을 때만) ----------
  var ta, sendBtn;
  function fit() { ta.style.height = 'auto'; ta.style.height = Math.min(140, ta.scrollHeight) + 'px'; }
  function chat(fresh) {
    if (!getKey()) { settings(); return; }
    if (fresh) { if (busy) busy.abort(); history = []; sentMajor = ''; }
    view = 'chat'; foot.hidden = false;
    foot.innerHTML = '<form><textarea rows="1" placeholder="궁금한 것을 적어 보세요" aria-label="질문"></textarea><button type="submit">보내기</button></form><small>개인정보는 적지 마세요 · AI 답은 틀릴 수 있어요. 책·자료는 직접 확인하세요.</small>';
    ta = foot.querySelector('textarea'); sendBtn = foot.querySelector('button');
    ta.oninput = fit;
    ta.onkeydown = function (e) { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); foot.querySelector('form').requestSubmit(); } };
    foot.querySelector('form').onsubmit = function (e) { e.preventDefault(); if (busy) { busy.abort(); return; } var v = ta.value.trim(); if (v) { ta.value = ''; fit(); send(v, v); } };
    body.innerHTML = '';
    var bk = el('button', 'jt-ai-back', '← 추천으로'); bk.type = 'button'; bk.onclick = function () { if (busy) busy.abort(); home(); }; body.appendChild(bk);
    if (fresh) {
      var m = major();
      body.appendChild(el('p', 'jt-ai-note', m ? '지금 보는 학과(' + esc(m.name) + ') 정보를 함께 보내요.' : '관심 있는 학과나 진로를 알려 주면 탐구활동을 추천해 줘요.'));
      var ch = el('div', 'jt-ai-chips');
      (m ? [['「' + m.name + '」 탐구활동 3개 추천', m.name + '에 관심 있는 고등학생이 할 수 있는 탐구활동 3개를 추천해 줘.'], ['물리와 이어지는 탐구', m.name + '와 고등학교 물리(물리학, 역학과 에너지, 전자기와 양자)를 이어서 할 수 있는 탐구활동을 추천해 줘.'], ['권장 도서로 하는 탐구', m.name + ' 권장 도서 가운데 하나를 골라, 책을 읽고 이어서 할 수 있는 탐구활동을 추천해 줘.']]
        : [['관심 분야로 탐구 찾기', '나는 ○○에 관심이 있어. 고등학생이 할 수 있는 탐구활동 3개를 추천해 줘.'], ['물리와 이어지는 탐구', '고등학교 물리(물리학, 역학과 에너지, 전자기와 양자)와 내 관심 진로를 잇는 탐구활동을 추천해 줘. 내 관심 진로는 ○○야.']]
      ).forEach(function (x) { var b = el('button', '', esc(x[0])); b.type = 'button'; b.onclick = function () { if (/○○/.test(x[1])) { ta.value = x[1]; ta.focus(); var i = x[1].indexOf('○○'); ta.setSelectionRange(i, i + 2); fit(); } else send(x[1], x[1]); }; ch.appendChild(b); });
      body.appendChild(ch);
    }
  }
  function planFor(t) {
    chat(true); body.querySelector('.jt-ai-chips') && body.querySelector('.jt-ai-chips').remove();
    var q = '[선배 탐구 주제]\n' + t.text + '\n(과목: ' + t.subj + ', 선배 학과: ' + t.major + ')\n\n이 주제를 참고해서 내가 학교에서 직접 해 볼 수 있는 탐구 계획으로 다듬어 줘. 그대로 베끼지 않고 나만의 탐구 질문으로 바꾸는 방법도 알려 줘.';
    send(q, '「' + t.text + '」을(를) 참고해서 내 탐구 계획을 세워 줘');
  }

  function addMsg(cls, html) { var d = el('div', 'jt-ai-msg ' + cls, html); body.appendChild(d); body.scrollTop = body.scrollHeight; return d; }
  function errText(status, data) {
    var t = data && (data.error && data.error.message || data.detail && (data.detail.message || (typeof data.detail === 'string' ? data.detail : ''))) || '';
    if (status === 401) return 'API 키가 맞지 않아요. 위의 \'✨ AI\' 단추에서 다시 넣어 주세요.';
    if (status === 402 || /credit balance|billing|크레딧/i.test(t)) return '키에 남은 크레딧이 없어요. 키를 만든 곳에서 크레딧을 확인해 주세요.';
    if (status === 403) return '이 키로는 쓸 수 없어요(권한 없음). 키를 만든 곳에서 키 상태를 확인해 주세요.';
    if (status === 429) return '짧은 시간에 너무 많이 물어봤어요. 잠시 뒤에 다시 해 보세요.';
    if (status === 529 || status === 503) return 'AI가 지금 바빠요. 잠시 뒤에 다시 해 보세요.';
    if (status === 404) return '고른 모델을 이 키로 쓸 수 없어요. \'✨ AI\' 단추에서 다른 모델을 골라 보세요.';
    return '문제가 생겼어요' + (status ? '(' + status + ')' : '') + (t ? ': ' + t : '');
  }

  // text: API로 보내는 글, show: 화면에 보이는 글
  function send(text, show) {
    if (busy) return;
    var key = getKey(); if (!key) { settings(); return; }
    var m = major(), content = text, addedMajor = false;
    if (m && m.name !== sentMajor) { content = majorText(m) + '\n\n[학생의 질문]\n' + text; sentMajor = m.name; addedMajor = true; }
    var ch = body.querySelector('.jt-ai-chips'); if (ch) ch.remove();
    addMsg('u', '<div>' + esc(show) + '</div>');
    history.push({ role: 'user', content: content });
    var out = addMsg('a', '<span class="wait">생각하고 있어요<i></i><i></i><i></i></span>');
    var model = getModel(), prov = provider(key) || 'anthropic', ctrl = new AbortController(); busy = ctrl;
    sendBtn.textContent = '멈추기'; sendBtn.classList.add('stop');
    var req = { model: model, max_tokens: 16000, stream: true, system: SYSTEM, messages: history, output_config: { effort: 'medium' } };
    var headers = { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2026-10-21', 'anthropic-dangerous-direct-browser-access': 'true' };
    if (prov === 'anthropic' && model !== 'claude-haiku-5-5') { req.fallbacks = 'default'; headers['anthropic-beta'] = 'server-side-fallback-2026-07-01'; }   // 안전 검사로 거절되면 서버가 다른 모델로 이어서 답함
    var blocks = [], stop = '', shown = '';
    function textNow() { return blocks.filter(function (b) { return b && b.type === 'text'; }).map(function (b) { return b.text || ''; }).join(''); }
    function paint() { var t = textNow(); if (t && t !== shown) { shown = t; out.innerHTML = md(t); if (body.scrollHeight - body.scrollTop - body.clientHeight < 160) body.scrollTop = body.scrollHeight; } }
    function finish() { busy = null; if (sendBtn) { sendBtn.textContent = '보내기'; sendBtn.classList.remove('stop'); } }
    function fail(msg) { history.pop(); if (addedMajor) sentMajor = ''; out.remove(); addMsg('err', esc(msg)); finish(); }

    fetch(PROVIDERS[prov].url, { method: 'POST', headers: headers, body: JSON.stringify(req), signal: ctrl.signal }).then(function (r) {
      if (!r.ok) return r.json().catch(function () { return null; }).then(function (d) { throw { status: r.status, data: d }; });
      var rd = r.body.getReader(), dec = new TextDecoder(), buf = '';
      function handle(ev) {
        var line = ev.split('\n').filter(function (l) { return l.indexOf('data:') === 0; }).map(function (l) { return l.slice(5).trim(); }).join('');
        if (!line) return; var d; try { d = JSON.parse(line); } catch (e) { return; }
        if (d.type === 'content_block_start') blocks[d.index] = JSON.parse(JSON.stringify(d.content_block));
        else if (d.type === 'content_block_delta') {
          var b = blocks[d.index], x = d.delta || {}; if (!b) return;
          if (x.type === 'text_delta') b.text = (b.text || '') + x.text;
          else if (x.type === 'thinking_delta') b.thinking = (b.thinking || '') + x.thinking;
          else if (x.type === 'signature_delta') b.signature = (b.signature || '') + x.signature;
        }
        else if (d.type === 'message_delta' && d.delta && d.delta.stop_reason) stop = d.delta.stop_reason;
        else if (d.type === 'error') throw { status: 0, data: d };
        paint();
      }
      return (function pump() {
        return rd.read().then(function (res) {
          if (res.done) return;
          buf += dec.decode(res.value, { stream: true }).replace(/\r\n/g, '\n');
          var i; while ((i = buf.indexOf('\n\n')) >= 0) { handle(buf.slice(0, i)); buf = buf.slice(i + 2); }
          return pump();
        });
      })();
    }).then(function () {
      if (stop === 'refusal') { fail('이 질문에는 답하기 어렵대요. 질문을 조금 바꿔서 물어보세요.'); return; }
      if (!textNow()) { fail('답이 비어 있어요. 다시 물어봐 주세요.'); return; }
      paint();
      if (stop === 'max_tokens') addMsg('err', '답이 너무 길어서 중간에 끊겼어요. "이어서 써 줘"라고 물어보세요.');
      history.push({ role: 'assistant', content: blocks.filter(Boolean) });   // 받은 블록을 그대로(생각 블록 포함) 다음 질문 때 다시 보냄
      finish();
    }).catch(function (e) {
      if (e && e.name === 'AbortError') {
        var t = textNow();
        if (t) { history.push({ role: 'assistant', content: [{ type: 'text', text: t + '\n\n(학생이 여기서 멈춤)' }] }); addMsg('err', '멈췄어요.'); finish(); }
        else fail('멈췄어요.');
        return;
      }
      if (e && typeof e === 'object' && 'status' in e) fail(errText(e.status, e.data));
      else fail('인터넷 연결을 확인해 주세요. 학교 인터넷에서 ' + PROVIDERS[prov].url.split('/')[2] + '이(가) 막혀 있을 수도 있어요.');
    });
  }
})();
