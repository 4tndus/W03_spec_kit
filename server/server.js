// ─────────────────────────────────────────────────────────────
// 「캠퍼스 공간 리뷰」 서버 뼈대 — W6에서 이 파일을 완성합니다
//
//   실행:  node server.js
//   접속:  http://<내 EC2 퍼블릭 IP>:3000
//
//   TODO 가 붙은 곳이 여러분이 채울 자리입니다.
// ─────────────────────────────────────────────────────────────
require('dotenv').config();

const express = require('express');
const session = require('express-session');
const Database = require('better-sqlite3');
const path = require('path');

const app = express();
const PORT = 3000;

// nginx(리버스 프록시) 뒤에 있으므로 X-Forwarded-* 헤더를 믿음 → https 접속을 알아봄
app.set('trust proxy', 1);

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));   // 화면 파일들

// ── 로그인 세션 ────────────────────────────────────────────
// 브라우저에는 세션 번호만 주고, "그 번호가 누구인지"는 서버가 기억합니다.
app.use(session({
  secret: process.env.SESSION_SECRET || 'change-me',
  resave: false,
  saveUninitialized: false,
}));

// ── DB 열기 ────────────────────────────────────────────────
// 파일이 없으면 자동으로 만들어집니다. 이 파일이 곧 우리 데이터베이스입니다.
const db = new Database(path.join(__dirname, 'app.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS places (
    id       INTEGER PRIMARY KEY,
    name     TEXT NOT NULL,
    category TEXT,
    address  TEXT,
    photo    TEXT,            -- 없을 수 있습니다 (NULL)
    tags     TEXT,            -- JSON 문자열로 저장합니다
    hours    TEXT,            -- 없을 수 있습니다 (NULL)
    createdAt TEXT
  );

  CREATE TABLE IF NOT EXISTS reviews (
    id        INTEGER PRIMARY KEY,
    placeId   INTEGER NOT NULL,
    userId    INTEGER NOT NULL,
    rating    INTEGER NOT NULL,
    content   TEXT,
    tags      TEXT,
    createdAt TEXT
  );

  CREATE TABLE IF NOT EXISTS users (
    id       INTEGER PRIMARY KEY,
    nickname TEXT,             -- 탈퇴한 사용자는 NULL 입니다
    email    TEXT,
    joinedAt TEXT
  );
`);

// ── 로그인 (M10) ───────────────────────────────────────────
// 간이 방식입니다. 사용자를 골라 세션에 넣습니다. 이것만으로 M10 충족입니다.
//
// 비밀번호를 직접 받고 싶다면 users 테이블에 passwordHash 칸을 만들고
// bcrypt 로 해시해서 비교하세요. 절대 평문으로 저장하지 마세요. (W12)

// GET /api/me  →  지금 로그인한 사람이 누구인가
app.get('/api/me', (req, res) => {
  if (!req.session.userId) return res.json({ user: null });
  const user = db.prepare('SELECT id, nickname, profileImage FROM users WHERE id = ?').get(req.session.userId);
  res.json({ user });
});

// POST /api/login   { userId }
app.post('/api/login', (req, res) => {
  const user = db.prepare('SELECT id, nickname FROM users WHERE id = ?').get(req.body.userId);
  if (!user) return res.status(401).json({ error: '없는 사용자입니다' });

  req.session.userId = user.id;      // ← 서버가 기억합니다
  res.json({ user });
});

// POST /api/logout
app.post('/api/logout', (req, res) => {
  req.session.destroy(() => res.json({ ok: true }));
});

// ── 카카오 로그인 ──────────────────────────────────────────
// users 에 kakaoId 칸이 없으면 추가합니다 (기존 칸 · 시드 값은 그대로)
const userCols = db.prepare('PRAGMA table_info(users)').all().map((c) => c.name);
if (!userCols.includes('kakaoId')) {
  db.exec('ALTER TABLE users ADD COLUMN kakaoId TEXT');
}
// 카카오 프로필 사진 주소 (동의하지 않았으면 NULL)
if (!userCols.includes('profileImage')) {
  db.exec('ALTER TABLE users ADD COLUMN profileImage TEXT');
}

// GET /auth/kakao  →  카카오 로그인 화면으로 보냄
app.get('/auth/kakao', (req, res) => {
  const key = process.env.KAKAO_REST_API_KEY;
  const redirectUri = process.env.KAKAO_REDIRECT_URI;
  if (!key || !redirectUri) return res.status(500).send('카카오 설정(.env)이 비어 있습니다');

  // CSRF 방지용 state — 콜백에서 같은 값인지 확인합니다
  const state = require('crypto').randomBytes(16).toString('hex');
  req.session.kakaoState = state;

  const url = new URL('https://kauth.kakao.com/oauth/authorize');
  url.searchParams.set('client_id', key);
  url.searchParams.set('redirect_uri', redirectUri);
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('state', state);
  // 로그아웃 뒤 카카오 세션이 남아 자동으로 같은 계정이 로그인되지 않도록, 매번 다시 로그인 화면을 띄움
  url.searchParams.set('prompt', 'login');
  res.redirect(url.toString());
});

// GET /auth/kakao/callback  →  code 를 토큰으로 바꾸고, 사용자 정보로 로그인
app.get('/auth/kakao/callback', async (req, res) => {
  const { code, state, error } = req.query;

  // 사용자가 동의를 취소한 경우
  if (error) return res.redirect('/');

  const savedState = req.session.kakaoState;
  delete req.session.kakaoState;
  if (!code || !state || state !== savedState) {
    return res.status(400).send('잘못된 로그인 요청입니다');
  }

  try {
    // ① code → access token
    const body = new URLSearchParams({
      grant_type: 'authorization_code',
      client_id: process.env.KAKAO_REST_API_KEY,
      redirect_uri: process.env.KAKAO_REDIRECT_URI,
      code,
    });
    if (process.env.KAKAO_CLIENT_SECRET) body.set('client_secret', process.env.KAKAO_CLIENT_SECRET);

    const tokenRes = await fetch('https://kauth.kakao.com/oauth/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=utf-8' },
      body,
      signal: AbortSignal.timeout(10000),
    });
    const token = await tokenRes.json();
    if (!tokenRes.ok) {
      console.error('kakao token error:', tokenRes.status, token.error_code);   // 토큰 값은 찍지 않음
      return res.status(502).send('카카오 로그인에 실패했습니다');
    }

    // ② access token → 사용자 정보
    const meRes = await fetch('https://kapi.kakao.com/v2/user/me', {
      headers: { Authorization: `Bearer ${token.access_token}` },
      signal: AbortSignal.timeout(10000),
    });
    const me = await meRes.json();
    if (!meRes.ok) {
      console.error('kakao user error:', meRes.status);
      return res.status(502).send('카카오 사용자 정보를 가져오지 못했습니다');
    }

    const kakaoId = String(me.id);
    const account = me.kakao_account || {};
    // 닉네임 · 이메일은 동의하지 않으면 안 옵니다 → null 로 저장
    const nickname = account.profile && account.profile.nickname !== undefined ? account.profile.nickname : null;
    const email = account.email !== undefined ? account.email : null;
    const profileImage = account.profile && account.profile.thumbnail_image_url !== undefined
      ? account.profile.thumbnail_image_url
      : null;

    // ③ 처음 온 사람이면 users 에 추가, 아니면 기존 사용자로 로그인
    let user = db.prepare('SELECT id FROM users WHERE kakaoId = ?').get(kakaoId);
    if (!user) {
      const info = db.prepare(
        'INSERT INTO users (nickname, email, joinedAt, kakaoId, profileImage) VALUES (?, ?, ?, ?, ?)'
      ).run(nickname, email, new Date().toISOString().slice(0, 10), kakaoId, profileImage);
      user = { id: info.lastInsertRowid };
    } else {
      // 카카오에서 사진을 바꿨을 수 있으니 로그인할 때마다 최신 값으로
      db.prepare('UPDATE users SET profileImage = ? WHERE id = ?').run(profileImage, user.id);
    }

    req.session.userId = user.id;
    res.redirect('/');
  } catch (e) {
    console.error('kakao login failed:', e.message);
    res.status(502).send('카카오 로그인에 실패했습니다');
  }
});

// 로그인해야 지나갈 수 있는 문
function requireLogin(req, res, next) {
  if (!req.session.userId) return res.status(401).json({ error: '로그인이 필요합니다' });
  next();
}

// ── 목록 API ───────────────────────────────────────────────
// GET /api/places  →  공간 목록 + 평균 평점 + 리뷰 수
app.get('/api/places', (req, res) => {
  const places = db.prepare('SELECT * FROM places').all();

  const result = places.map((p) => {
    const rows = db.prepare('SELECT rating FROM reviews WHERE placeId = ?').all(p.id);

    // ⚠ 리뷰가 0개면 avg 는 null 입니다. 0 이 아닙니다.
    //   "평점이 0점" 과 "아직 평가가 없음" 은 완전히 다른 뜻입니다.
    const avg = rows.length === 0
      ? null
      : Math.round((rows.reduce((s, r) => s + r.rating, 0) / rows.length) * 10) / 10;

    return { ...p, tags: JSON.parse(p.tags || '[]'), avg, count: rows.length };
  });

  res.json(result);
});

// ── 상세 API ───────────────────────────────────────────────
// GET /api/places/:id  →  공간 하나 + 그 공간의 리뷰들
app.get('/api/places/:id', (req, res) => {
  const place = db.prepare('SELECT * FROM places WHERE id = ?').get(req.params.id);

  // 없는 id 로 들어올 수 있습니다. 404 를 돌려주지 않으면 화면이 조용히 깨집니다.
  if (!place) return res.status(404).json({ error: 'not found' });

  const reviews = db.prepare(`
    SELECT r.*, u.nickname FROM reviews r
    LEFT JOIN users u ON u.id = r.userId
    WHERE r.placeId = ?
    ORDER BY r.id DESC
  `).all(place.id);
  res.json({ ...place, tags: JSON.parse(place.tags || '[]'), reviews });
});

// ── 리뷰 작성 API ──────────────────────────────────────────
// POST /api/reviews
app.post('/api/reviews', requireLogin, (req, res) => {
  const { placeId, content } = req.body;
  const rating = Number(req.body.rating);   // "4" 로 와도 4 로

  // ⚠ userId 는 req.body 에서 받지 않습니다. 세션에서 꺼냅니다.
  //   브라우저가 보낸 값을 그대로 믿으면 남의 이름으로 리뷰를 쓸 수 있습니다.
  const userId = req.session.userId;

  // 유효성 검사 — 통과 못 하면 400
  if (!Number.isInteger(rating) || rating < 1 || rating > 5)
    return res.status(400).json({ error: '평점은 1~5 중에 골라 주세요' });
  if (typeof content !== 'string' || !content.trim())
    return res.status(400).json({ error: '내용을 써 주세요' });
  if (!db.prepare('SELECT id FROM places WHERE id = ?').get(placeId))
    return res.status(400).json({ error: '없는 공간이에요' });

  const stmt = db.prepare(`
    INSERT INTO reviews (placeId, userId, rating, content, tags, createdAt)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  const info = stmt.run(placeId, userId, rating, content, '[]', new Date().toISOString().slice(0, 10));

  res.json({ id: info.lastInsertRowid });
});

