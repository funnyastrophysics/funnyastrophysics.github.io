#!/bin/bash
# 커리어넷 학과정보를 조회순으로 모읍니다: 대학교 1~200위, 전문대학 1~30위.
#   bash tools/career/fetch.sh [작업 폴더(기본 /tmp/career)]
#   → 작업 폴더/targets.json(목록), detail/<seq>.json(학과마다 상세). 작업 폴더는 저장소에 올리지 않음(상담 글 등 다른 내용도 들어 있음)
#   그다음: python3 tools/career/extract.py [작업 폴더] → career/majors.json
# 커리어넷 서버에 부담을 주지 않도록 1.5초 간격으로 받고, 이미 받은 학과는 건너뜀(끊겨도 다시 실행하면 이어서 받음)
set -e
WORK=${1:-/tmp/career}; U=${UNIV_N:-200}; J=${COLLEGE_N:-30}
mkdir -p "$WORK/detail" "$WORK/list"
API=https://www.career.go.kr/cloud/api/major
SORT='sort=rdcnt,desc&sort=updt_dt,desc&sort=regist_dt,desc&sort=major_nm,asc&sort=likecnt,desc'   # 조회순(사이트의 '조회순'과 같음)
list() { curl -sS --max-time 60 -X POST -H 'Content-Type: application/json' -H 'Referer: https://www.career.go.kr/cloud/m/major/uList' \
  --data "{\"keyword\":\"\",\"selectedtab\":[],\"selectedSchool\":[\"$1\"],\"selectedEmp\":[]}" "$API/uSearch?size=100&page=$2&$SORT" -o "$WORK/list/$3"; sleep 1; }
list 100388 0 u0.json; list 100388 1 u1.json; list 100387 0 j0.json     # 100388 대학교, 100387 전문대학
python3 -I - "$WORK" "$U" "$J" <<'PY'
import json, sys
w, U, J = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
L = lambda fs: [x for f in fs for x in json.load(open(f'{w}/list/{f}'))['content']]
pick = lambda xs, n: [{'rank': i + 1, 'seq': x['seq'], 'name': x['major_nm'], 'univ_se': x['univ_se'], 'cl': x['major_cl1'], 'views': x['rdcnt']} for i, x in enumerate(xs[:n])]
T = pick(L(['u0.json', 'u1.json']), U) + pick(L(['j0.json']), J)
json.dump(T, open(f'{w}/targets.json', 'w'), ensure_ascii=False, indent=0); print('목록', len(T), '개')
PY
python3 -I -c "import json,sys;[print(x['seq']) for x in json.load(open(sys.argv[1]))]" "$WORK/targets.json" | while read s; do
  [ -s "$WORK/detail/$s.json" ] && continue
  for t in 1 2 3; do
    code=$(curl -sS --max-time 60 -H "Referer: https://www.career.go.kr/cloud/m/major/uView?seq=$s" -o "$WORK/detail/$s.part" -w '%{http_code}' "$API/uView?seq=$s" || true)
    if [ "$code" = 200 ] && python3 -I -c "import json,sys;json.load(open(sys.argv[1]))" "$WORK/detail/$s.part" 2>/dev/null; then mv "$WORK/detail/$s.part" "$WORK/detail/$s.json"; break; fi
    rm -f "$WORK/detail/$s.part"; sleep $((t*5))
  done
  sleep 1.5
done
echo "받은 학과: $(ls "$WORK"/detail/*.json | wc -l)"
