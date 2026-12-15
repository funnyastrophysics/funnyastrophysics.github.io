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
        'after': [{'name': clean(g.get('graduate_AFTER_NAME')), 'desc': clean(g.get('graduate_AFTER_DESCRIPTION'))} for g in sorted(d.get('graduateAfter') or [], key=lambda g: int(g.get('sort_ORDER') or 0) if str(g.get('sort_ORDER') or '').isdigit() else 0)],
        'url': 'https://www.career.go.kr/cloud/m/major/uView?seq=' + m['seq'],
    })
json.dump({'source': '커리어넷(한국직업능력연구원) 학과정보, 조회순 대학교 1~200위·전문대학 1~30위', 'collected': datetime.date.today().isoformat(), 'majors': out}, open(os.path.join(repo, 'career', 'majors.json'), 'w'), ensure_ascii=False, indent=1)
print('정리한 학과', len(out), '/ 아직 없음', len(missing))
# 비어 있는 칸 세기
for k in ['summary', 'characteristics', 'interest', 'subjects2022', 'univSubjects', 'qualifications', 'jobs', 'after']:
    print(f'  {k}: 빈 학과 {sum(1 for x in out if not x[k])}개')
