// 쪽 그림을 수업 코드로 암호화합니다(AES-GCM, 열쇠는 PBKDF2). 수업 코드는 저장소에 적지 않습니다.
// PRACTICE_CODE=수업코드 node tools/book-encrypt.js <그림 폴더> <내보낼 폴더(예: book/physics)> <info.json>
// info.json: {"title": "...", "w": 1600, "h": 2263, "toc": [["이름", pdf쪽번호(1부터)], ...]}  → 암호화해서 meta.json의 info에 넣음
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const [imgDir, outDir, infoFile] = process.argv.slice(2), code = process.env.PRACTICE_CODE;
if (!code || !imgDir || !outDir || !infoFile) { console.error('사용법: PRACTICE_CODE=… node tools/book-encrypt.js <그림 폴더> <내보낼 폴더> <info.json>'); process.exit(1); }
const ITER = 200000, metaPath = path.join(outDir, 'meta.json');
fs.mkdirSync(outDir, { recursive: true });
// 같은 수업 코드면 예전 salt를 그대로 써서 바뀐 쪽만 새 파일이 되게 함
let salt = crypto.randomBytes(16);
if (fs.existsSync(metaPath)) { try { salt = Buffer.from(JSON.parse(fs.readFileSync(metaPath, 'utf8')).salt, 'base64'); } catch (e) {} }
const key = crypto.pbkdf2Sync(code, salt, ITER, 32, 'sha256');
// 내용이 같으면 결과도 같게: iv는 내용과 열쇠로 정함
const enc = buf => { const iv = crypto.createHmac('sha256', key).update(buf).digest().subarray(0, 12), c = crypto.createCipheriv('aes-256-gcm', key, iv);
  return Buffer.concat([iv, c.update(buf), c.final(), c.getAuthTag()]); };
const files = fs.readdirSync(imgDir).filter(f => /^p\d{3}\.webp$/.test(f)).sort();
files.forEach((f, i) => fs.writeFileSync(path.join(outDir, 'p' + String(i + 1).padStart(3, '0') + '.bin'), enc(fs.readFileSync(path.join(imgDir, f)))));
const info = JSON.parse(fs.readFileSync(infoFile, 'utf8')); info.n = files.length;
fs.writeFileSync(metaPath, JSON.stringify({ salt: salt.toString('base64'), iter: ITER, info: enc(Buffer.from(JSON.stringify(info))).toString('base64') }) + '\n');
console.log(files.length, '쪽 암호화 →', outDir);
