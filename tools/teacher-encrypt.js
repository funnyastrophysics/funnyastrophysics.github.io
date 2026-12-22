// 교사용 자료실(teacher/)의 목록과 파일을 교사용 암호로 잠급니다(AES-GCM, 열쇠는 PBKDF2). 암호는 저장소에 적지 않습니다.
// TEACHER_CODE=교사용암호 node tools/teacher-encrypt.js            (teacher-src/ → teacher/meta.json, teacher/files/*.bin)
// teacher-src/content.json 모양:
//   {"cards": [{"icon": "cap|doc|list|folder|star|team", "title": "…", "desc": "…", "released": "릴리즈 시각(선택, 예: 2026-12-22 오후 3:36)", "uploaded": "교사용 자료실에 올린 시각(선택)",
//               "href": "/주소/"(누르면 이동, 선택), "soon": true(준비 중, 선택),
//               "files": [{"name": "화면에 보일 이름.pdf", "src": "teacher-src/files 안의 파일 이름"}](선택, href 없는 카드만)}]}
// teacher-src/ 는 저장소에 올리지 않습니다(.gitignore). 잃어버리면 tools/teacher-decrypt.js 로 되살립니다.
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const root = path.join(__dirname, '..'), src = path.join(root, 'teacher-src'), out = path.join(root, 'teacher'), code = process.env.TEACHER_CODE;
if (!code) { console.error('사용법: TEACHER_CODE=교사용암호 node tools/teacher-encrypt.js'); process.exit(1); }
const ITER = 200000, metaPath = path.join(out, 'meta.json'), filesOut = path.join(out, 'files');
let salt = crypto.randomBytes(16);
if (fs.existsSync(metaPath)) { try { salt = Buffer.from(JSON.parse(fs.readFileSync(metaPath, 'utf8')).salt, 'base64'); } catch (e) {} }
const key = crypto.pbkdf2Sync(code, salt, ITER, 32, 'sha256');
// 내용이 같으면 결과도 같게: iv는 내용과 열쇠로 정함
const enc = buf => { const iv = crypto.createHmac('sha256', key).update(buf).digest().subarray(0, 12), c = crypto.createCipheriv('aes-256-gcm', key, iv);
  return Buffer.concat([iv, c.update(buf), c.final(), c.getAuthTag()]); };
const MIME = { pdf: 'application/pdf', hwp: 'application/x-hwp', hwpx: 'application/hwp+zip', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  txt: 'text/plain;charset=utf-8', csv: 'text/csv;charset=utf-8', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', zip: 'application/zip' };
const content = JSON.parse(fs.readFileSync(path.join(src, 'content.json'), 'utf8')), used = new Set();
fs.mkdirSync(filesOut, { recursive: true });
for (const c of content.cards || []) for (const f of c.files || []) {
  const buf = fs.readFileSync(path.join(src, 'files', f.src));
  // 파일 이름이 드러나지 않게, 저장소에는 내용으로 만든 이름(.bin)으로 올림
  f.bin = crypto.createHmac('sha256', key).update('file:').update(buf).digest('hex').slice(0, 20) + '.bin';
  f.size = buf.length; f.mime = MIME[path.extname(f.name).slice(1).toLowerCase()] || 'application/octet-stream';
  fs.writeFileSync(path.join(filesOut, f.bin), enc(buf)); used.add(f.bin);
}
// 목록에서 빠진 파일은 지움
for (const f of fs.readdirSync(filesOut)) if (f.endsWith('.bin') && !used.has(f)) fs.unlinkSync(path.join(filesOut, f));
fs.writeFileSync(metaPath, JSON.stringify({ salt: salt.toString('base64'), iter: ITER, data: enc(Buffer.from(JSON.stringify(content))).toString('base64') }) + '\n');
console.log('카드', (content.cards || []).length, '개, 파일', used.size, '개 →', path.relative(root, out));
