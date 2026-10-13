# PROGRESS — 이름 · 도메인 · 서버 주소

이름:
도메인:
서버 주소:

## To-Do

- [x] T1 — 확인:
- [x] T2 — 확인:
- [x] T3 — 확인: 서버에서 npm install → added 109 packages, found 0 vulnerabilities
- [x] T4 — 확인: 서버에서 node seed.js → places : 12 · reviews: 30 · users  : 6
- [x] T5 — 확인: http://3.39.194.161:3000/ 응답 200 · /api/places 12개에 avg · count 있음 (리뷰 0개인 공간은 count 0 · avg null)
- [x] T6 — 확인: pm2 status 가 online · 휴대폰 LTE(와이파이 끄고)로 열림 (내가 직접 확인했다고 함). 서버 주소 http://3.39.194.161:3000/ 은 200 으로 응답
- [x] T7 — 확인: 카드를 누르면 상세가 뜨고 · 검색창/정렬/필터는 숨겨지고 · 「← 목록」을 누르면 목록으로 돌아옴 (브라우저 확인은 내가 직접 한 것. AI 는 볼 수 없었음)
- [x] T8 — 확인: 공간 1 · 6 상세에서 탈퇴한 사용자의 리뷰(104 · 116) 작성자 자리에 "탈퇴한 사용자"가 보이고 · 공간 3 · 11 상세에서 "아직 리뷰가 없어요"가 보임 (브라우저 확인은 내가 직접 한 것. AI 는 볼 수 없었음)
- [x] T9 — 확인: 아래 "기록 — T9" 참고. `pm2 restart isc` 로 다시 켠 뒤 잘 열림 (내가 직접 확인했다고 함)
- [x] T11 — 확인: 서버에서 curl 로 `placeId` 1 → `{"summary":"착한 가격과 훌륭한 가성비로 학생이 방문하기에 부담이 적습니다."}` · `placeId` 3 → `{"summary":null}` (아래 "기록 — T11" 참고)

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

### 기록 — T7 상세 보기 · 돌아오기

- 어디서: server/public/index.html — `selectedId` · `showDetail(id)` 추가, `cardHTML` 의 `<li>` 한 줄 수정
- 에러 원문: (없음 — 이 대화에는 에러 메시지가 나오지 않았음)
- 내가 AI 에게 한 말:
  - "T7 상세 보기 · 돌아오기 … 내가 정해야 하는 건 뭐고 어떻게 수정할건지 먼저 수정하기 전에 계획을 알려줘"
  - "1은 A 2는 그냥 둬 3은 너가 정한 이름으로 하고 문구는 hour - 아직 등록된 시간/사진이 없어요 로 각각 넣어줘"
  - "상세를 볼때는 위에 검색바랑 정렬, 필터 기능등이 보이지 않는 단독 페이지로 들어가는 게 낫지 않을까?" → "그래"
- AI 가 알려 준 것 · 내가 한 것:
  - 카드에 이미 있는 정보(`name` · `category` · `address` · `hours` · `tags` · `photo`)로 상세를 그리므로 서버를 다시 부르지 않는다고 들음. 서버 호출은 T8 몫.
  - `let selectedId = null;` 로 "지금 보는 공간"을 기억하고, `showDetail(id)` 가 `state.places` 에서 공간을 찾아 `#app` 에 그림. `hours` 가 `null` 이면 "아직 등록된 시간이 없어요", `photo` 가 `null` 이면 "아직 등록된 사진이 없어요".
  - 카드 클릭은 `cardHTML` 의 `<li>` 에 `onclick="showDetail(${place.id})"` 한 줄을 넣는 방법(A)으로 정함. `render()` · `load()` · `statsOf()` 는 건드리지 않음.
  - 처음에는 컨트롤을 그대로 두기로 했으나, 상세에서 검색창에 글자를 치면 목록으로 튕기는 문제가 있어서 상세에서는 `.controls` 를 숨기기로 바꿈. 별도 페이지(B)는 `load()` 를 다시 불러야 해서 이번 주 제약과 부딪혀 같은 파일에서 숨기는 방법(A)으로 정함. `.controls` 가 `display:flex` 라서 `hidden` 속성 대신 `style.display = 'none'` 을 씀.
  - 「← 목록」은 `selectedId = null` · `.controls` 다시 보이기 · `render()` 순서로 실행. 목록을 다시 불러오지 않고 `state.places` 를 그대로 씀.
