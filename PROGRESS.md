# PROGRESS — 이름 · 도메인 · 서버 주소

이름:
도메인:
서버 주소:

## To-Do

- [ ] T1 — 확인:
- [ ] T2 — 확인:
- [x] T3 — 확인: 서버에서 npm install → added 109 packages, found 0 vulnerabilities
- [x] T4 — 확인: 서버에서 node seed.js → places : 12 · reviews: 30 · users  : 6
- [ ] T5 — 확인:
- [ ] T6 — 확인:
- [ ] T7 — 확인:
- [ ] T8 — 확인:
- [ ] T9 — 확인:

## 기록

<!--
기록 하나의 칸 (복사해서 아래에 추가)

- 어디서:
- 에러 원문:
- 내가 AI 에게 한 말:
- AI 가 알려 준 것 · 내가 한 것:
- 고친 뒤 확인:
- 내 말로 한 줄:
-->

### 기록 — server/public/index.html 의 load() · statsOf() 수정

- 어디서: server/public/index.html — `load()` 와 `statsOf()`
- 에러 원문: (없음 — 이 대화에는 에러 메시지가 나오지 않았음)
- 내가 AI 에게 한 말:
  - "① load() — 파일 셋을 읽던 여덟 줄을 지우고 한 줄로

    이거 index.html 수정할거야 원래 json 읽던 걸 데이터베이스에서 불러오게 할거라서 
    const [places, reviews, users] = await Promise.all([ … ]);
    state.places = places; state.reviews = …; state.users = …;

    원래 저렇게 되어잇던걸 이런 형식으로 수정해줘
    state.places = await fetch('/api/places').then(r => r.json());"
  - "② statsOf() — 안을 지우고 한 줄로
    return { count: place.count, avg: place.avg };

    이것도 수정해야되거든? 어느 부분 이거 어떻게 수정하는 건지 계획 먼저 알려줘 그리고 내가 말하면 그 때 수정해줘"
  - "그렇게 수정해줘"
- AI 가 알려 준 것 · 내가 한 것:
  - `load()`: `Promise.all` 로 seed JSON 셋을 읽던 부분을 `/api/places` · `/api/reviews` · `/api/users` 를 부르는 세 줄로 바꿈. `/api/reviews` · `/api/users` 주소는 AI 가 정한 것이라 서버 라우트 이름은 확인 안 됨.
  - `statsOf()`: 계획을 먼저 듣고 내가 승인한 뒤, 안쪽 네 줄을 `return { count: place.count, avg: place.avg };` 한 줄로 바꿈. 서버가 `count` · `avg` 를 줘야 하고, 리뷰 0개인 공간의 `avg` 는 `null` 이어야 한다는 주의를 들음.
- 내 말로 한 줄: 화면이 seed JSON 을 직접 읽던 방식에서 서버 API 로 데이터를 받는 방식으로 바뀌었고, 평균 평점 · 리뷰 수 계산도 화면이 아니라 서버가 맡게 되었다.

### 기록 — 서버(EC2)에서 npm install · seed.js 실행

- 어디서: 서버의 W03_spec_kit/server 폴더 (`npm install`, `node seed.js`)
- 에러 원문: (없음 — 두 명령 모두 에러 없이 끝남. deprecated 경고 한 줄과 새 버전 안내만 나옴: `npm warn deprecated prebuild-install@7.1.3: No longer maintained. Please contact the author of the relevant native addon; alternatives are available.`)
- 내가 AI 에게 한 말:
  - "이거 서버에서 실행한건데 오류 안 나고 잘 된거지?"
  - "이거 맞아?"
- AI 가 알려 준 것 · 내가 한 것:
  - `npm install`: 109 packages 설치, 취약점 0. deprecated 경고와 npm 새 버전 안내는 무시해도 된다고 들음. 서버가 실제로 뜨는지는 이 출력으로 알 수 없다는 말도 들음.
  - `node seed.js`: places 12 · reviews 30 · users 6 이 로컬 seed/ JSON 개수와 같다는 것을 확인함. seed.js 를 다시 돌리면 중복으로 들어가는지는 확인 안 됨.
- 내 말로 한 줄: 서버에 패키지를 설치하고 seed 데이터를 DB 에 넣는 데까지 에러 없이 끝났다.

## 내가 정한 것

| 무엇 | 왜 |
| --- | --- |
|  |  |
