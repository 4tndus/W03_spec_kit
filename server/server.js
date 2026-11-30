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

  -- AI 한 줄 요약을 미리 저장해 두는 곳 (기존 테이블은 건드리지 않음)
  CREATE TABLE IF NOT EXISTS place_summaries (
    placeId     INTEGER PRIMARY KEY,
    summary     TEXT NOT NULL,
    reviewCount INTEGER NOT NULL,   -- 이 요약을 만들 때 쓴 리뷰 수
    updatedAt   TEXT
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

// ── 로그인 실패 안내 (카카오 · 구글 공통) ──────────────────
// 실패하면 글자만 있는 페이지 대신 홈으로 돌려보냄. 화면(index.html)이 두 값을 보고 안내 문구를 고름.
//   provider: 'kakao' | 'google'
//   code: cancelled(취소 · 로그인할 수 없는 계정) · state(요청 만료 · 재사용 · 쿠키 차단)
//         failed(로그인 서비스와 통신 실패)       · config(서버 설정(.env) 없음)
function loginFail(res, provider, code) {
  res.redirect('/?login_error=' + code + '&login_provider=' + provider);
}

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
  if (!key || !redirectUri) return loginFail(res, 'kakao', 'config');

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

  // 사용자가 동의를 취소했으면(access_denied) 취소 안내, 그 밖의 오류는 실패 안내
  if (error) {
    if (error !== 'access_denied') console.error('kakao authorize error:', String(error).slice(0, 60));
    return loginFail(res, 'kakao', error === 'access_denied' ? 'cancelled' : 'failed');
  }

  const savedState = req.session.kakaoState;
  delete req.session.kakaoState;
  if (!code || !state || state !== savedState) return loginFail(res, 'kakao', 'state');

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
      console.error('kakao token error:', tokenRes.status, token.error_code, token.error_description);   // 토큰 값은 찍지 않음
      return loginFail(res, 'kakao', 'failed');
    }

    // ② access token → 사용자 정보
    const meRes = await fetch('https://kapi.kakao.com/v2/user/me', {
      headers: { Authorization: `Bearer ${token.access_token}` },
      signal: AbortSignal.timeout(10000),
    });
    const me = await meRes.json();
    if (!meRes.ok) {
      // 카카오가 알려 주는 이유(code · msg)를 남김 — 예) -401 은 허용 IP · 토큰 문제. 토큰 값은 찍지 않음
      console.error('kakao user error:', meRes.status, me.code, me.msg);
      return loginFail(res, 'kakao', 'failed');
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
    loginFail(res, 'kakao', 'failed');
  }
});

// ── 구글 로그인 ────────────────────────────────────────────
// users 에 googleId 칸이 없으면 추가합니다 (기존 칸 · 시드 값은 그대로)
if (!userCols.includes('googleId')) {
  db.exec('ALTER TABLE users ADD COLUMN googleId TEXT');
}

// GET /auth/google  →  구글 로그인 화면으로 보냄
app.get('/auth/google', (req, res) => {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const redirectUri = process.env.GOOGLE_REDIRECT_URI;
  if (!clientId || !process.env.GOOGLE_CLIENT_SECRET || !redirectUri) return loginFail(res, 'google', 'config');

  // CSRF 방지용 state — 콜백에서 같은 값인지 확인합니다
  const state = require('crypto').randomBytes(16).toString('hex');
  req.session.googleState = state;

  const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  url.searchParams.set('client_id', clientId);
  url.searchParams.set('redirect_uri', redirectUri);
  url.searchParams.set('response_type', 'code');
  url.searchParams.set('scope', 'openid email profile');
  url.searchParams.set('state', state);
  // 로그아웃 뒤 같은 계정으로 자동 로그인되지 않도록, 매번 계정 선택 창을 띄움
  url.searchParams.set('prompt', 'select_account');
  res.redirect(url.toString());
});

