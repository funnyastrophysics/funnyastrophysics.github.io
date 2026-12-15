# 커리어넷 학과 상세(작업 폴더/detail/*.json)에서 필요한 칸만 뽑아 career/majors.json 으로
#   python3 tools/career/extract.py [작업 폴더(기본 /tmp/career)]   (먼저 tools/career/fetch.sh)
import json, os, re, sys, datetime
work = sys.argv[1] if len(sys.argv) > 1 else '/tmp/career'
repo = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
here = work
top = json.load(open(os.path.join(here, 'targets.json')))
CL = {'100391': '인문계열', '100392': '사회계열', '100393': '교육계열', '100394': '공학계열', '100395': '자연계열', '100396': '의약계열', '100397': '예체능계열'}
SE = {'100388': '대학교', '100387': '전문대학'}
def clean(t):
    if t is None: return ''
    t = re.sub(r'<[^>]+>', ' ', str(t)).replace('&nbsp;', ' ').replace('\r', '')
    return re.sub(r'[ \t]+', ' ', t).strip()
# 원본 표기 맞추기(과목을 낱개로 나눈 뒤): 오타, 로마 숫자, 띄어쓰기 차이
FIX = {'역학과 메너지': '역학과 에너지', '메체 의사소통': '매체 의사소통', '영어 독해오작문': '영어 독해와 작문', '심화 영어 독해와 직문': '심화 영어 독해와 작문',
       '영미 문학 일기': '영미 문학 읽기', '한문 고전 일기': '한문 고전 읽기', '한문고전 일기': '한문 고전 읽기', '인묵학과 윤리': '인문학과 윤리', '주체 탐구 독서': '주제 탐구 독서',
       '영어프': '영어Ⅱ', '프': '영어Ⅱ', '생활과 과학 탐구': '생활과학 탐구', '독서 토론 글쓰기': '독서 토론과 글쓰기', '제 2외국어 과목': '제2외국어 과목'}
def token(t):
    t = re.sub(r'\s+', ' ', t).strip()
    t = FIX.get(t, t)
    t = re.sub(r'(?<=[가-힣]) ?(II|Ⅱ)$', 'Ⅱ', t); t = re.sub(r'(?<=[가-힣]) ?(I|Ⅰ)$', 'Ⅰ', t)
    t = re.sub(r'^(심화 )?제2외국어( 문화| 회화)? 과목$', lambda m: (m.group(1) or '') + '제2외국어' + (m.group(2) or ''), t)
    return t
def split_subjects(t):
    t = t.strip(); more = bool(re.search(r'\s*등\s*$', t)); t = re.sub(r'\s*등\s*$', '', t)
    return [x for x in (token(x) for x in re.split(r'\s*,\s*', t)) if x], more
out, missing = [], []
for m in top:
    p = os.path.join(here, 'detail', m['seq'] + '.json')
    if not os.path.exists(p): missing.append(m['name']); continue
    try: d = json.load(open(p))
    except ValueError: missing.append(m['name']); continue   # 받는 중이거나 깨진 파일
    # 2022 개정 선택 과목: 'OO 선택' 제목 줄 다음에 과목 줄이 옴, 마지막 [출처 …]
    sub22, src22, cur = [], '', None
    for r in sorted(d.get('relateSubject2022') or [], key=lambda r: int(r.get('sort_ORDER') or 0)):
        t = clean(r.get('subject_DESCRIPTION') or r.get('subject_NAME'))
        if not t: continue
        if t.startswith('[출처'): src22 = t.strip('[]').replace('출처 :', '').replace('출처:', '').strip(); continue
        if re.fullmatch(r'[^,]{1,12}(선택|과목)', t): cur = {'group': t, 'subjects': ''}; sub22.append(cur)
        elif cur is not None and not cur['subjects']: cur['subjects'] = t
        else: sub22.append({'group': '', 'subjects': t})
    out.append({
        'rank': m['rank'], 'seq': m['seq'], 'name': clean(d.get('major_NM')) or m['name'],
        'type': SE.get(d.get('univ_SE'), ''), 'field': clean(d.get('major_CLNM')) or CL.get(d.get('major_CL1'), ''),
        'views': int(str(d.get('rdcnt') or m['views']).replace(',', '') or 0), 'updated': d.get('updt'),
        'summary': clean(d.get('major_SUMRY')), 'characteristics': clean(d.get('characteristics')), 'interest': clean(d.get('interest')),
        'subjects2022': sub22, 'subjects2022Source': src22,
        'univSubjects': [{'name': clean(s.get('subject_NAME')), 'desc': clean(s.get('subject_DESCRIPTION'))} for s in sorted(d.get('subject') or [], key=lambda s: int(s.get('sort_ORDER') or 0))],
        'qualifications': [clean(q.get('qualf_NAME')) for q in d.get('relateQualf') or [] if clean(q.get('qualf_NAME'))],
        'jobs': [clean(j.get('relate_JOB_NAME')) for j in d.get('relateJob') or [] if clean(j.get('relate_JOB_NAME'))],
        'activities': [{'name': clean(c.get('act_NAME')), 'desc': clean(c.get('act_DESCRIPTION'))} for c in sorted(d.get('careerAct') or [], key=lambda c: int(c.get('sort_ORDER') or 0) if str(c.get('sort_ORDER') or '').isdigit() else 0) if clean(c.get('act_NAME'))],
        'after': [{'name': clean(g.get('graduate_AFTER_NAME')), 'desc': clean(g.get('graduate_AFTER_DESCRIPTION'))} for g in sorted(d.get('graduateAfter') or [], key=lambda g: int(g.get('sort_ORDER') or 0) if str(g.get('sort_ORDER') or '').isdigit() else 0)],
        'url': 'https://www.career.go.kr/cloud/m/major/uView?seq=' + m['seq'],
    })
from collections import Counter
for m in out:
    for g in m['subjects2022']: g['subjects'], g['more'] = split_subjects(g['subjects'])
freq = Counter(x for m in out for g in m['subjects2022'] for x in g['subjects'])
canon = {}
for name, n in freq.most_common():
    canon.setdefault(name.replace(' ', ''), name)
for m in out:
    for g in m['subjects2022']: g['subjects'] = list(dict.fromkeys(canon[x.replace(' ', '')] for x in g['subjects']))
json.dump({'source': '커리어넷(한국직업능력연구원) 학과정보, 조회순 대학교 1~200위·전문대학 1~30위', 'collected': datetime.date.today().isoformat(), 'majors': out}, open(os.path.join(repo, 'career', 'majors.json'), 'w'), ensure_ascii=False, indent=1)
print('정리한 학과', len(out), '/ 아직 없음', len(missing))
# 비어 있는 칸 세기
for k in ['summary', 'characteristics', 'interest', 'subjects2022', 'univSubjects', 'qualifications', 'jobs', 'after']:
    print(f'  {k}: 빈 학과 {sum(1 for x in out if not x[k])}개')
