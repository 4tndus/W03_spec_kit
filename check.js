const path = require('path');
let app;
try {
  app = require(path.join(__dirname, 'bughunt.js'));
} catch (e) {
  console.log('bughunt.js 를 읽지 못했습니다: ' + e.message);
  process.exit(1);
}
const { state, getVisible, stateOf, cardHTML, render } = app;

function reset() {
  Object.assign(state, { loading: false, error: null, keyword: '', onlyQuiet: false, sortBy: 'rating' });
}

const tests = [
  {
    label: '체크를 끈 채 그냥 열면 8곳 전부',
    run: () => { reset(); return getVisible().length; },
    ok: (v) => v === 8,
    hint: '체크가 꺼져 있을 때도 걸러지고 있지 않나요?',
  },
  {
    label: '체크를 켜면 조용함 태그가 있는 5곳만',
    run: () => { reset(); state.onlyQuiet = true; const v = getVisible(); return v.length + '곳 · 전부 조용함: ' + v.every(p => p.tags.includes('조용함')); },
    ok: (v) => v === '5곳 · 전부 조용함: true',
    hint: '체크를 켰을 때만 조용함 태그로 걸러야 합니다.',
  },
  {
    label: '없는 이름을 검색하면 「찾는 공간이 없어요」',
    run: () => { reset(); state.keyword = 'ㅋㅋㅋ'; return stateOf(getVisible()) + ' / ' + render().trim(); },
    ok: (v) => v === 'empty / 찾는 공간이 없어요',
    hint: '비었는지는 어느 목록으로 판단해야 하나요 — 전체? 지금 보이는 것?',
  },
  {
    label: '리뷰가 없는 곳의 카드에는 「아직 리뷰가 없어요」',
    run: () => { reset(); const p = state.places.find(p => p.reviews.length === 0); return cardHTML(p).trim(); },
    ok: (v) => v.includes('아직 리뷰가 없어요') && !v.includes('null'),
    hint: 'avg 가 null 인 경우는 다른 문구여야 합니다. 0 이 아니라 null 입니다.',
  },
  {
    label: '리뷰 많은 순 — 첫째는 공학관 스터디룸',
    run: () => { reset(); state.sortBy = 'count'; return getVisible()[0].name; },
    ok: (v) => v === '공학관 스터디룸',
    hint: '리뷰 수가 큰 것이 앞에 와야 합니다.',
  },
  {
    label: '이름순 — 가나다 순서',
    run: () => { reset(); state.sortBy = 'name'; const v = getVisible().map(p => p.name); return v.every((n, i) => i === 0 || v[i - 1].localeCompare(n, 'ko') <= 0) ? '가나다 순' : v.join(' / '); },
    ok: (v) => v === '가나다 순',
    hint: '한글 이름은 localeCompare 로.',
  },
];

const line = '─'.repeat(60);
let pass = 0;

console.log('');
console.log(line);
for (const t of tests) {
  let got, err = null;
  try { got = t.run(); } catch (e) { err = e.message; }
  const good = err === null && t.ok(got);
  if (good) pass++;
  console.log((good ? '  ✅ ' : '  ❌ ') + t.label);
  if (!good) {
    console.log('       나온 값: ' + (err ? '에러 — ' + err : String(got)));
    console.log('       힌트  : ' + t.hint);
  }
}
console.log(line);
console.log(pass === tests.length
  ? `  ${pass} / ${tests.length} — 다 맞았습니다. node bughunt.js 로 눈으로도 한 번 더.`
  : `  ${pass} / ${tests.length} — ❌ 줄의 장면을 bughunt.js 에서 다시 보세요.`);
console.log(line);
console.log('');
