# 디자인 시스템

## 1. Typography · 타이포그래피

모든 텍스트 스타일은 **SUIT** 폰트를 사용하며, 자간(Letter spacing)은 공통으로 **-1.1%** 를 적용한다.

### Title

| 토큰 | Font family | Font style | Font size | Line height | Letter spacing |
|---|---|---|---|---|---|
| `T01/T01_B` | SUIT | Bold | 24px | 140% | -1.1% |
| `T01/T01_SB` | SUIT | SemiBold | 24px | 140% | -1.1% |
| `T02/T02_B` | SUIT | Bold | 20px | 140% | -1.1% |
| `T02/T02_SB` | SUIT | SemiBold | 20px | 140% | -1.1% |
| `T03/T03_B` | SUIT | Bold | 18px | 140% | -1.1% |
| `T03/T03_SB` | SUIT | SemiBold | 18px | 140% | -1.1% |

### Body

| 토큰 | Font family | Font style | Font size | Line height | Letter spacing |
|---|---|---|---|---|---|
| `B01/B01_B` | SUIT | Bold | 16px | 150% | -1.1% |
| `B01/B01_SB` | SUIT | SemiBold | 16px | 150% | -1.1% |
| `B01/B01_R` | SUIT | Regular | 16px | 150% | -1.1% |
| `B02/B02_B` | SUIT | Bold | 14px | 150% | -1.1% |
| `B02/B02_SB` | SUIT | SemiBold | 14px | 150% | -1.1% |
| `B02/B02_R` | SUIT | Regular | 14px | 150% | -1.1% |

### Caption

| 토큰 | Font family | Font style | Font size | Line height | Letter spacing |
|---|---|---|---|---|---|
| `C01_M` | SUIT | Medium | 12px | 150% | -1.1% |
| `C01_R` | SUIT | Regular | 12px | 150% | -1.1% |

### 폰트 굵기 참고

| Font style | font-weight |
|---|---|
| Regular | 400 |
| Medium | 500 |
| SemiBold | 600 |
| Bold | 700 |

---

## 2. Color · 컬러

### GrayScale

| 토큰 | HEX |
|---|---|
| White | `#FAFAFA` |
| gray-50 | `#F6F6F9` |
| gray-100 | `#ECECEE` |
| gray-200 | `#DDDEE0` |
| gray-300 | `#AAACB2` |
| gray-400 | `#95969B` |
| gray-500 | `#7A7D82` |
| gray-600 | `#6F7176` |
| gray-700 | `#57585C` |
| gray-800 | `#434448` |
| gray-850 | `#333537` |
| gray-900 | `#29292C` |
| gray-950 | `#1B1B1B` |
| Black | `#0E0E0E` |

### Transparency

| 토큰 | 기준 색상 | 불투명도 | RGBA |
|---|---|---|---|
| White-25 | `#FFFFFF` | 25% | `rgba(255, 255, 255, 0.25)` |
| White-50 | `#FFFFFF` | 50% | `rgba(255, 255, 255, 0.5)` |
| White-75 | `#FFFFFF` | 75% | `rgba(255, 255, 255, 0.75)` |
| Black-5 | `#0E0E0E` | 5% | `rgba(14, 14, 14, 0.05)` |
| Black-25 | `#0E0E0E` | 25% | `rgba(14, 14, 14, 0.25)` |
| Black-50 | `#0E0E0E` | 50% | `rgba(14, 14, 14, 0.5)` |
| Black-75 | `#0E0E0E` | 75% | `rgba(14, 14, 14, 0.75)` |

### Point

| 토큰 | HEX |
|---|---|
| Sungshin Violet | `#582F82` |
| Sungshin Violet Bright | `#6B6EB3` |

---

## 3. Shape · 형태

래디어스(radius)는 small–medium–large–xlarge 단계로 구성한다. 컴포넌트 크기에 비례하여 적용한다. 최대값 제한 없이 아래 표의 토큰을 모두 사용할 수 있다.

### 래디어스 (radius)

| 토큰 | 값 | 단계 |
|---|---|---|
| `--radius-xsmall` | 4px | Xsmall |
| `--radius-small` | 8px | Small |
| `--radius-medium-1` | 12px | Medium |
| `--radius-medium-2` | 16px | Medium |
| `--radius-large` | 24px | Large |
| `--radius-xlarge-1` | 32px | Xlarge |
| `--radius-xlarge-2` | 48px | Xlarge |
| `--radius-round` | 99999px (max) | Xlarge |

---

## 4. Layout · 레이아웃

간격 설정을 통해 일관된 시각적 흐름과 정보 밀도를 만든다.

### 갭 (gap)

컴포넌트 사이의 간격. 카드·리스트·그리드 등 요소 간 여백을 조정한다.

