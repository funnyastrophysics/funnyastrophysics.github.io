// 학과별 「읽어 볼 논문」을 수업 코드로 잠급니다(gzip → AES-256-GCM, 열쇠는 PBKDF2-SHA256 20만 번). 수업 코드는 저장소에 적지 않습니다.
//   PRACTICE_CODE=수업코드 node tools/career/papers-encrypt.js <학과별 논문.json>
//   입력(저장소에 올리지 않음): [{"seq": "23", "papers": [{"t": 제목, "j": 학술지, "y": 연도, "f": 분야}, ...]}, ...]
//   → career/papers.bin(잠근 목록), career/papers-meta.json(salt, 학과별 편수 — 편수가 0인 학과는 화면에서 칸을 감춤)
// 자료: DBpia 학문분야별 다운로드 상위 목록(2025) → AI 임베딩으로 학과와 짝짓기 → 뜻 점검·전수 검사(2026-12-21)
const fs = require('fs'), path = require('path'), crypto = require('crypto'), zlib = require('zlib');
const code = process.env.PRACTICE_CODE, input = process.argv[2];
if (!code || !input) { console.error('사용법: PRACTICE_CODE=… node tools/career/papers-encrypt.js <학과별 논문.json>'); process.exit(1); }
const out = path.join(__dirname, '..', '..', 'career'), metaPath = path.join(out, 'papers-meta.json'), ITER = 200000;
let salt = crypto.randomBytes(16);
if (fs.existsSync(metaPath)) { try { salt = Buffer.from(JSON.parse(fs.readFileSync(metaPath, 'utf8')).salt, 'base64'); } catch (e) {} }
const key = crypto.pbkdf2Sync(code, salt, ITER, 32, 'sha256');
const enc = buf => { const iv = crypto.createHmac('sha256', key).update(buf).digest().subarray(0, 12), c = crypto.createCipheriv('aes-256-gcm', key, iv);
  return Buffer.concat([iv, c.update(buf), c.final(), c.getAuthTag()]); };
const L = JSON.parse(fs.readFileSync(input, 'utf8')), map = {}, counts = {};
L.forEach(x => { map[x.seq] = x.papers; counts[x.seq] = x.papers.length; });
fs.writeFileSync(path.join(out, 'papers.bin'), enc(zlib.gzipSync(Buffer.from(JSON.stringify(map)), { level: 9, mtime: 0 })));
fs.writeFileSync(metaPath, JSON.stringify({ salt: salt.toString('base64'), iter: ITER, source: 'DBpia 학문분야별 다운로드 상위 목록(2025)', counts }) + '\n');
console.log('학과', L.length, '· 논문', L.reduce((a, x) => a + x.papers.length, 0), '→ career/papers.bin');
