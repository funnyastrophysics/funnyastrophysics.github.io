# JET Physics (jetphysics.kr)

이정태 선생님의 물리 수업 자료실 첫 화면입니다. 이 저장소는 **입구(첫 화면)만** 담고, 내용은 각 저장소에 있습니다.

| 주소 | 내용 | 저장소 |
|---|---|---|
| `/` | 이 첫 화면 (`index.html`) | funnyastrophysics.github.io (여기) |
| `/physimul/` | 시뮬레이션·측정 도구·기출문제 | funnyastrophysics/physimul |
| `/explorer/` | 탐구 주제 탐색기 | funnyastrophysics/explorer |
| `/book/?b=physics` | 교재 웹 뷰어(물리학). 나머지 세 권은 '준비 중' | 여기 `book/` (원고는 physimul `book` 브랜치) |

- 이 저장소에 도메인(`jetphysics.kr`)을 연결하면, 같은 계정의 다른 사이트(physimul, explorer)도 `jetphysics.kr/저장소이름/`으로 열리고 옛 `funnyastrophysics.github.io/...` 주소는 새 주소로 저절로 넘어갑니다.
- 링크는 `/physimul/`처럼 `/`로 시작하는 주소로 씁니다(도메인이 바뀌어도 그대로 동작).
- 일하는 방식과 비밀 유지 규칙은 physimul의 README 1절을 따릅니다. **수업 코드는 어디에도 적지 않습니다.**

## 교재 웹 뷰어 (`book/`)

- `book/index.html?b=<이름>`: 이름은 physics, mechanics, emq, advanced. 파일 안 `BOOKS` 표에서 `ready: true`인 책만 열림
- 쪽마다 WebP 그림으로 바꿔 **수업 코드로 암호화**(AES-GCM, PBKDF2 20만 번)한 `book/<이름>/p001.bin …`와 `meta.json`(차례·쪽 수도 암호화). PDF 자체는 올리지 않음
- 내려받기·인쇄 버튼 없음, 오른쪽 클릭·길게 눌러 저장·Ctrl+S/P·인쇄 막음(화면 캡처까지 막을 수는 없음)
- 필기: 보기/필기 모드, 펜 3색·형광펜 2색·지우개(획 지우기)·되돌리기. 애플 펜슬(펜)이 감지되면 손가락은 넘기기. 쪽 비율 좌표로 저장해서 화면 크기가 달라도 같은 자리
  - 이 기기의 브라우저 IndexedDB(`jet-book`)에 자동 저장(안 되면 localStorage). 메뉴에서 파일로 내보내기·가져오기
- 수업 코드는 기기의 `pq-code`(기출문제·탐구 주제 탐색기와 같은 이름)를 같이 씀
- 새 책 올리기(수업 코드는 저장소에 적지 않음):
  ```bash
  pip install pymupdf pillow
  python3 tools/book-render.py 교재.pdf /tmp/pages            # 쪽 그림(가로 1600px)
  PRACTICE_CODE=수업코드 node tools/book-encrypt.js /tmp/pages book/mechanics info.json
  ```
  info.json: `{"title":"역학과 에너지","w":1600,"h":2263,"offset":책1쪽의PDF쪽-1,"toc":[["이름", PDF쪽번호], …]}`. 그다음 `BOOKS`에서 `ready: true`
- 표지 그림: `book/covers/<이름>.webp`(가로 480px)
