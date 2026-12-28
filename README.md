# JET Physics (jetphysics.kr)

이정태 선생님의 물리 수업 자료실 첫 화면입니다. 이 저장소는 **입구(첫 화면)만** 담고, 내용은 각 저장소에 있습니다.

| 주소 | 내용 | 저장소 |
|---|---|---|
| `/` | 이 첫 화면 (`index.html`) | funnyastrophysics.github.io (여기) |
| `/physimul/` | 시뮬레이션·측정 도구·기출문제 | funnyastrophysics/physimul |
| `/explorer/` | 탐구 주제 탐색기. 첫 화면에서는 '진로·진학 탐색' 카드의 '탐구 주제 찾아보기' 버튼(같은 카드에 '학과정보 탐색'(`/career/`), '2028 대입 한눈에'(`/physimul/admission/`), '대학 입결'(`/physimul/ipkyul/`, 2026-12-15 연결. 수업 코드로 잠긴 2023~2026 수시 입결), 맨 끝에 '우리 학교 교육과정'(2027년 1월 오픈 예정 표시, 2027년 1~2월 자료 받기로 함)) | funnyastrophysics/explorer |
| `/book/?b=physics`·`mechanics`·`emq`·`advanced` | 교재 웹 뷰어 4권(2026-12-16 모두 새 판으로) | 여기 `book/` (원고는 physimul `book` 브랜치) |
| `/career/` | 학과정보 탐색(커리어넷 학과정보 354개). 첫 화면 '진로·진학 탐색' 카드의 버튼 | 여기 `career/` |
| `/teacher/` | 교사용 자료실(숨은 화면). 첫 화면에는 링크 없음 | 여기 `teacher/` |

- 이 저장소에 도메인(`jetphysics.kr`)을 연결하면, 같은 계정의 다른 사이트(physimul, explorer)도 `jetphysics.kr/저장소이름/`으로 열리고 옛 `funnyastrophysics.github.io/...` 주소는 새 주소로 저절로 넘어갑니다.
- 링크는 `/physimul/`처럼 `/`로 시작하는 주소로 씁니다(도메인이 바뀌어도 그대로 동작).
- 일하는 방식과 비밀 유지 규칙은 physimul의 README 1절을 따릅니다. **수업 코드는 어디에도 적지 않습니다.**

## 교재 웹 뷰어 (`book/`)

- `book/index.html?b=<이름>`: 이름은 physics, mechanics, emq, advanced. 파일 안 `BOOKS` 표에서 `ready: true`인 책만 열림
- 쪽마다 WebP 그림으로 바꿔 **수업 코드로 암호화**(AES-GCM, PBKDF2 20만 번)한 `book/<이름>/p001.bin …`와 `meta.json`(차례·쪽 수도 암호화). PDF 자체는 올리지 않음
- 내려받기·인쇄 버튼 없음, 오른쪽 클릭·길게 눌러 저장·Ctrl+S/P·인쇄 막음(화면 캡처까지 막을 수는 없음)
- 필기: 보기/필기 모드, 펜 3색·형광펜 2색·지우개(획 지우기)·되돌리기. 애플 펜슬(펜)이 감지되면 손가락은 넘기기. 쪽 비율 좌표로 저장해서 화면 크기가 달라도 같은 자리
  - 이 기기의 브라우저 IndexedDB(`jet-book`)에 자동 저장(안 되면 localStorage). **파일로 내보내기·가져오기는 없음**(2026-12-15 선생님 결정: 교재와 필기가 기기 밖 파일로 나가지 않게)
- 수업 코드는 기기의 `pq-code`(기출문제·탐구 주제 탐색기와 같은 이름)를 같이 씀
- 새 책 올리기(수업 코드는 저장소에 적지 않음):
  ```bash
  pip install pymupdf pillow
  python3 tools/book-render.py 교재.pdf /tmp/pages            # 쪽 그림(가로 1600px)
  PRACTICE_CODE=수업코드 node tools/book-encrypt.js /tmp/pages book/mechanics info.json
  ```
  info.json: `{"title":"역학과 에너지","w":1600,"h":2263,"offset":책1쪽의PDF쪽-1,"toc":[["이름", PDF쪽번호], …]}`. 그다음 `BOOKS`에서 `ready: true`