- 고친 뒤 확인: 카드 누르기 → 상세 뜸 → 「← 목록」으로 돌아오기를 내가 직접 확인했다고 함. AI 는 브라우저를 볼 수 없어서 이 부분은 내가 말한 것을 그대로 적음.
- 내 말로 한 줄: 카드를 누르면 이미 받아 둔 공간 정보로 상세를 그리고, 「← 목록」을 누르면 서버를 다시 부르지 않고 목록으로 돌아온다.

### 기록 — T8 상세 아래 리뷰 목록

- 어디서: server/public/index.html — `showDetail(id)` 안. `server.js` 는 건드리지 않음
- 에러 원문: (없음 — 이 대화에는 에러 메시지가 나오지 않았음)
- 내가 AI 에게 한 말:
  - "T8 상세 아래 리뷰 목록 … 이거 해야돼" (목표 · 입력 · 출력 · 제약 · 엣지 · 끝 표를 붙여 넣음)
  - "3번 너가 정한대로 하면 될 것 같고 5번의 리뷰는 그 문구 써 근데 닉네임이 null 인 경우는 어떤 경우가 있는지 알려줘 그 후에 정할게 그리고 함정 관련한 것도 너가 찾아서 알려줘"
  - "1번은 탈퇴한 사용자로 하면 될 것 같고 2번의 태그는 보여주지 않아도 돼 근데 fetch로 채운다는 게 무슨 말인지 잘 이해못했어 그렇게 해도 문제 없는거야?" → "그래"
- AI 가 알려 준 것 · 내가 한 것:
  - 리뷰는 `GET /api/places/:id` 가 `reviews` 배열로 주고, 닉네임은 리뷰마다 `nickname` 칸에 있음. 서버가 `LEFT JOIN` 이라 사용자 행이 없어도 `nickname` 이 `null` 로 올 수 있음. 지금 시드에서 실제로 있는 경우는 탈퇴한 사용자(users id 6) 하나.
  - 함정 위치를 시드와 대조해 확인함 — 리뷰 0개: 공간 3 · 11 / `photo` `null`: 공간 4 / 탈퇴한 사용자: users 6 → 리뷰 104(공간 1) · 116(공간 6). PLAN.md 3번 표와 일치함.
  - "fetch 로 채운다" = 위쪽 상세는 `state.places` 로 즉시 그리고, 아래 리뷰 자리는 "리뷰 불러오는 중…" 으로 두었다가 서버 응답이 오면 채우는 것이라고 들음. 리뷰는 서버에서만 받을 수 있어서 `fetch` 는 필요함.
  - 리뷰 한 줄은 평점 → 내용 → 작성자 · 날짜 순. 태그는 보여 주지 않음(리뷰의 `tags` 는 서버가 파싱해 주지 않음). `nickname` 이 `null` 이면 "탈퇴한 사용자", 리뷰가 없으면 "아직 리뷰가 없어요", 요청 실패 · 404 면 "리뷰를 불러오지 못했어요"(AI 가 임시로 쓴 문구).
  - 응답이 도착했을 때 `selectedId` 가 아직 그 공간일 때만 그림. 기다리는 사이 「← 목록」을 눌러도 목록 화면이 덮어씌워지지 않게 하려는 것.
