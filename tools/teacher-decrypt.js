// 잠긴 교사용 자료(teacher/)를 풀어서 teacher-src/ 로 되살립니다. 내용을 고친 뒤 teacher-encrypt.js 로 다시 잠급니다.
// TEACHER_CODE=교사용암호 node tools/teacher-decrypt.js
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const root = path.join(__dirname, '..'), src = path.join(root, 'teacher-src'), out = path.join(root, 'teacher'), code = process.env.TEACHER_CODE;
if (!code) { console.error('사용법: TEACHER_CODE=교사용암호 node tools/teacher-decrypt.js'); process.exit(1); }
const meta = JSON.parse(fs.readFileSync(path.join(out, 'meta.json'), 'utf8'));
const key = crypto.pbkdf2Sync(code, Buffer.from(meta.salt, 'base64'), meta.iter, 32, 'sha256');
const dec = buf => { const d = crypto.createDecipheriv('aes-256-gcm', key, buf.subarray(0, 12)); d.setAuthTag(buf.subarray(buf.length - 16)); return Buffer.concat([d.update(buf.subarray(12, buf.length - 16)), d.final()]); };
let content; try { content = JSON.parse(dec(Buffer.from(meta.data, 'base64')).toString('utf8')); } catch (e) { console.error('암호가 맞지 않습니다.'); process.exit(1); }
fs.mkdirSync(path.join(src, 'files'), { recursive: true });
for (const c of content.cards || []) for (const f of c.files || []) {
  f.src = f.src || f.name; fs.writeFileSync(path.join(src, 'files', f.src), dec(fs.readFileSync(path.join(out, 'files', f.bin))));
  delete f.bin; delete f.size; delete f.mime;
}
fs.writeFileSync(path.join(src, 'content.json'), JSON.stringify(content, null, 2) + '\n');
console.log('되살림 →', path.relative(root, src));