- 표지 그림: `book/covers/<이름>.webp`(가로 480px)
- **두 쪽 보기**(2026-12-16): 위쪽 막대 '보기·필기' 바로 옆 '📖 두 쪽' 단추(좁은 화면은 📖만). 실제 책처럼 왼쪽 짝수·오른쪽 홀수 PDF 쪽(표지는 오른쪽에 혼자, 책 1쪽 = PDF 7쪽이라 홀수 쪽이 오른쪽). `body.two`, 쪽 폭 `--pw2`(쪽 크기 단계마다), 기기에 기억(`jb-two`), 위쪽 쪽 번호는 '88–89쪽'. 가로 화면·PC용
- **쪽 추천 시뮬레이션**(2026-12-16): `tools/book-sims.py <교재.pdf> book/<이름>/sims.json`이 쪽마다 글자의 낱말 점수로 시뮬레이션을 고름(낱말 표 `KW`). 뷰어는 그 절(`sims` 표)에 짝지은 것을 먼저, 그 안에서 쪽 낱말 순으로 늘어놓고 맨 앞을 오른쪽 아래 단추에 '🔬 이름'으로 보여 줌(★ 이 쪽 추천). 링크 끝 `?book=<이름>` → 시뮬레이션 왼쪽 위가 '← 교재로 돌아가기'(physimul `src/theme.html`). 새 판을 올리면 sims.json도 다시 만들 것
- **이 단원의 시뮬레이션**(2026-12-15): `BOOKS`의 `sims` 표 = [[절이 시작하는 PDF 쪽, [시뮬레이션 이름…]], …]. 보고 있는 쪽이 속한 절에 시뮬레이션이 있으면 오른쪽 아래 '🔬 시뮬레이션' 단추(필기 중에는 숨김) → `/physimul/sim/<이름>/`. 빈 목록 칸은 단원 첫 쪽·부록처럼 단추를 숨길 곳. 새 책을 올리면 차례를 보고 이 표를 만들 것
- 교재 그림이 PDF보다 큰 까닭: 글자를 복사하거나 PDF를 빼 가지 못하게 쪽마다 가로 1600px 그림(WebP)으로 바꿔 올리기 때문(고급 물리학 PDF 3MB → 그림 29MB). 학생 기기는 보는 쪽 근처만 받음

## 사이트 아이콘과 교사용 자료실 (2026-12-15)

- 아이콘 원본은 `favicon.svg`(JT만, 브라우저 탭용)와 `jt-physics.svg`(JT + physics, 첫 화면 왼쪽 위·홈 화면용). 둘 다 글자를 선으로 바꿔 두어 기기마다 모양이 같음
  - `favicon.ico`(16·32·48)와 `apple-touch-icon.png`(180, 모서리 없는 네모. 아이폰이 알아서 둥글게 깎음)는 위 SVG를 그림으로 바꾼 것
  - 도메인 맨 위(`/favicon.ico`, `/apple-touch-icon.png`)에 있어서, 아이콘을 따로 정하지 않은 `/physimul/`·`/explorer/` 화면도 같은 아이콘을 씀
