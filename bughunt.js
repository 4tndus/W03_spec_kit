// ─────────────────────────────────────────────────────────────
//  Week 11 실습 — 버그 사냥
//
//  실행 방법:  이 파일이 있는 폴더에서
//              node bughunt.js
//
//  AI 에게 "검색 · 조용함 체크 · 정렬이 되는 공간 목록 화면을 만들어 줘"
//  라고 했더니 아래 코드를 만들어 줬습니다. 내 프로젝트의 index.html 과
//  같은 모양(state → getVisible → stateOf → cardHTML → render)입니다.
//  에러 없이 돌아가지만, 몇 군데가 요구사항과 다릅니다.
//  몇 군데인지는 알려 드리지 않습니다.
//
//  요구사항
//   · 검색창에 친 글자가 이름에 들어 있는 곳만 보인다. 지우면 전부 다시.
//   · 「조용한 곳만」 체크를 켜면 조용함 태그가 있는 곳만, 끄면 전부.
//   · 정렬 메뉴: 평점순(높은 순) · 리뷰 많은 순 · 이름순(가나다).
//   · 검색 · 체크 결과가 하나도 없으면 「찾는 공간이 없어요」.
//   · 리뷰가 없는 곳의 카드에는 「아직 리뷰가 없어요」.
// ─────────────────────────────────────────────────────────────

const places = [
  { id: 1, name: '중앙도서관 3층 열람실', tags: ['조용함', '콘센트'],        reviews: [] },
  { id: 2, name: '카페 미도',            tags: ['카페', '콘센트'],          reviews: [{ rating: 5 }, { rating: 4 }] },
  { id: 3, name: '학생회관 라운지',       tags: ['넓음', '소파'],            reviews: [{ rating: 3 }, { rating: 4 }, { rating: 4 }] },
  { id: 4, name: '성북천 벤치',           tags: ['야외', '조용함'],          reviews: [{ rating: 5 }] },
  { id: 5, name: '공학관 스터디룸',       tags: ['조용함', '콘센트', '예약'], reviews: [{ rating: 4 }, { rating: 5 }, { rating: 5 }, { rating: 4 }] },
  { id: 6, name: '돈암 북카페',           tags: ['카페', '조용함'],          reviews: [] },
  { id: 7, name: '아리랑 도서관',         tags: ['조용함', '콘센트'],        reviews: [{ rating: 4 }, { rating: 4 }] },
  { id: 8, name: '정문 앞 편의점 테라스', tags: ['야외'],                   reviews: [{ rating: 2 }, { rating: 3 }] },
];

const state = {
  loading: false,
  error: null,
  places: places,
  keyword: '',        // 검색창
  onlyQuiet: false,   // 「조용한 곳만」 체크
  sortBy: 'rating',   // 'rating' | 'count' | 'name'
};

/* ── 평균 평점 · 리뷰 수 ───────────────────────────────── */
function statsOf(place) {
  const count = place.reviews.length;
  if (count === 0) return { count: 0, avg: null };   // 리뷰 없음 ≠ 0점
  const sum = place.reviews.reduce((s, r) => s + r.rating, 0);
  return { count, avg: Math.round((sum / count) * 10) / 10 };
}

/* ── 검색 · 필터 · 정렬 ─────────────────────────────────── */
function getVisible() {
  let list = state.places;

  const k = state.keyword.trim();
  if (k !== '') list = list.filter(p => p.name.includes(k));

  if (state.onlyQuiet) list = list.filter(p => p.tags.includes('조용함'));

  const compare = {
    rating: (a, b) => (statsOf(b).avg ?? -1) - (statsOf(a).avg ?? -1),
    count:  (a, b) => statsOf(b).count - statsOf(a).count,
    name:   (a, b) => a.name.localeCompare(b.name, 'ko'),
  };
  return [...list].sort(compare[state.sortBy]);
}

/* ── 화면 상태 판별 ─────────────────────────────────────── */
function stateOf(visible) {
  if (state.loading)              return 'loading';
  if (state.error)                return 'error';
  if (visible.length === 0)       return 'empty';
  return 'list';
}

/* ── 카드 한 장 ─────────────────────────────────────────── */
function cardHTML(place) {
  const { count, avg } = statsOf(place);
  const rating = count === 0 ? '아직 리뷰가 없어요' : `★ ${avg} · 리뷰 ${count}개`;
  return `  · ${place.name}  [${place.tags.join(' ')}]  ${rating}`;
}

/* ── 그리기 ─────────────────────────────────────────────── */
function render() {
  const visible = getVisible();
  const view = stateOf(visible);

  if (view === 'loading') return '  불러오는 중…';
  if (view === 'error')   return '  공간을 불러오지 못했어요';
  if (view === 'empty') {
    return state.keyword.trim() !== '' || state.onlyQuiet
      ? '  찾는 공간이 없어요'
      : '  아직 등록된 공간이 없어요';
  }
  return [`  전체 ${state.places.length}개 중 ${visible.length}개 표시`, ...visible.map(cardHTML)].join('\n');
}


// ═════════════════════════════════════════════════════════════
//  아래는 확인용 코드입니다. 여기는 고치지 마세요.
//  고칠 곳은 위의 함수들뿐입니다.
// ═════════════════════════════════════════════════════════════

const scenes = [
  { label: '[1] 그냥 열었을 때',                 set: { keyword: '', onlyQuiet: false, sortBy: 'rating' } },
  { label: '[2] 검색창에 「도서」',               set: { keyword: '도서' } },
  { label: '[3] 검색창을 다 지움',               set: { keyword: '' } },
  { label: '[4] 「조용한 곳만」 체크를 켬',        set: { onlyQuiet: true } },
  { label: '[5] 체크를 끔',                      set: { onlyQuiet: false } },
  { label: '[6] 없는 이름 「ㅋㅋㅋ」',             set: { keyword: 'ㅋㅋㅋ' } },
  { label: '[7] 검색을 지우고 정렬 → 리뷰 많은 순', set: { keyword: '', sortBy: 'count' } },
  { label: '[8] 정렬 → 이름순',                  set: { sortBy: 'name' } },
];

function show() {
  const line = '─'.repeat(60);
  console.log('');
  console.log(line);
  console.log('  공간 목록 화면 — 장면별 결과');
  console.log(line);
  for (const s of scenes) {
    Object.assign(state, s.set);
    console.log('');
    console.log('  ' + s.label);
    try {
      console.log(render());
    } catch (e) {
      console.log('  ⚠ 에러로 멈춤: ' + e.message);
    }
  }
  console.log('');
  console.log(line);
  console.log('  위의 요구사항과 다른 장면을 적어 두세요. 어느 장면 · 무엇이 다른가.');
  console.log(line);
  console.log('');
}

if (require.main === module) show();
module.exports = { state, statsOf, getVisible, stateOf, cardHTML, render };
