# 세특 작업대(transcript 저장소 app/index.html)를 과목 목록(app/subjects.json)과 한 파일로 묶어
# 교사용 자료실 '세특 자료' 카드에 올릴 준비를 함(teacher-src/). 그다음 teacher-encrypt.js로 잠금.
#   python3 tools/seteuk-pack.py <transcript 저장소 폴더>
#   TEACHER_CODE=교사용암호 node tools/teacher-encrypt.js
# (teacher-src/가 없으면 먼저 TEACHER_CODE=… node tools/teacher-decrypt.js 로 되살림)
import json, os, re, subprocess, sys
repo = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
tr = sys.argv[1] if len(sys.argv) > 1 else '/home/user/transcript'
html = open(os.path.join(tr, 'app', 'index.html'), encoding='utf-8').read()
subjects = open(os.path.join(tr, 'app', 'subjects.json'), encoding='utf-8').read()
json.loads(subjects)   # 망가진 파일이면 여기서 멈춤
# 과목 목록을 파일 안에 넣고, 불러오는 곳은 안에 넣은 것을 먼저 쓰게 함(따로 떼어 열어도 동작)
a = 'fetch("subjects.json")'
assert html.count(a) == 1, '작업대에서 subjects.json 불러오는 곳을 찾지 못함(작업대가 바뀜) → 이 도구를 고쳐야 함'
html = html.replace(a, '(window.__SUBJECTS__ ? Promise.resolve({ ok: true, json: () => window.__SUBJECTS__ }) : fetch("subjects.json"))')
embed = '<script>window.__SUBJECTS__ = ' + subjects.strip().replace('</', '<\\/') + ';</script>\n'
assert html.count('</head>') == 1
html = html.replace('</head>', embed + '</head>', 1)
# 판 표시: 작업대 파일을 마지막으로 고친 날과 커밋
def git(*a): return subprocess.run(['git', '-C', tr, *a], capture_output=True, text=True).stdout.strip()
day = git('log', '-1', '--format=%cs', '--', 'app/index.html', 'app/subjects.json') or git('log', '-1', '--format=%cs')
sha = git('log', '-1', '--format=%h', '--', 'app/index.html', 'app/subjects.json') or git('log', '-1', '--format=%h')
os.makedirs(os.path.join(repo, 'teacher-src', 'files'), exist_ok=True)
open(os.path.join(repo, 'teacher-src', 'files', 'seteuk.html'), 'w', encoding='utf-8').write(html)
p = os.path.join(repo, 'teacher-src', 'content.json'); d = json.load(open(p, encoding='utf-8'))
card = next((c for c in d['cards'] if c['title'] == '세특 자료'), None)
if card is None: card = {'icon': 'doc', 'title': '세특 자료'}; d['cards'].insert(0, card)
card.pop('soon', None)
card['desc'] = f'세특 작업대 최신판({day} 고침, {sha}). 내려받아 브라우저로 열거나 claude.ai에 올려 써요. 학생 이름·메모는 이 기기 브라우저에만 저장돼요'
card['files'] = [{'name': f'세특 작업대 ({day}).html', 'src': 'seteuk.html'}]
json.dump(d, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
print('묶음', len(html) // 1024, 'KB,', day, sha)