- 아이콘 자리: 휴대폰 48칸·태블릿 60칸은 왼쪽 위 모서리, 넓은 PC(1240칸 이상)는 100칸 크기로 'JET Physics' 글자 덩어리 왼쪽 약 120칸 떨어진 곳(좁으면 왼쪽 끝에서 40칸)
- **숨은 기능:** 첫 화면 왼쪽 위 JT 아이콘을 2초 안에 5번 누르면 화면이 아이콘 속으로 '후루룩' 빨려 들어가고 `/teacher/`로 넘어감(`index.html` 맨 아래 스크립트). 넘어간 화면은 빛이 걷히며 나타남(`sessionStorage`의 `jt-warp`). 학생들이 눌러 보지 않도록 1~4번째 누를 때는 아무 반응이 없음(모양·손가락 모양 커서 그대로)
- `teacher/index.html`: '뒤로 링크 → h1 → p.hint' 순서라 physimul의 공통 테마 조각(`src/theme.html`)을 그대로 붙여 넣음. 조각을 고치면 여기도 다시 붙여 넣기
- **교사용 암호로 잠금**(수업 코드와 다른 암호, 2026-12-15). 암호는 저장소 어디에도 적지 않음. 선생님이 대화에서 알려 주심
  - 화면: 암호를 넣어야 카드 목록이 보임. '이 기기에서 기억하기'를 고르면 기기에 저장(`localStorage`의 `jt-teacher`), 안 고르면 창을 닫으면 잊음. '이 기기에서 잠그기'로 지움
  - `teacher/meta.json`: 카드 목록(AES-GCM, PBKDF2 20만 번). `teacher/files/<내용으로 만든 이름>.bin`: 잠근 파일(원래 이름은 잠긴 목록 안에만 있음). 누르면 기기에서 풀어서 원래 이름으로 내려받음
  - 원본은 `teacher-src/`(`content.json`, `files/`). **저장소에 올리지 않음**(.gitignore). 작업 공간이 새로 시작되면 되살려서 고침:
    ```bash
    TEACHER_CODE=교사용암호 node tools/teacher-decrypt.js   # teacher/ → teacher-src/
    # teacher-src/content.json을 고치고, 올릴 파일은 teacher-src/files/에 넣기
    TEACHER_CODE=교사용암호 node tools/teacher-encrypt.js   # teacher-src/ → teacher/ (목록에서 뺀 파일의 .bin은 지움)
    ```
  - `content.json` 모양은 `tools/teacher-encrypt.js` 맨 위 설명. 카드: icon(cap·doc·list·folder·star), title, desc, href(누르면 이동) 또는 soon(준비 중) 또는 files(내려받을 파일 목록)
  - 학생 이름이 든 세특처럼 개인 정보가 든 파일은 잠그더라도 올리지 않음(예시·양식·작성 도움 자료만)

## 학과정보 자료 (`career/`, 2026-12-15 모음)

- `career/majors.json`: 커리어넷(한국직업능력연구원) 학과정보를 조회순으로 모은 것. **대학교 전체 304개(1~304위), 전문대학 1~50위**(354개). 1~200위·1~30위는 2026-12-15에 모은 그대로 두고, 2026-12-18에 그 밖의 대학교 학과와 전문대학 31~50위를 그날 조회순으로 이어 붙임(앞의 230개는 다시 받지 않음)
  - 학과마다: rank(학교 종류 안 순위), type(대학교/전문대학), field(계열), views, summary(학과 개요), characteristics(학과 특성), interest(흥미와 적성), subjects2022(관련 고교 선택 과목, **2022 개정만**: 일반·진로·융합 선택) + subjects2022Source(커리어넷이 밝힌 원출처), univSubjects(대학 주요 교과목), qualifications(관련 자격증), jobs(관련 직업), after(졸업 후 진출 분야), url(원래 페이지)
  - 원본에도 내용이 없어 빈 칸: 자율전공학부의 선택 과목, 교양자연과학부의 대학 교과목, 실용음악·작곡·무용·국악 계열의 자격증
  - 관련 세부 학과는 아직 모으지 않음(선생님이 미뤄 둠)
  - subjects2022는 과목 목록(`subjects`)과 원문 끝의 '등' 여부(`more`). 원본의 오타·띄어쓰기 차이(역학과 메너지, 법과사회, 영어프=영어Ⅱ 등)는 `extract.py`의 `FIX`와 띄어쓰기 맞추기로 바로잡음(157 → 124과목)