// GET /auth/google/callback  →  code 를 토큰으로 바꾸고, 사용자 정보로 로그인
app.get('/auth/google/callback', async (req, res) => {
  const { code, state, error } = req.query;

  const savedState = req.session.googleState;
  delete req.session.googleState;

  // 로그인 창에서 취소했거나(access_denied) 구글이 이 계정의 로그인을 막았으면 취소 안내, 그 밖의 오류는 실패 안내
  if (error) {
    if (error !== 'access_denied') console.error('google authorize error:', String(error).slice(0, 60));
    return loginFail(res, 'google', error === 'access_denied' ? 'cancelled' : 'failed');
  }
  if (!code || !state || state !== savedState) return loginFail(res, 'google', 'state');

  try {
    // ① code → access token
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        client_id: process.env.GOOGLE_CLIENT_ID,
        client_secret: process.env.GOOGLE_CLIENT_SECRET,
        redirect_uri: process.env.GOOGLE_REDIRECT_URI,
      }),
      signal: AbortSignal.timeout(10000),
    });
    const token = await tokenRes.json();
    if (!tokenRes.ok || !token.access_token) {
      // 구글이 알려 주는 이유(error · error_description)만 남김 — 토큰 · 키는 찍지 않음
      console.error('google token error:', tokenRes.status, token.error, token.error_description);
      return loginFail(res, 'google', 'failed');
    }

    // ② access token → 사용자 정보
    const meRes = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
      headers: { Authorization: `Bearer ${token.access_token}` },
      signal: AbortSignal.timeout(10000),
    });
    const me = await meRes.json();
    if (!meRes.ok || !me.sub) {
      console.error('google user error:', meRes.status, me.error, me.error_description);
      return loginFail(res, 'google', 'failed');
    }

    const googleId = String(me.sub);
    // 이름 · 이메일 · 사진은 없을 수 있음 → null 로 저장
    const nickname = typeof me.name === 'string' && me.name.trim() !== '' ? me.name.trim() : null;
    const email = typeof me.email === 'string' ? me.email : null;
    const profileImage = typeof me.picture === 'string' ? me.picture : null;

    // ③ 처음 온 사람이면 users 에 추가, 아니면 기존 사용자로 로그인 (카카오 계정과는 별개 계정)
    let user = db.prepare('SELECT id FROM users WHERE googleId = ?').get(googleId);
    if (!user) {
      const info = db.prepare(
        'INSERT INTO users (nickname, email, joinedAt, googleId, profileImage) VALUES (?, ?, ?, ?, ?)'
      ).run(nickname, email, new Date().toISOString().slice(0, 10), googleId, profileImage);
      user = { id: info.lastInsertRowid };
    } else {
      // 구글에서 사진을 바꿨을 수 있으니 로그인할 때마다 최신 값으로
      db.prepare('UPDATE users SET profileImage = ? WHERE id = ?').run(profileImage, user.id);
    }

    req.session.userId = user.id;
    res.redirect('/');
  } catch (e) {
    console.error('google login failed:', e.message);
    loginFail(res, 'google', 'failed');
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
  // 저장된 AI 한 줄 요약 (없는 공간은 null)
  const summaries = new Map(
    db.prepare('SELECT placeId, summary FROM place_summaries').all().map((s) => [s.placeId, s.summary])
  );

  const result = places.map((p) => {
    const rows = db.prepare('SELECT rating FROM reviews WHERE placeId = ?').all(p.id);

    // ⚠ 리뷰가 0개면 avg 는 null 입니다. 0 이 아닙니다.
    //   "평점이 0점" 과 "아직 평가가 없음" 은 완전히 다른 뜻입니다.
    const avg = rows.length === 0
      ? null
      : Math.round((rows.reduce((s, r) => s + r.rating, 0) / rows.length) * 10) / 10;

    return { ...p, tags: JSON.parse(p.tags || '[]'), avg, count: rows.length, summary: summaries.get(p.id) ?? null };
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

  // 이 공간의 AI 요약을 새 리뷰까지 넣어 다시 만듦 — 기다리지 않고 응답은 바로 보냄.
  // 실패해도 리뷰 저장은 이미 끝났으므로 로그만 남기고 이전 요약을 그대로 둠.
  queueSummary(Number(placeId)).catch((e) => console.error('요약 갱신 실패:', e.message));

  res.json({ id: info.lastInsertRowid });
});

// ── 리뷰 수정 · 삭제 API ───────────────────────────────────
// 내가 쓴 리뷰만 고치거나 지울 수 있습니다. 작성자 확인은 화면이 아니라 여기(서버)에서 합니다 —
// 화면에서 버튼을 숨기는 것만으로는 브라우저가 보내는 요청을 막을 수 없기 때문입니다.
// 둘 다 끝난 뒤 그 공간의 AI 요약을 다시 만듭니다 (리뷰가 0개가 되면 AI 를 부르지 않고 요약만 지움).

// 리뷰를 찾아서 "로그인한 사람이 쓴 것인지" 확인. 문제가 있으면 응답까지 보내고 null 을 돌려줌.
function findMyReview(req, res) {
  const review = db.prepare('SELECT * FROM reviews WHERE id = ?').get(req.params.id);
  if (!review) {
    res.status(404).json({ error: '없는 리뷰예요' });
    return null;
  }
  if (Number(review.userId) !== Number(req.session.userId)) {
    res.status(403).json({ error: '내가 쓴 리뷰만 고치거나 지울 수 있어요' });
    return null;
  }
  return review;
}

// PUT /api/reviews/:id   { rating, content }
app.put('/api/reviews/:id', requireLogin, (req, res) => {
  const review = findMyReview(req, res);
  if (!review) return;

  const { content } = req.body;
  const rating = Number(req.body.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5)
    return res.status(400).json({ error: '평점은 1~5 중에 골라 주세요' });
  if (typeof content !== 'string' || !content.trim())
    return res.status(400).json({ error: '내용을 써 주세요' });

  db.prepare('UPDATE reviews SET rating = ?, content = ? WHERE id = ?').run(rating, content, review.id);
  queueSummary(Number(review.placeId)).catch((e) => console.error('요약 갱신 실패:', e.message));
  res.json({ ok: true });
});

// DELETE /api/reviews/:id
app.delete('/api/reviews/:id', requireLogin, (req, res) => {
  const review = findMyReview(req, res);
  if (!review) return;

  db.prepare('DELETE FROM reviews WHERE id = ?').run(review.id);
  queueSummary(Number(review.placeId)).catch((e) => console.error('요약 갱신 실패:', e.message));
  res.json({ ok: true });
});

// ── AI 리뷰 요약 (M9) ──────────────────────────────────────
// 요약은 미리 만들어서 place_summaries 테이블에 저장해 둡니다.
//   - 목록 · 상세는 저장된 요약을 그대로 보여 줌 (보는 순간 AI 를 부르지 않음)
//   - 리뷰가 새로 쓰이면 그 공간 요약만 다시 만듦 (POST /api/reviews)
//   - 서버를 켤 때 요약이 없거나 · 리뷰 수가 달라졌거나 · 말투가 합니다체가 아닌 공간을 채움 (backfillSummaries)
//
// ⚠ 키는 반드시 서버에만 둡니다. 브라우저에서 직접 부르면 키가 그대로 노출됩니다.

// 요약 말투는 합니다체("~습니다", "~입니다")로 통일합니다. 빈 목록 안내 "아직 리뷰가 없습니다." 와 같은 말투입니다.
function isFormalSummary(s) {
  return typeof s === 'string' && /니다\.$/.test(s);
}

// AI 가 준 글을 다듬음: 첫 줄만 · 끝에 붙은 "(33자)" 와 양끝 따옴표 제거 · 끝 문장부호는 마침표 하나로
function tidySummary(raw) {
  const first = String(raw).trim().split(/\r?\n/)[0];
  const t = first
    .replace(/\s*[\(\[（]\s*\d+\s*자\s*[\)\]）]\s*$/, '')
    .replace(/^["“”'‘’「」『』]+|["“”'‘’「」『』]+$/g, '')
    .replace(/[\s.!?。…]+$/, '')
    .trim();
  return t === '' ? '' : t + '.';
}

// Gemini 에 한 번 물어서 글만 받아 옴. 실패하면 예외를 던집니다.
async function askGemini(prompt) {
  const KEY = process.env.GEMINI_API_KEY;
  const r = await fetch(
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent',
    {
      method: 'POST',
      headers: { 'x-goog-api-key': KEY, 'Content-Type': 'application/json' },
      // temperature 를 낮춰서 같은 리뷰에는 비슷한 문장 · 같은 말투가 나오게 함
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { temperature: 0.2 } }),
      signal: AbortSignal.timeout(45000),   // 45초 넘으면 포기 (모델이 느릴 때 20초로는 모자람)
    }
  );
  const data = await r.json();

  // Gemini 가 오류로 답하면 그 문장을 로그에 남기고 실패로 처리
  if (!r.ok) {
    console.error('gemini error:', r.status, data.error && data.error.message);
    throw new Error('gemini ' + r.status);
  }
  return data.candidates[0].content.parts[0].text;
}

// 한 공간의 리뷰를 Gemini 로 요약. 리뷰가 없으면 AI 를 부르지 않습니다 — 돈이 나가는 호출입니다.
// 실패하면 예외를 던집니다.
async function summarizeReviews(placeId) {
  const rows = db.prepare('SELECT content FROM reviews WHERE placeId = ?').all(placeId);
  if (rows.length === 0) return { summary: null, count: 0 };

  const prompt = [
    '너는 식당 리뷰를 요약한다.',
    '가격이 적당한지 등을 고려해 "학생이 방문하기에 부담스럽지 않은가" 에 답하는 한 문장으로 요약한다.',
    '리뷰에 가격 얘기가 없거나 학생에게 부담스러운지 알 수 없으면, 어떤 식당인지 리뷰를 깔끔하게 정리한 한 문장으로 요약한다.',
    '40자 이내. 리뷰에 없는 말은 지어내지 말 것.',
    '말투는 반드시 합니다체로 통일한다. 문장은 "~습니다", "~입니다", "~없습니다", "~않습니다" 처럼 "니다"로 끝내고 마침표(.)를 하나만 붙인다.',
    '"~다", "~함", "~음" 같은 평어체로 끝내거나, "~맛집", "~분위기" 같은 명사로 끝내는 것은 금지한다.',
    '예) 양이 푸짐하고 가격 부담이 없습니다. / 혼자 먹기 편한 조용한 식당입니다.',
    '요약 문장만 출력하고, 글자 수나 설명은 덧붙이지 말 것.',
    '',
    '리뷰:',
    ...rows.map((r) => '- ' + r.content),
  ].join('\n');

  // 합니다체가 아니면 다시 요청 (최대 3번). 그래도 안 맞으면 마지막 글을 그대로 씀 — 요약이 없는 것보다 낫습니다.
  let summary = '';
  for (let attempt = 1; attempt <= 3; attempt++) {
    const tidy = tidySummary(await askGemini(prompt));
    if (tidy !== '') summary = tidy;
    if (isFormalSummary(tidy)) break;
    if (attempt < 3) console.warn('요약 말투가 합니다체가 아니라 다시 요청 (placeId ' + placeId + ', ' + attempt + '번째)');
  }
  if (summary === '') throw new Error('gemini 빈 응답');
  if (!isFormalSummary(summary)) console.warn('요약 말투를 맞추지 못함 (placeId ' + placeId + '):', summary);
  return { summary, count: rows.length };
}

// 요약을 만들어 place_summaries 에 저장. 리뷰가 0개면 저장된 요약을 지움.
// reviewCount 는 "몇 개의 리뷰로 만든 요약인지" — 나중에 오래된 요약인지 알아보는 데 씀.
async function refreshSummary(placeId) {
  const { summary, count } = await summarizeReviews(placeId);
  if (summary === null) {
    db.prepare('DELETE FROM place_summaries WHERE placeId = ?').run(placeId);
    return null;
  }
  db.prepare(`
    INSERT INTO place_summaries (placeId, summary, reviewCount, updatedAt) VALUES (?, ?, ?, ?)
    ON CONFLICT(placeId) DO UPDATE SET
      summary = excluded.summary, reviewCount = excluded.reviewCount, updatedAt = excluded.updatedAt
  `).run(placeId, summary, count, new Date().toISOString());
  return summary;
}

// 같은 공간의 요약을 동시에 여러 번 만들지 않게 줄 세움.
// 만드는 도중 리뷰가 또 들어오면 끝난 뒤 한 번 더 만들어서 최신 리뷰까지 반영.
// 실패하면 예외 — 부르는 쪽에서 반드시 catch 하세요.
const summaryJobs = new Map();   // placeId → { rerun, done }
function queueSummary(placeId) {
  const running = summaryJobs.get(placeId);
  if (running) { running.rerun = true; return running.done; }

  const job = { rerun: false };
  summaryJobs.set(placeId, job);
  job.done = (async () => {
    try {
      let summary;
      do { job.rerun = false; summary = await refreshSummary(placeId); } while (job.rerun);
      return summary;
    } finally {
      summaryJobs.delete(placeId);
    }
  })();
  return job.done;
}

// 서버를 켤 때: 요약이 없거나, 저장된 리뷰 수와 지금 리뷰 수가 다르거나,
// 저장된 요약의 말투가 합니다체가 아닌 공간만 하나씩 (다시) 만듦
async function backfillSummaries() {
  if (!process.env.GEMINI_API_KEY) return;
  const counts = db.prepare('SELECT placeId, COUNT(*) AS n FROM reviews GROUP BY placeId').all();
  for (const { placeId, n } of counts) {
    const saved = db.prepare('SELECT reviewCount, summary FROM place_summaries WHERE placeId = ?').get(placeId);
    if (saved && saved.reviewCount === n && isFormalSummary(saved.summary)) continue;
    try {
      await queueSummary(placeId);
    } catch (e) {
      console.error('요약 채우기 실패 (placeId ' + placeId + '):', e.message);   // 키는 절대 찍지 마세요
    }
  }
}

// POST /api/summary   { placeId }  →  { summary }  (요약이 없을 때 상세 화면의 「요약 보기」 버튼이 씀)
app.post('/api/summary', async (req, res) => {
  try {
    res.json({ summary: await queueSummary(Number(req.body.placeId)) });
  } catch (e) {
    // AI 가 실패해도 화면 전체가 멈추면 안 됩니다.
    console.error('summary failed:', e.message);   // 키는 절대 찍지 마세요
    res.status(502).json({ error: 'summary failed' });
  }
});

app.listen(PORT, () => {
  console.log(`서버가 ${PORT} 번 포트에서 돌고 있습니다`);
  backfillSummaries();   // 비어 있거나 오래된 AI 요약 채우기 (백그라운드)
});
