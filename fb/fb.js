/* '💬 한마디 남기기' 칸: 화면 맨 아래(footer 바로 위)에 붙음.
 * 보낸 글은 선생님 구글 설문지("사이트에 한마디 남겨 주세요.")로 바로 들어감. 이름·로그인 없이 익명.
 * 쓰는 법: <script src="/fb/fb.js" defer></script>
 * 설문지를 바꾸면 아래 FORM(…/formResponse 주소)과 ENTRY(질문 번호)만 고치면 됨.
 */
(function () {
  if (window.__jetFb) return; window.__jetFb = 1;
  var FORM = 'https://docs.google.com/forms/d/e/1FAIpQLSfXWAJlSsSL8-ufrZ_6S1SH5D52U14DGPhsyJRnrnqhkcsz3w/formResponse';
  var ENTRY = 'entry.887844273', MAX = 300, GAP = 30000;   // 같은 기기에서 30초에 한 번까지
  var st = document.createElement('style');
  st.textContent = [
    '.jt-fb{margin:26px 0 0;padding:16px 16px 14px;border:1px solid var(--line,#dfe3ea);border-radius:16px;background:var(--panel,#fff);color:var(--ink,#1d2330);text-align:left}',
    '.jt-fb b{display:block;font-size:15.5px}',
    '.jt-fb small{display:block;color:var(--sub,#5b6475);font-size:12.5px;margin:2px 0 10px;line-height:1.55}',
    '.jt-fb form{display:flex;gap:8px;align-items:flex-end}',
    '.jt-fb textarea{flex:1;min-width:0;resize:none;font:inherit;font-size:16px;line-height:1.45;padding:10px 12px;border:1px solid var(--line,#dfe3ea);border-radius:12px;background:var(--bg,#f4f6f9);color:inherit;outline:none}',
    '.jt-fb textarea:focus{border-color:var(--accent,#2f6fdf)}',
    '.jt-fb form button{border:0;border-radius:12px;padding:11px 16px;font:inherit;font-size:14px;font-weight:800;color:#fff;background:#2f6fdf;cursor:pointer;white-space:nowrap}',
    '.jt-fb form button:disabled{opacity:.6}',
    '.jt-fb .n{font-size:11.5px;color:var(--sub,#5b6475);text-align:right;margin-top:4px}',
    '.jt-fb .ok{font-size:14.5px;font-weight:700;color:#2e9e6a;padding:6px 0}',
    '.jt-fb .err{font-size:13px;color:#c0392b;margin-top:6px}',
    '.jt-fb .ok button{border:0;background:none;font:inherit;color:var(--accent,#2f6fdf);padding:0 0 0 8px;font-size:13px;font-weight:700;cursor:pointer}',
    'html[data-theme=dark] .jt-fb .ok{color:#5fd09a}html[data-theme=dark] .jt-fb .err{color:#ff8a80}'
  ].join('\n');
  document.head.appendChild(st);
  var box = document.createElement('div'); box.className = 'jt-fb';
  var foot = document.querySelector('footer');
  if (foot && foot.parentNode) foot.parentNode.insertBefore(box, foot); else document.body.appendChild(box);
  function last() { try { return +localStorage.getItem('jet-fb-last') || 0; } catch (e) { return 0; } }
  function form(msg) {
    box.innerHTML = '<b>💬 한마디 남기기</b><small>좋았던 점, 불편했던 점, 있었으면 하는 것을 한두 마디로 남겨 주세요. 이름은 받지 않아요.</small>'
      + '<form><textarea rows="2" maxlength="' + MAX + '" aria-label="한마디" placeholder="예: 시뮬레이션이 수업 때 이해하는 데 도움이 됐어요"></textarea><button type="submit">보내기</button></form>'
      + '<div class="n">0 / ' + MAX + '</div>' + (msg ? '<div class="err"></div>' : '');
    if (msg) box.querySelector('.err').textContent = msg;
    var t = box.querySelector('textarea'), n = box.querySelector('.n'), btn = box.querySelector('button');
    t.oninput = function () { n.textContent = t.value.length + ' / ' + MAX; };
    box.querySelector('form').onsubmit = function (e) {
      e.preventDefault(); var v = t.value.trim(); if (!v) { t.focus(); return; }
      var wait = GAP - (Date.now() - last()); if (wait > 0) { form('조금 뒤에 다시 보내 주세요(' + Math.ceil(wait / 1000) + '초).'); box.querySelector('textarea').value = v; return; }
      btn.disabled = true; btn.textContent = '보내는 중…';
      var body = new URLSearchParams(); body.append(ENTRY, v.slice(0, MAX)); body.append('fvv', '1');
      fetch(FORM, { method: 'POST', mode: 'no-cors', body: body }).then(function () {
        try { localStorage.setItem('jet-fb-last', String(Date.now())); } catch (er) {}
        box.innerHTML = '<b>💬 한마디 남기기</b><div class="ok">고마워요! 선생님께 잘 전해졌어요 🙌<button type="button">한마디 더</button></div>';
        box.querySelector('.ok button').onclick = function () { form(); };
      }, function () { form('보내지 못했어요. 인터넷 연결을 확인해 주세요. 학교 인터넷에서 구글 설문이 막혀 있을 수도 있어요.'); box.querySelector('textarea').value = v; });
    };
  }
  form();
})();