- 고친 뒤 확인: 공간 1 · 6 상세에서 작성자 자리에 "탈퇴한 사용자" · 공간 3 · 11 상세에서 "아직 리뷰가 없어요" 가 보이는 것을 내가 직접 확인했다고 함. AI 는 브라우저를 볼 수 없어서 내가 말한 것을 그대로 적음. 요청 실패 · 404 문구와 응답 지연 때 동작은 확인했다는 말이 없음.
- 내 말로 한 줄: 상세를 먼저 그린 뒤 서버에서 리뷰를 따로 받아 아래에 채우고, 탈퇴한 사용자 · 리뷰 없는 공간도 `null` 대신 문구로 보인다.

### 기록 — T9 건드려 보고 알기 (세 가지)

**1 카드를 누를 때 (F12 → Network 탭)**
- 새로 생긴 요청의 이름: `1` (`/api/places/1` · fetch · 304)
- 그 안에 들어 있던 것 둘: 그 공간 정보 · `reviews` (리뷰마다 `nickname` 포함)
- 목록을 처음 열 때의 요청과 다른 점: 처음에는 12개 공간 전체가 `avg` · `count` 와 함께 오고, 이번에는 공간 하나만 오되 `reviews` 가 붙어 있다

**2 없는 공간을 달라고 하면 (`http://3.39.194.161:3000/api/places/999`)**
- 화면에 온 것: `{"error":"not found"}` (404)
- server.js 의 그 줄: `if (!place) return res.status(404).json({ error: 'not found' });` (123번째 줄)

**3 앱만 끄면 (`pm2 stop isc` → 휴대폰 새로고침 → `pm2 restart isc`)**
- 꺼져 있을 때 화면: 휴대폰 Safari 에 "네트워크 서버에 연결할 수 없기 때문에 Safari가 해당 페이지를 열 수 없습니다." (`pm2 status` 의 `isc` 는 `stopped`)
- 살아 있었던 것 (인스턴스 · 앱 · DB 파일 중): 인스턴스 (SSH 터미널이 계속 열려 있었고 `pm2 status` 아래 cpu · ram 이 계속 나옴) · DB 파일 (서버 디스크에 있는 파일이라 앱만 끈 것으로는 사라지지 않음 — 이 줄은 직접 열어 본 것이 아니라 AI 가 정리한 것). 앱은 꺼져 있었음

### 기록 — T11 AI 리뷰 요약 (Gemini)

- 어디서: 서버(EC2)의 `server/.env` · `server/server.js` 의 `POST /api/summary`
- 에러 원문: (없음 — 이 대화에는 에러 메시지가 나오지 않았음)
- 내가 AI 에게 한 말:
  - "cat .env 쳤을 때 내가 친 api 주소 나오는 거면 이제 다 된거지?"
  - "server/server.js 의 POST /api/summary 를 완성해 주세요 …" (목표 · 입력 · 출력 · 제약 · 엣지 · 끝 표와 ★ 요약 규칙 세 줄을 붙여 넣음)
  - "이제 커밋하고 서버가서 깃풀하면 된다는거지?"
  - "curl -X POST … -d '{"placeId":<1>}' 이렇게 보내서 확인하면 될라나"
