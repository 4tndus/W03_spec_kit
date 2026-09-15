# GitHub 에 올리기 — VS Code 버튼으로

> 터미널 명령은 안 씁니다. 브랜치 · PR 도 안 씁니다. 혼자 만드니 충돌이 없습니다.
> 오늘 필요한 건 셋 — **올리기(Publish) · 저장하기(Commit) · 보내기(Sync)**

## 1. 처음 한 번 — 올리기 (Publish to GitHub)

1. 압축 푼 폴더 이름을 **`isc-review`** 로 바꾸고, VS Code 에서 **File → Open Folder** 로 엽니다
2. 왼쪽 세로 막대의 **Source Control** 아이콘(가지 모양 ⑂) 을 누릅니다
3. **Publish to GitHub** 버튼 → 브라우저에 GitHub 로그인 창이 뜨면 **Authorize**
4. **"Publish to GitHub public repository"** 를 고릅니다. 파일 목록이 뜨면 그대로 **OK**
5. 오른쪽 아래 알림의 **Open on GitHub** → 브라우저에 뜬 주소가 **오늘 제출할 저장소 URL** 입니다

끝. `https://github.com/내아이디/isc-review` 에 이 폴더가 그대로 올라갔습니다.

## 2. 그 뒤로 매번 — 저장하고 보내기 (Commit · Sync)

1. Source Control 패널 위 **메시지 칸**에 뭘 했는지 한 줄 (예: `M1-③ 카드 모양`)
2. **Commit** 버튼. "stage all?" 같은 질문이 뜨면 **Yes** (바뀐 파일 전부 담습니다)
3. **Sync Changes** 버튼 → GitHub 에 올라갑니다. 페이지를 새로고침해서 보이면 성공

**카드 하나 끝날 때마다** 하세요. 메시지는 카드 이름이면 됩니다.

## 3. 다른 컴퓨터에서 이어서

GitHub 저장소 페이지 → 초록 **Code** 버튼 → **Open with Visual Studio Code**.
(VS Code 가 처음 열리면 Source Control → **Clone Repository** 에 주소 붙여넣기)
작업 시작 전에 **Sync Changes** 를 한 번 눌러 최신 상태를 내려받습니다.

## 올리면 안 되는 것

루트의 `.gitignore` 가 이미 막고 있습니다. **지우지 마세요.**

| 파일 | 왜 |
|---|---|
| `.env` | API 키 — 올리는 순간 전 세계에 공개됩니다 (W6) |
| `*.db` | 데이터베이스 — 시드로 다시 만들 수 있습니다 (W6) |
| `*.pem` | EC2 접속 키 (W5) |

## 막힐 때

| 증상 | 해결 |
|---|---|
| Source Control 에 **Download Git** / **Install Git** 이 뜬다 | Git 이 안 깔린 것. 그 버튼대로 설치 (Mac 은 "명령어 라인 도구 설치" 창 → 설치). 끝나면 VS Code 껐다 켜기 |
| **Publish** 버튼이 없고 **Initialize Repository** 만 있다 | 왼쪽 아래 계정 아이콘 → **Sign in with GitHub** 먼저. 그래도 없으면 Initialize 누른 뒤 Publish |
| Commit 눌렀더니 이름·이메일을 물어본다 | 터미널에 두 줄: `git config --global user.name "내 이름"` · `git config --global user.email "GitHub 이메일"` |
| 커밋했는데 GitHub 에 안 보인다 | **Sync Changes** 를 안 누른 것 |
| Sync 에서 `rejected` | 다른 컴퓨터에서 올린 게 있음. Sync 를 한 번 더 (내려받고 올립니다) |

<details>
<summary>터미널이 편하면 — 같은 일을 세 줄로</summary>

```bash
git add -A && git commit -m "M1-③ 카드 모양" && git push
```

`git pull` 이 Sync 의 내려받기입니다. W6 에 서버에서 `git clone` · `git pull` 을 이 명령으로 씁니다.

</details>
