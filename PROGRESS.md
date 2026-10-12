# PROGRESS — 이름 · 도메인 · 서버 주소

이름:
도메인:
서버 주소:

## To-Do

- [ ] T1 — 확인:
- [ ] T2 — 확인:
- [x] T3 — 확인: 서버에서 npm install → added 109 packages, found 0 vulnerabilities
- [x] T4 — 확인: 서버에서 node seed.js → places : 12 · reviews: 30 · users  : 6
- [x] T5 — 확인: http://3.39.194.161:3000/ 응답 200 · /api/places 12개에 avg · count 있음 (리뷰 0개인 공간은 count 0 · avg null)
- [x] T6 — 확인: pm2 status 가 online · 휴대폰 LTE(와이파이 끄고)로 열림 (내가 직접 확인했다고 함). 서버 주소 http://3.39.194.161:3000/ 은 200 으로 응답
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

### 기록 — T5 node server.js 로 켜고 내 주소로 확인할 때 404

- 어디서: 로컬 `http://localhost:8000/` 과 서버 `http://3.39.194.161:3000/` (브라우저 Network 탭)
- 에러 원문: `Failed to load resource: the server responded with a status of 404 (Not Found)`
  - 로컬: `Request URL http://localhost:8000/` · `Status Code 404 Not Found` · `content-type text/plain; charset=utf-8`
  - 서버: `Request URL http://3.39.194.161:3000/` · `Status code 404 Not Found` · `content-type text/plain; charset=utf-8`
- 내가 AI 에게 한 말:
  - "이런 오류가 떠 이거 왜 그런걸까?
    Failed to load resource: the server responded with a status of 404 (Not Found)"
  - "review 와 user을 지웟다고? 그러면 나중에 못 불러오는 거 아냐??"
  - "아니 나 지금 8000번으로 여기서 확인하고 잇는 거잖아 커밋해서 서버에서 확인하기 전에"
  - "3000에서 git pull 하고 확인했는데 오류 뜨는데"
  - "2단계까지 다했다고"
- AI 가 알려 준 것 · 내가 한 것:
  - `load()` 를 내가 교재와 달리 세 줄로 바꿔 놓아서, 서버에 없는 `/api/reviews` · `/api/users` 를 불러 404 가 났다고 함. 두 줄을 지워 교재처럼 `/api/places` 한 줄만 남김. `state.reviews` · `state.users` 를 쓰는 곳은 그 두 줄뿐이었고, 리뷰는 `/api/places/:id` 가 닉네임까지 붙여서 준다고 들음.
  - 로컬 8000번은 루트의 `serve.js` 라서 `index.html` 을 `server/public/` 으로 옮긴 뒤로는 `/` 가 404 이고, `/api/places` 도 없다고 들음. Express 는 3000번(`server/server.js`)이라고 들음.
  - 서버 3000번의 404 는 `text/plain` 이라 Express 기본 404(`text/html`)가 아니라 `serve.js` 쪽 응답과 같다고 들음. 그래서 3000번을 다른 프로세스가 쓰고 있을 수 있다며, `ss -ltnp | grep 3000` 으로 확인하고 `cd ~/W03_spec_kit/server` 에서 `node server.js` 로 다시 켜라고 들음. 2단계(`node server.js`)까지 하고 다시 확인함.
  - 실제로 3000번을 쓰던 프로세스가 무엇이었는지는 1단계 결과를 받지 못해 확인 안 됨.
- 고친 뒤 확인: AI 가 `http://3.39.194.161:3000/` 을 열어 `200 text/html` 을 확인함. `/api/places` 는 12개가 오고 각 공간에 `avg` · `count` 가 있음. 리뷰 0개인 공간(id 3 · 11)은 `count` 0, `avg` `null`. 카드와 평점이 화면에 그려지는지는 브라우저에서 내가 직접 볼 것.
- 내 말로 한 줄: 화면이 없는 주소를 불러서 404 가 났고, 한 줄로 줄이고 Express 를 3000번에서 다시 켜니 서버 주소에서 API 가 응답한다.

### 기록 — T6 pm2 로 서버를 SSH 창을 닫아도 계속 켜 두기

- 어디서: 서버(EC2)의 SSH 창, `~/W03_spec_kit/server` 폴더
- 에러 원문: (없음 — 이 대화에는 에러 메시지가 나오지 않았음)
- 내가 AI 에게 한 말:
  - "Ctrl+C → pm2 설치 · pm2 start server.js --name isc · save · startup (6장) → SSH 창
    을 닫는다
     확인 — pm2 status 가 online · 휴대폰 LTE(와이파이 끄고)로 열림

    이제 이거 해야돼 어케해"
  - "다 됐어 여기까지 T6로 기록"
- AI 가 알려 준 것 · 내가 한 것:
  - `Ctrl+C` 로 켜 둔 `node server.js` 를 끔 → `sudo npm install -g pm2` → `pm2 start server.js --name isc` → `pm2 save` → `pm2 startup` 을 친 뒤 출력된 `sudo env PATH=...` 줄을 복사해서 한 번 더 실행 → SSH 창을 닫고 휴대폰 LTE 로 접속, 순서로 하라고 들음.
  - 위 순서대로 했고 다 됐다고 함. 각 명령의 출력은 이 대화에 붙여 넣지 않아서 남아 있지 않음.
  - 3000번 포트 사용 중 에러가 나거나 LTE 에서 안 열리면 보안 그룹 3000번 포트를 보라는 안내를 들었으나, 해당 문제가 있었다고는 말하지 않음.
- 고친 뒤 확인: AI 가 `http://3.39.194.161:3000/` 을 열어 `200`, `/api/places` 12개가 오는 것을 확인함. `pm2 status` 의 `online` 표시와 휴대폰 LTE 접속은 AI 가 볼 수 없어서, 내가 직접 확인했다고 한 것을 그대로 적음.
- 내 말로 한 줄: 서버를 터미널에 묶어 두지 않고 pm2 가 대신 켜 두게 해서, SSH 창을 닫아도 휴대폰 LTE 로 열린다.

## 내가 정한 것

| 무엇 | 왜 |
| --- | --- |
|  |  |