| 토큰 | 값 | 용도 |
|---|---|---|
| `--gap-1` | 2px | 요소 간 간격 |
| `--gap-2` | 4px | 요소 간 간격 |
| `--gap-3` | 8px | 요소 간 간격 |
| `--gap-4` | 12px | 요소 간 간격 |
| `--gap-5` | 16px | 요소 간 간격 |
| `--gap-6` | 20px | 요소 간 간격 |
| `--gap-7` | 24px | 요소 간 간격 |
| `--gap-8` | 32px | 요소 간 간격 |
| `--gap-9` | 40px | 요소 간 간격 |
| `--gap-10` | 48px | 요소 간 간격 |
| `--gap-11` | 64px | 요소 간 간격 |
| `--gap-12` | 80px | 요소 간 간격 |

### 패딩 (padding)

컴포넌트 내부의 여백. 내용과 경계선 사이의 공간을 조정한다.

| 토큰 | 값 | 용도 |
|---|---|---|
| `--padding-1` | 2px | 내부 여백 |
| `--padding-2` | 4px | 내부 여백 |
| `--padding-3` | 8px | 내부 여백 |
| `--padding-4` | 10px | 내부 여백 |
| `--padding-5` | 12px | 내부 여백 |
| `--padding-6` | 16px | 내부 여백 |
| `--padding-7` | 20px | 내부 여백 |
| `--padding-8` | 24px | 내부 여백 |
| `--padding-9` | 32px | 내부 여백 |
| `--padding-10` | 40px | 내부 여백 |

---

## 부록 · CSS 변수

```css
:root {
  /* Font */
  --font-family: 'SUIT', -apple-system, BlinkMacSystemFont, 'Apple SD Gothic Neo', sans-serif;
  --letter-spacing: -0.011em;

  /* GrayScale */
  --white: #FAFAFA;
  --gray-50: #F6F6F9;
  --gray-100: #ECECEE;
  --gray-200: #DDDEE0;
  --gray-300: #AAACB2;
  --gray-400: #95969B;
  --gray-500: #7A7D82;
  --gray-600: #6F7176;
  --gray-700: #57585C;
  --gray-800: #434448;
  --gray-850: #333537;
  --gray-900: #29292C;
  --gray-950: #1B1B1B;
  --black: #0E0E0E;

  /* Transparency */
  --white-25: rgba(255, 255, 255, 0.25);
  --white-50: rgba(255, 255, 255, 0.5);
  --white-75: rgba(255, 255, 255, 0.75);
  --black-5: rgba(14, 14, 14, 0.05);
  --black-25: rgba(14, 14, 14, 0.25);
  --black-50: rgba(14, 14, 14, 0.5);
  --black-75: rgba(14, 14, 14, 0.75);

  /* Point */
  --sungshin-violet: #582F82;
  --sungshin-violet-bright: #6B6EB3;

  /* Radius */
  --radius-xsmall: 4px;
  --radius-small: 8px;
  --radius-medium-1: 12px;
  --radius-medium-2: 16px;
  --radius-large: 24px;
  --radius-xlarge-1: 32px;
  --radius-xlarge-2: 48px;
  --radius-round: 99999px;

  /* Gap */
  --gap-1: 2px;
  --gap-2: 4px;
  --gap-3: 8px;
  --gap-4: 12px;
  --gap-5: 16px;
  --gap-6: 20px;
  --gap-7: 24px;
  --gap-8: 32px;
  --gap-9: 40px;
  --gap-10: 48px;
  --gap-11: 64px;
  --gap-12: 80px;

  /* Padding */
  --padding-1: 2px;
  --padding-2: 4px;
  --padding-3: 8px;
  --padding-4: 10px;
  --padding-5: 12px;
  --padding-6: 16px;
  --padding-7: 20px;
  --padding-8: 24px;
  --padding-9: 32px;
  --padding-10: 40px;
}

/* Typography */
.t01-b  { font: 700 24px/1.4 var(--font-family); letter-spacing: var(--letter-spacing); }
.t01-sb { font: 600 24px/1.4 var(--font-family); letter-spacing: var(--letter-spacing); }
.t02-b  { font: 700 20px/1.4 var(--font-family); letter-spacing: var(--letter-spacing); }
.t02-sb { font: 600 20px/1.4 var(--font-family); letter-spacing: var(--letter-spacing); }
.t03-b  { font: 700 18px/1.4 var(--font-family); letter-spacing: var(--letter-spacing); }
.t03-sb { font: 600 18px/1.4 var(--font-family); letter-spacing: var(--letter-spacing); }

.b01-b  { font: 700 16px/1.5 var(--font-family); letter-spacing: var(--letter-spacing); }
.b01-sb { font: 600 16px/1.5 var(--font-family); letter-spacing: var(--letter-spacing); }
.b01-r  { font: 400 16px/1.5 var(--font-family); letter-spacing: var(--letter-spacing); }
.b02-b  { font: 700 14px/1.5 var(--font-family); letter-spacing: var(--letter-spacing); }
.b02-sb { font: 600 14px/1.5 var(--font-family); letter-spacing: var(--letter-spacing); }
.b02-r  { font: 400 14px/1.5 var(--font-family); letter-spacing: var(--letter-spacing); }

.c01-m  { font: 500 12px/1.5 var(--font-family); letter-spacing: var(--letter-spacing); }
.c01-r  { font: 400 12px/1.5 var(--font-family); letter-spacing: var(--letter-spacing); }
```
