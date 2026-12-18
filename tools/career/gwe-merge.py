# 강원도교육청 고교학점제 지원센터 '진로학업설계 가이드'의 학과별 권장 도서·관련 세부학과를 career/majors.json에 합침
#   python3 tools/career/gwe-merge.py <모은 파일(gwe majors.json)>
# 모은 파일: [{domain, name, url, sub: [세부학과], books: ['제목 (저자)'], acts: [...]}] (가이드 화면 /dept/<계열>_<번호>에서 모음)
# 학과 이름이 같으면 짝지음(띄어쓰기·괄호 무시). 출처는 화면에 '강원도교육청'으로 표시
import json, os, re, sys
repo = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
g = json.load(open(sys.argv[1], encoding='utf-8'))
p = os.path.join(repo, 'career', 'majors.json'); D = json.load(open(p, encoding='utf-8'))
key = lambda n: re.sub(r'\(.*?\)|\s', '', n)
by = {}
for x in g: by.setdefault(key(x['name']), x)
def act(t):
    n, _, d = t.partition(' : ') if ' : ' in t else t.partition(':')
    return {'name': n.strip(), 'desc': d.strip()} if d.strip() else {'name': t.strip(), 'desc': ''}
def book(t):
    m = re.match(r'^(.*?)\s*\(([^()]*)\)\s*$', t.strip())
    return {'title': m.group(1).strip(), 'author': m.group(2).strip()} if m else {'title': t.strip(), 'author': ''}
# 이름이 같지 않으면: ① 끝말만 다른 이름(학부↔학과, 과↔학과) ② 직접 확인한 짝(MANUAL). '관련 세부학과'로 짝짓기는 엉뚱한 짝(국제학부→한국어학과 등)이 나와 쓰지 않음
MANUAL = {'천문학과': '천문우주학과', '화장품과학과': '화장품공학과', '반도체학과': '반도체공학과', '치기공학과': '치과기공학과', '의류ㆍ의상학과': '의류학과', '스포츠마케팅학과': '스포츠 경영․마케팅학과'}
subof = {}
for x in g:
    for t in x.get('sub', []): subof.setdefault(key(t), x)
def find(name):
    k = key(name)
    if k in by: return by[k], ''
    for a, b in (('학부', '학과'), ('학과', '학부'), ('학과', '과'), ('과', '학과')):
        if k.endswith(a) and k[:-len(a)] + b in by: return by[k[:-len(a)] + b], '이름 비슷'
    if name in MANUAL and key(MANUAL[name]) in by: return by[key(MANUAL[name])], '직접 짝지음'
    return None, ''
hit = 0; via = []
for m in D['majors']:
    x, how = find(m['name'])
    if how: via.append((m['name'], x['name'], how))
    m.pop('books', None); m.pop('related', None); m.pop('guide', None); m.pop('guideName', None); m.pop('guideActs', None)
    if not x: continue
    hit += 1
    if x.get('books'): m['books'] = [book(t) for t in x['books'] if t.strip()]
    if x.get('sub'): m['related'] = [s.strip() for s in x['sub'] if s.strip()]
    if x.get('acts'):   # 가이드의 '진로 탐색 활동' 중 커리어넷 '추천 진로 활동'에 없는 것만(학과 화면 맨 뒤)
        have = {re.sub(r'\s', '', c['name']) for c in m.get('activities', [])}
        ga = [a for a in (act(t) for t in x['acts'] if t.strip()) if re.sub(r'\s', '', a['name']) not in have]
        if ga: m['guideActs'] = ga
    m['guide'] = 'https://part2.cmhcmh79.synology.me' + x['url']
    if how: m['guideName'] = x['name']
D['bookSource'] = '강원도교육청 고교학점제 지원센터 진로학업설계 가이드(hscredit.gwe.go.kr)'
json.dump(D, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('짝지은 학과', hit, '/', len(D['majors']), '· 권장 도서가 있는 학과', sum(1 for m in D['majors'] if m.get('books')))
print('이름이 달라 짝지은 학과', len(via)); [print('  ', a, '→', b, '(' + h + ')') for a, b, h in via]
print('못 짝지은 학과:', [m['name'] for m in D['majors'] if not find(m['name'])[0]])