- AI 가 알려 준 것 · 내가 한 것:
  - `.env` 에는 `GEMINI_API_KEY=키` 를 띄어쓰기 · 따옴표 없이 넣고, `.gitignore` 에 `.env` 가 있어서 깃에 안 올라감. 서버는 켤 때 한 번만 키를 읽어서 `pm2 restart isc` 가 필요함. `cat .env` 에 값이 보이는 것은 파일에 저장됐다는 것까지만 확인된 것이라고 들음. 서버 코드가 `dotenv` 로 `.env` 를 읽는지는 `server.js` 맨 위 `require('dotenv').config()` 로 확인됨.
  - `/api/summary` 만 고침: 프롬프트는 ★ 규칙 세 줄 + 빈 줄 + `리뷰:` + 리뷰마다 `- 내용` 한 줄. `fetch` 로 `gemini-3.5-flash-lite:generateContent` 를 부르고, 키는 `x-goog-api-key` 헤더로만 보냄(코드 · 로그에 안 씀). 20초가 넘으면 포기(502). Gemini 가 오류로 답하면 상태 코드와 오류 문장만 로그에 남기고 502. 리뷰가 없으면 Gemini 를 부르지 않고 `{ summary: null }` (원래 있던 줄 그대로).
  - 로컬 → 커밋 · push → 서버에서 `git pull` → `pm2 restart isc` → curl 순서로 하라고 들음. curl 의 `<1>` 꺾쇠는 "여기에 값을 넣으세요" 표시라서 빼야 한다고 들음(`{"placeId":1}`).
- 고친 뒤 확인: 서버에서 curl 로 `placeId` 1 → `{"summary":"착한 가격과 훌륭한 가성비로 학생이 방문하기에 부담이 적습니다."}` · `placeId` 3 → `{"summary":null}` 이 나옴(내가 붙여 준 터미널 화면 기준). 요약은 한 문장이고 공백 포함 약 33자로 보임. 모델이 40자 규칙을 항상 지키는지 · Gemini 오류나 20초 초과일 때 502 가 나오는지는 확인했다는 말이 없음. 화면(`index.html`)에서 요약을 부르는 부분은 이번에 하지 않음.
- 내 말로 한 줄: 키는 서버의 `.env` 에만 두고, 서버가 리뷰를 Gemini 에게 보내 한 문장 요약을 받아 오며, 리뷰가 없는 공간은 AI 를 부르지 않고 `null` 을 돌려준다.

## 내가 정한 것

| 무엇 | 왜 |
| --- | --- |
| 카드 클릭은 `cardHTML` 의 `<li>` 에 `onclick` 한 줄 추가 | 가장 단순하고, 고치는 곳이 한 줄뿐이라서 |
| 상세에서는 검색창 · 정렬 · 필터를 숨김 | 상세에서 검색창을 치면 목록으로 튕기고, 상세와 상관없는 컨트롤이라서 |
| 별도 페이지 대신 같은 `index.html` 에서 숨기기 | 돌아올 때 목록을 다시 부르지 않고 `state.places` 를 그대로 쓰려고 |
| `hours` 가 `null` 이면 "아직 등록된 시간이 없어요" | 화면에 `null` 이 그대로 찍히면 안 되어서 |
| `photo` 가 `null` 이면 "아직 등록된 사진이 없어요" | 깨진 이미지 대신 이유를 알려 주려고 |
| 리뷰 한 줄은 평점 → 내용 → 작성자 · 날짜 순, 태그는 안 보여 줌 | 평점과 내용이 핵심이고, 리뷰 `tags` 는 서버가 파싱해 주지 않아서 |
| `nickname` 이 `null` 이면 "탈퇴한 사용자" | 화면에 `null` 이 그대로 찍히면 안 되어서 |
| 리뷰가 없으면 "아직 리뷰가 없어요" | CLAUDE.md 규칙의 문구라서 |
| 위쪽 상세는 즉시 그리고 리뷰만 `fetch` 로 채움 | 서버가 느려도 카드를 누르면 바로 반응이 오게 하려고 |
| `showDetail` 안에서만 고치고 `server.js` 는 건드리지 않음 | 서버가 이미 `reviews` 와 `nickname` 을 주고 있어서 |
| Gemini 키는 서버 `.env` 에만 두고 `/api/summary` 안에서만 읽음 | 브라우저에서 부르면 키가 그대로 노출되고, `.env` 는 깃에 안 올라가서 |
| 요약 규칙(★ 세 줄)은 고치지 않고 그대로 프롬프트에 넣음 | 요약의 기준이 "학생이 방문하기에 부담스럽지 않은가" 라서 |