- `career/index.html` 학과정보 탐색 화면(2026-12-15): 대학교/전문대학 탭, 찾기(학과 이름 → 직업·자격증·대학 교과목·진출 분야 → 소개 글 순, 칸 오른쪽 × 단추로 지우기), 계열, 인기순/가나다순. 학과를 누르면 `#m=<seq>` 자세히(2022 개정 선택 과목은 보기만, 직업을 누르면 그 직업으로 다시 찾기). 고른 조건은 `sessionStorage`의 `career-state`
  - **권장 도서·관련 세부 학과**(2026-12-15): 강원도교육청 고교학점제 지원센터 진로학업설계 가이드(교육청 제공, 가져다 써도 된다고 선생님 확인)에서 164개 학과·2,410권을 모아(`career/gwe-guide.json`, `tools/career/gwe-crawl.js`) `tools/career/gwe-merge.py`로 합침 → majors.json의 `books`·`related`. 이름이 같은 학과, 끝말만 다른 학과(간호과↔간호학과), 직접 확인한 짝(`MANUAL`)만 짝지어 230개 중 141개. '관련 세부학과' 목록으로 짝짓기는 엉뚱한 짝이 나와 쓰지 않음. 출처는 화면 맨 아래 한 줄
  - 자세히 보기 끝: '추천 진로 활동'(커리어넷 `careerAct`, majors.json의 `activities`), '이 학과 선배들의 탐구 주제 보기'(→ `/explorer/#major=<학과 이름에서 끝의 과·학부를 뗀 낱말>`, 탐구 주제 탐색기가 학과 이름으로 찾음)
  - '내 과목으로 추천'과 '고교 선택 과목으로 찾기'는 만들었다가 선생님 뜻으로 뺌(2026-12-15). 자세히 보기에서 과목을 보는 것으로 충분
  - 위쪽은 공통 테마 조각 + `<!--READER-->` 조각(쌓인 책 위에서 책을 읽는 아이, 책에서 피어오르는 빛 알갱이). 목록에서만 보이고 자세히 볼 때는 띠가 얇아짐
  - 화면 맨 아래에 출처(커리어넷)와 모은 날, 학과마다 '커리어넷에서 더 보기' 링크
- **가이드의 '진로 탐색 활동'**(2026-12-18): `gwe-merge.py`가 커리어넷 '추천 진로 활동'에 없는 것만 `guideActs`로 넣고, 학과 화면 맨 뒤 '진로 탐색 활동'에 보임(49개 학과, 139개). 이름이 달라 직접 짝지은 학과는 `MANUAL`(반도체학과↔반도체공학과, 치기공학과↔치과기공학과, 의류ㆍ의상학과↔의류학과, 스포츠마케팅학과↔스포츠 경영․마케팅학과 등)
- 진로·진학 센터의 '메디컬 한눈에' 칸(2026-12-28): `/physimul/medical/`로 연결. 칸이 7개가 되어 마지막 '유용한 사이트'는 한 줄을 다 씀(`.item.links{grid-column:1/-1}`, 600px 이상에서 링크 3개를 가로로).
- 진로·진학 센터의 '유용한 사이트' 칸: 대학어디가, 대학입결검색기(링크만, 내용은 가져오지 않음), 진로학업설계 가이드
- 다시 모으기(작업 공간 인터넷 허용 목록에 `www.career.go.kr` 필요, 230개에 15분쯤):
  ```bash
  bash tools/career/fetch.sh /tmp/career        # 목록·학과별 상세(작업 폴더는 올리지 않음: 상담 글 등 다른 내용도 있음)
  python3 tools/career/extract.py /tmp/career   # → career/majors.json
  ```

## 화면 밝기 (다크 모드, 2026-12-15)

- 첫 화면·교재·학과정보·교사용 화면에 physimul의 `src/dark.html` 조각(`<!--JET-DARK-HEAD-->`, `<!--JET-DARK-->`)이 들어 있음. 밤하늘 띠 오른쪽 위 '◐ 자동 / ☀ 밝게 / ☾ 어둡게'. 고른 값은 `localStorage`의 `jet-theme`(physimul·탐구 주제 탐색기와 같이 씀)
- 교재 뷰어는 띠가 없어 단추가 없고, 다른 화면에서 고른 밝기를 따름. 쪽 그림은 흰 종이 그대로
- 조각을 고치면: physimul에서 `python3 src/dark_put.py src/dark.html <이 저장소의 index.html book/index.html career/index.html teacher/index.html>`

