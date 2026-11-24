// 루트에서 쓰는 실행 스크립트 — Express 서버(server/)를 대신 켜 줍니다
//   node serve.js          → http://localhost:3000
//
// 화면(server/public/index.html)은 /api/* 를 부르므로 정적 서버만으로는 동작하지 않습니다.
// 이 스크립트가 하는 일: (1) node_modules 가 없으면 npm install
//                        (2) app.db 가 없으면 node seed.js
//                        (3) node server.js 실행
const { spawnSync, spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'server');
const run = (cmd, args) => spawnSync(cmd, args, { cwd: dir, stdio: 'inherit', shell: process.platform === 'win32' });

if (!fs.existsSync(path.join(dir, 'node_modules', 'express'))) {
  console.log('[serve] 처음 실행: npm install …');
  if (run('npm', ['install']).status !== 0) process.exit(1);
}
if (!fs.existsSync(path.join(dir, 'app.db'))) {
  console.log('[serve] DB 가 없어 시드를 넣습니다 …');
  if (run(process.execPath, ['seed.js']).status !== 0) process.exit(1);
}

console.log('[serve] http://localhost:3000  ← 브라우저에서 여세요 (끄려면 Ctrl + C)');
const child = spawn(process.execPath, ['server.js'], { cwd: dir, stdio: 'inherit' });
child.on('exit', (code) => process.exit(code ?? 0));
process.on('SIGINT', () => child.kill('SIGINT'));
