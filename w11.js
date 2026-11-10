// W11 구현 워밍업 — 태그 칩 만들기 (15분 · 시간 재기 · 혼자)
//
// 1. 아래 ___ 두 곳을 채웁니다. ___ 한 자리가 여러 줄이 되어도 됩니다.
// 2. 저장하고 터미널에서:  node w11.js
// 3. 찍힌 세 줄이 슬라이드 15장 「이렇게 찍히면 정답」 과 같으면 끝.
//    정답 줄은 이 파일에 없습니다. 데이터를 먼저 읽고, 화면의 숫자가 왜 그렇게 나오는지부터 찾으세요.
// 4. 걸린 시간을 PLAN.md 「워밍업 기록」 에.

const places = [
  { name: '별다방 돈암점', tags: ['조용함', '콘센트', '넓음'] },
  { name: '뜰안에 커피',   tags: ['조용함', '분위기', '조용함'] },
  { name: '카페 미도',     tags: ['가성비', '콘센트 '] },
  { name: '하늘정원',      tags: ['무료', '조용함'] },
  { name: '지하 열람실',   tags: null },
  { name: '스터디카페 온', tags: [] },
];

// ① 태그마다 숫자 세기 → { 태그: 숫자, … }
function countByTag(list) {
  const counts = {};
  for (const place of list) {
    if (!place.tags) continue;                                   // tags 가 null 인 곳은 건너뜀
    const unique = new Set(place.tags.map(t => t.trim()));       // 공백 제거 + 같은 곳의 중복 태그는 1번만
    for (const tag of unique) counts[tag] = (counts[tag] ?? 0) + 1;
  }
  return counts;
}

// ② 그 결과 → 칩 버튼에 쓸 글자 하나
function chips(counts) {
  const entries = Object.entries(counts);
  if (entries.length === 0) return '아직 태그가 없어요';
  return entries
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'ko'))   // 숫자 많은 순, 같으면 가나다
    .map(([tag, n]) => `${tag} (${n})`)
    .join(' · ');
}

console.log(countByTag(places));
console.log(chips(countByTag(places)));
console.log(chips(countByTag([])));

// 시간이 남으면 — 1곳뿐인 태그는 빼고, 끝에 「외 n개」 로 묶어 보세요.