## 세특 작업대 내려받기 (교사용 자료실 '세특 자료', 2026-12-15)

- 비공개 저장소 `funnyastrophysics/transcript`의 `app/index.html`(세특 작업대)을 `app/subjects.json`(과목 목록)과 **한 파일로 묶어**(따로 열어도 과목 목록이 뜨게) 교사용 암호로 잠가 올림. 작업대에는 학생 정보가 없음(학생 이름·메모는 쓰는 사람 브라우저에만 저장)
- '최신판' = transcript에서 `app/index.html`을 **가장 최근에 고친 가지**(작업 가지가 main에 합쳐지지 않고 쌓이므로). 2026-12-15 기준 `claude/kind-cray-jtsycy`(창체는 `claude/changche`, 세특 파일은 고치지 않음)
- 새 판 올리기(이 세션에 transcript를 붙인 뒤):
  ```bash
  # 가지마다 app/index.html을 마지막으로 고친 때 보기 → 가장 최근 가지 고르기
  for b in $(gh api "repos/funnyastrophysics/transcript/branches?per_page=100" --jq '.[].name'); do echo "$b $(gh api "repos/funnyastrophysics/transcript/commits?sha=$b&path=app/index.html&per_page=1" --jq '.[0].commit.committer.date')"; done
  git -C /home/user/transcript fetch --depth=200 origin <가지> && git -C /home/user/transcript checkout -B seteuk-latest FETCH_HEAD
  TEACHER_CODE=교사용암호 node tools/teacher-decrypt.js      # teacher-src/가 없을 때
  python3 tools/seteuk-pack.py /home/user/transcript         # teacher-src/files/seteuk.html, 카드 설명·파일 이름(고친 날) 갱신
  TEACHER_CODE=교사용암호 node tools/teacher-encrypt.js      # 예전 판 .bin은 저절로 지워짐
  ```
- 새 판을 올릴 때는 `content.json` '세특 작업실' 카드의 `released`(카드에 보이는 릴리즈 날짜, 예: `2026-12-17 오후 4:36`, 빌드 번호는 적지 않음 — 선생님 요청)도 고침. 창체 작업실도 같은 꼴(날짜와 시각만). `uploaded`에는 교사용 자료실에 올린 시각(한국 시간)을 적음(2026-12-22부터, 선생님 요청). 내려받는 파일 이름에는 날짜를 넣지 않음(세특작업대_by_funnyastro.html, 창체작업대_by_funnyastro.html). 창체 파일에는 빌드 표시가 없으니, 함께 받은 세특 파일의 `SETEUK_BUILD` 커밋 시각(같은 저장소 상태에서 함께 만든 배포 파일)을 씀. 날짜는 파일 속 `SETEUK_BUILD`의 커밋을 transcript 저장소에서 찾아 한국 시간으로.
- **2026-12-16부터는 선생님이 '배포용 한 파일(전체판)'을 직접 줌**(transcript의 `tools/make_standalone.py`로 만든 것, 과목 자료가 안에 들어 있음). 그때는 묶지 않고 그 파일을 그대로 `teacher-src/files/seteuk.html`에 넣고 `content.json`의 '세특 자료' 카드 설명·파일 이름(날짜)을 고친 뒤 `teacher-encrypt.js`
- `seteuk-pack.py`는 작업대의 `fetch("subjects.json")` 한 곳을 찾아 바꿈. 작업대가 바뀌어 그곳을 못 찾으면 멈추니 도구를 고칠 것