// ── AI 리뷰 요약 (M9) ──────────────────────────────────────
// POST /api/summary   { placeId }
//
// ⚠ 키는 반드시 서버에만 둡니다. 브라우저에서 직접 부르면 키가 그대로 노출됩니다.
app.post('/api/summary', async (req, res) => {
  const rows = db.prepare('SELECT content FROM reviews WHERE placeId = ?').all(req.body.placeId);

  // 리뷰가 없으면 AI 를 부르지 않습니다 — 돈이 나가는 호출입니다.
  if (rows.length === 0) return res.json({ summary: null });

  const prompt = [
    '너는 식당 리뷰를 요약한다.',
    '가격이 적당한지 등을 고려해 "학생이 방문하기에 부담스럽지 않은가" 에 답하는 한 문장으로 요약한다.',
    '리뷰에 가격 얘기가 없거나 학생에게 부담스러운지 알 수 없으면, 어떤 식당인지 리뷰를 깔끔하게 정리한 한 문장으로 요약한다.',
    '40자 이내. 리뷰에 없는 말은 지어내지 말 것.',
    '요약 문장만 출력하고, 글자 수나 설명은 덧붙이지 말 것.',
    '',
    '리뷰:',
    ...rows.map((r) => '- ' + r.content),
  ].join('\n');

  try {
    const KEY = process.env.GEMINI_API_KEY;
    const r = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent',
      {
        method: 'POST',
        headers: { 'x-goog-api-key': KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
        signal: AbortSignal.timeout(45000),   // 45초 넘으면 포기 (모델이 느릴 때 20초로는 모자람)
      }
    );
    const data = await r.json();

    // Gemini 가 오류로 답하면 그 문장을 로그에 남기고 502
    if (!r.ok) {
      console.error('gemini error:', r.status, data.error && data.error.message);
      return res.status(502).json({ error: 'summary failed' });
    }

    const summary = data.candidates[0].content.parts[0].text.trim();
    res.json({ summary });
  } catch (e) {
    // AI 가 실패해도 화면 전체가 멈추면 안 됩니다.
    console.error('summary failed:', e.message);   // 키는 절대 찍지 마세요
    res.status(502).json({ error: 'summary failed' });
  }
});

app.listen(PORT, () => {
  console.log(`서버가 ${PORT} 번 포트에서 돌고 있습니다`);
});