## 탐구활동 추천 사이드바 (`ai/ai.js`)
- 학과정보 탐색(`career/`)과 진로·진학 센터(`jinro/`)에 `<script src="/ai/ai.js" defer>`로 붙어 있음. 오른쪽 아래 '💡 탐구활동 추천'.
- ① 지금 보는 학과(`window.JET_AI_MAJOR`) 선배들의 탐구 주제를 과목별로, ② 관심 낱말로 비슷한 주제 찾기(글자 두 개씩 조각 유사도, 브라우저 안에서만 계산). 자료는 `/explorer/data.bin`을 수업 코드(`pq-code`)로 풀어서 씀.
- ③ '✨ AI로 계획 세우기'는 **학생이 자기 API 키(BAZE `baze_…` 또는 Claude `sk-ant-…`)를 연결했을 때만** 보임. 키 모양으로 보낼 곳을 정함(BAZE는 `https://api.baze.co/v1/gateway/claude/v1/messages/`, Anthropic 형식 그대로). 키는 학생 브라우저(localStorage 또는 창을 닫으면 지워지는 sessionStorage)에만 저장. 저장소·사이트에 키를 넣지 않음.

## 검색에 안 나오게 하기
- 선생님 뜻: 구글·네이버 등에서 사이트가 검색되지 않게 함. **새 화면을 만들면 `<head>`에 `<meta name="robots" content="noindex, nofollow">`를 꼭 넣기.**
- `robots.txt`: AI 수집 로봇은 전체 금지. 검색 로봇은 막지 않음(막으면 noindex 표시를 못 읽어서 주소만 검색에 남을 수 있음).

## 💬 한마디 남기기 (`fb/fb.js`)
- 수업 자료실(`class/`)과 진로·진학 센터(`jinro/`) 맨 아래(footer 위)에 붙는 익명 후기 칸. `<script src="/fb/fb.js" defer>`.
- 보낸 글은 선생님 구글 설문지(질문 하나 "사이트에 한마디 남겨 주세요.")로 바로 들어감(`fetch` no-cors로 `formResponse`에 보냄). 결과는 구글 설문지 '응답' 탭에서 봄.
- 설문지를 바꾸면 `fb.js` 맨 위 `FORM`(…/formResponse 주소)과 `ENTRY`(질문 번호)만 고치기. 같은 기기에서 30초에 한 번, 300자까지.

## 학과별 「읽어 볼 논문」 (2026-12-21, 수업 코드로 잠금)
- 학과 화면 맨 뒤 '읽어 볼 논문'(최대 10편, 처음 5편 + 더 보기). 제목을 누르면 DBpia 검색(새 탭). 수업 코드(`pq-code`, 기출문제와 같음)로 잠금: `career/papers.bin`(gzip → AES-GCM), `career/papers-meta.json`(salt·학과별 편수, 0편 학과는 칸을 감춤)
- 자료: 선생님이 주신 「2026년 학종 과제연구대비 DBpia 학문분야별 상위 150위 논문자료집」(2025 다운로드 상위, 같은 제목 합쳐 10,277편). 원본 엑셀과 중간 자료는 저장소에 올리지 않음(배포 조건이 확실하지 않아 선생님이 수업 코드로 잠그기로 정함)
- 만든 순서: 다국어 임베딩 모델(intfloat/multilingual-e5-large, ONNX, 작업 공간에서 직접 실행)로 논문 '제목(학술지)'과 학과 '이름·개요·대학 교과목·관련 직업'을 비교(코사인 유사도, 흔한 논문 깎고 학과별 표준점수 3.0 이상) → 그 논문과 가장 가까운 학과보다 0.01 이상 덜 가까우면 뺌 → 학과별 후보를 사람처럼 읽어 뜻 점검(모자라면 후보 더 뽑아 다시) → 전수 검사. 논문마다 분야(DBpia 69분야, 원래 분류가 틀린 1,412편은 고침)와 계열도 붙임
- 다시 잠그기: `PRACTICE_CODE=수업코드 node tools/career/papers-encrypt.js <학과별 논문.json>` (입력 모양은 스크립트 첫머리)
